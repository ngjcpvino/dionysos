/* ============================================================
   © 2026 Dionysos — Tous droits réservés
   SCRIPTS-ACHAT-V2.JS
   Liste d'achat, À découvrir (l'ancienne page Propositions), inventaire de la succursale, succursales favorites, Facture SAQ
============================================================ */

// ==================== SUGGESTIONS V2 ====================
var filtresSuggestionsV2 = filtresVidesV2('suggestionsV2');
// Ajout d'une proposition par scan : vrai pendant tout le parcours (scanner → vin connu ou inconnu → fiche).
// Posé par ajouterDepuisSuggestionsV2 ; retiré SEULEMENT par terminerAjoutSuggestionV2 (proposition ouverte),
// abandonnerAjoutSuggestionV2 (fermé ou erreur : retour aux Propositions) et oublierAjoutSuggestionV2 (autre route).
var suggestionsV2Attente = false;

// ==================== À DÉCOUVRIR (l'ancienne page Propositions ; le code garde « suggestions ») ====================
// 30 nov. 2026, l'utilisateur : « Mes vins » = la cave, ceux que j'ai eus ; les recommandations = les vins à découvrir ; sur
// aperçu : « A, mais avec les filtres habituels ». Tout vin recommandé que je n'ai jamais eu (vinEuV2) : une fiche jamais eue
// (« il ne faut rien perdre » : elle reste dans la feuille, l'app la range ici) ou un vin de Curieux Bégin sans fiche. Une
// carte par vin (toucher → la SAQ), dessous ses mentions, la plus récente d'abord : la note d'un sommelier (toucher → la
// corriger, la supprimer) ou « Curieux Bégin » (le plat, la saison ; toucher → la recette). Le plus récent en haut.
function ouvrirSuggestionsV2() {
  ouvrirPageFiltreeV2('suggestionsV2', chargeurCurieuxBeginV2(), 'À découvrir');
  chargerPromosMesV2();   // en fond : les prix promo remplacent les prix réguliers à l'arrivée
}

// Les vins à découvrir : { codeSAQ, wine (ma fiche, ou null), cbRef (une ligne de Curieux Bégin), mentions, recent (aaaa-mm-jj) }
function vinsADecouvrirV2() {
  var infos = saqInfosV2(), parCode = {}, liste = [];
  function vin(code, w) {
    if (!parCode[code]) liste.push(parCode[code] = { codeSAQ: code, wine: w || null, cbRef: null, mentions: [], recent: '' });
    return parCode[code];
  }
  function mention(code, m) {
    var w = infos[code];
    if (w && vinEuV2(w)) return;   // un vin que j'ai eu : sa recommandation reste dans sa fiche
    var g = vin(code, w);
    g.mentions.push(m);
    if (m.jour > g.recent) g.recent = m.jour;
    return g;
  }
  (ALL_DATA || []).forEach(function(w) {
    if (!vinEuV2(w)) vin((w['Code SAQ'] || '').toString().trim() || 'cb:' + (w['Code-barres'] || ''), w);
  });
  (ALL_SUGGESTIONS || []).forEach(function(s) {
    var d = s.date || '';   // jj-mm-aaaa
    mention((s.codeSAQ || '').toString().trim(), { s: s, jour: d ? d.slice(6, 10) + '-' + d.slice(3, 5) + '-' + d.slice(0, 2) : '' });
  });
  (ALL_CURIEUXBEGIN || []).forEach(function(a) {
    var g = mention((a.codeSAQ || '').toString().trim(), { a: a, jour: a.date || '' });
    if (g && !g.cbRef) g.cbRef = a;
  });
  liste.forEach(function(g) { g.mentions.sort(function(x, y) { return y.jour.localeCompare(x.jour); }); });
  return liste.sort(function(x, y) { return y.recent.localeCompare(x.recent) || nomADecouvrirV2(x).localeCompare(nomADecouvrirV2(y)); });
}
function nomADecouvrirV2(g) { return decodeHTML((g.wine ? g.wine.Nom : (g.cbRef || {}).vin) || ''); }
function attributsADecouvrirV2(g) { return attributsVinV2(g.wine, g.cbRef); }
// Qui l'a recommandé : les sommeliers de ses notes, « Curieux Bégin »
function quisADecouvrirV2(g) { return g.mentions.map(function(m) { return m.s ? m.s.sommelier : 'Curieux Bégin'; }); }

// Le vin d'un vin à découvrir : sa fiche, ou ce que Curieux Bégin en sait (la page, la Liste d'achat)
function vinADecouvrirV2(g) {
  var a = g.cbRef || {};
  return g.wine || { Nom: a.vin, Couleur: a.type, Pays: a.pays, Cepage: a.cepage, Appellation: a.appellation, Prix: (a.prix || '').toString().replace(',', '.'),
    'Photo URL': a.photo, 'Code SAQ': g.codeSAQ, 'Code-barres': '' };
}
// Un vin à découvrir et ses mentions
function groupeADecouvrirV2(g) {
  var w = vinADecouvrirV2(g);
  var nom = nomADecouvrirV2(g) || '—';
  var onclick = g.codeSAQ.indexOf('cb:') === 0 ? tapFicheV2(g.codeSAQ.slice(3), 'suggestions') : 'window.open(\'https://www.saq.com/fr/' + g.codeSAQ + '\', \'_blank\')';
  var carteVin = carteV2({ classes: 'histo-vin ' + couleurClasseV2(w.Couleur), onclick: onclick, photo: w['Photo URL'], titre: nom,
    sous: sousVinV2(w), droite: blocPrixAchatV2(w) || null, droiteClasses: 'carte-droite-empilee' });
  return '<div class="histo-groupe">' + carteVin + g.mentions.map(function(m) {
    return m.s ? carteSuggestionV2(m.s, g.codeSAQ, nom, 'liste') : cartePlatCurieuxBeginV2(m.a, decodeHTML(m.a.plat || ''), 'Curieux Bégin');
  }).join('') + '</div>';
}

function fermerSuggestionsV2() {
  cacherPageV2('suggestionsV2Container');
}

function saqInfosV2() {
  var infos = {};
  (ALL_DATA || []).forEach(function(d) {
    var saq = (d['Code SAQ'] || '').toString().trim();
    if (saq && !infos[saq]) infos[saq] = d;
  });
  return infos;
}

function remplirFiltresSuggestionsV2() {
  var f = filtresSuggestionsV2, vins = vinsADecouvrirV2(), quis = {};
  vins.forEach(function(g) { quisADecouvrirV2(g).forEach(function(q) { if (q) quis[q] = true; }); });
  var attrs = vins.map(attributsADecouvrirV2);
  remplirMenuFiltreV2('suggestionsV2', 'sommelier', Object.keys(quis).sort(function(a, b) { return a.localeCompare(b); }));
  remplirMenuFiltreV2('suggestionsV2', 'couleur', valeursUniquesV2(ALL_DATA || [], 'Couleur'));
  remplirMenuFiltreV2('suggestionsV2', 'cepage', menuCepagesV2(attrs.map(function(x) { return x.cepage; })));
  remplirMenuFiltreV2('suggestionsV2', 'pays', valeursUniquesV2(attrs, 'pays'));
  remplirMenuFiltreV2('suggestionsV2', 'appellation', valeursUniquesV2(attrs.filter(function(x) { return passeFiltreV2(f.pays, x.pays, memeTexteV2); }), 'appellation'));
}

function afficherSuggestionsV2() {
  var f = filtresSuggestionsV2;
  var champTexte = document.getElementById('suggestionsV2-f-texte');
  var texte = normaliserRechercheV2(champTexte ? champTexte.value.trim() : '');

  var loupeS = document.getElementById('suggestionsV2-loupe');
  if (loupeS) loupeS.classList.toggle('actif', !!(f.sommelier || f.couleur || f.cepage || f.pays || f.appellation || texte));

  var groupes = vinsADecouvrirV2().filter(function(g) {
    var x = attributsADecouvrirV2(g);
    if (!passeFiltreV2(f.sommelier, quisADecouvrirV2(g), listeContientV2)) return false;
    if (!passeFiltreV2(f.couleur, x.couleur, function(classe, v) { return classe === couleurClasseV2(v); })) return false;
    if (!passeFiltreV2(f.cepage, x.cepage, memeCepageV2)) return false;
    if (!passeFiltreV2(f.pays, x.pays, memeTexteV2)) return false;
    if (!passeFiltreV2(f.appellation, x.appellation, memeTexteV2)) return false;
    return !texte || normaliserRechercheV2([nomADecouvrirV2(g)].concat(g.mentions.map(function(m) {
      return m.s ? m.s.sommelier + ' ' + m.s.note : 'Curieux Bégin ' + m.a.plat;
    })).join(' ')).indexOf(texte) !== -1;
  });

  var div = document.getElementById('suggestionsV2-cartes');
  document.getElementById('suggestionsV2-compte').textContent = groupes.length + ' vin' + (groupes.length > 1 ? 's' : '');
  if (groupes.length === 0) { div.innerHTML = '<div class="texte-secondaire">Aucun vin à découvrir</div>'; return; }

  div.innerHTML = groupes.map(groupeADecouvrirV2).join('');
}

// Un vin + ses propositions (les notes des sommeliers) : la section Propositions de la Recherche.
function groupeSuggestionV2(g) {
  var w = g.wine;
  var cb = (w['Code-barres'] || '').toString().trim();
  var nom = decodeHTML(w.Nom || '—');
  // le prix SAQ, comme dans la Liste d'achat (promo : prix barré, prix promo, points bonis)
  var prix = blocPrixAchatV2(w);
  var carteVin = carteV2({ classes: 'histo-vin ' + couleurClasseV2(w.Couleur), onclick: tapFicheV2(cb, 'suggestions'), photo: w['Photo URL'], titre: nom,
    sous: sousVinV2(w), droite: prix || null, droiteClasses: 'carte-droite-empilee' });
  var cartesSugg = g.items.map(function(s) { return carteSuggestionV2(s, g.codeSAQ, nom, 'liste'); }).join('');

  return '<div class="histo-groupe">' + carteVin + cartesSugg + '</div>';
}

// ---------- Overlay Ajout/Correction suggestion ----------
var suggestionEditV2 = { row: 0, codeSAQ: '', retour: null };

// Une proposition : nouvelle (sans row : le sommelier se choisit) ou à corriger (row, sommelier, note, nom du vin).
// retour : la page où revenir ('fiche', 'liste'…).
function ouvrirSuggestionV2(codeSAQ, retour, row, sommelier, note, nomVin) {
  suggestionEditV2 = { row: row || 0, codeSAQ: codeSAQ, retour: retour || null };
  var w = vinParCodeSAQV2(codeSAQ) || {};
  document.getElementById('suggestionEditV2-nom').textContent = nomVin || decodeHTML(w.Nom || 'Vin');
  document.getElementById('suggestionEditV2-origine').textContent = [w.Pays, w.Region, w.Appellation].filter(Boolean).map(decodeHTML).join(' • ');
  document.getElementById('suggestionEditV2-note').value = note || '';
  remplirMenuSommelierSuggestionV2(sommelier || '', !row);
  document.getElementById('suggestionEditV2-btn-supprimer').style.display = row ? 'flex' : 'none';
  document.getElementById('suggestionEditV2Overlay').style.display = 'flex';
}

// Supprimer la note (30 nov. 2026, l'utilisateur : « pour un vin que j'ai déjà bu, je ne peux pas supprimer la fiche pour
// enlever une proposition » ; sur aperçu, le rond sous « Enregistrer » : « A ») : la confirmation dit ce qui part. Une
// proposition jamais eue dont c'est la seule note perd aussi sa fiche — le serveur en décide pareil (supprimerSuggestion).
function ouvrirSuppressionSuggestionV2() {
  var e = suggestionEditV2;
  if (!e.row) return;
  // ce que tu verras ensuite (30 nov. 2026, l'utilisateur : « le message n'est pas représentatif ») : un vin eu reste dans tes vins ;
  // un vin à découvrir que plus rien ne recommande (ni une autre note, ni Curieux Bégin) quitte « À découvrir » — sa fiche part,
  // comme au serveur (supprimerSuggestion) ; sinon il y reste. Curieux Bégin est lu au besoin, pour le savoir.
  var charger = chargeurCurieuxBeginV2();
  (charger ? charger() : Promise.resolve()).then(function() {
    var w = vinParCodeSAQV2(e.codeSAQ);
    var eu = !!w && vinEuV2(w);
    var autres = (ALL_SUGGESTIONS || []).some(function(s) { return s.row !== e.row && memeCodeV2(s.codeSAQ, e.codeSAQ); }) ||
      (ALL_CURIEUXBEGIN || []).some(function(a) { return memeCodeV2(a.codeSAQ, e.codeSAQ); });
    var part = !eu && !autres && (!w || estPropositionV2(w));
    RETRAIT_V2 = { confirmer: confirmerSuppressionSuggestionV2, part: part };
    montrerConfirmationV2(document.getElementById('suggestionEditV2-nom').textContent, document.getElementById('suggestionEditV2-origine').textContent,
      'Supprimer', 'Supprimer cette note ?' + (eu ? ' Le vin reste dans la cave, avec son historique.'
        : part ? ' C\'était sa seule recommandation : le vin quitte « À découvrir ».'
        : ' Le vin reste dans « À découvrir »' + (autres ? ', avec ses autres recommandations.' : '.')));
  }).catch(signalerErreurV2);
}

function confirmerSuppressionSuggestionV2(r) {
  var e = suggestionEditV2, fiche = false;
  appelBackend('supprimerSuggestion', { row: e.row, codeSAQ: e.codeSAQ }, { spinner: 'Suppression' }).then(function(res) {
    verifierReponseV2(res);
    if (!res || res.success === false) throw new Error((res && res.message) || 'refusé');
    fiche = !!res.fiche;
    if (fiche) { ALL_ACHATS = null; return rechargerInventaireV2('Suppression'); }
  }).then(function() {
    return appelBackend('getSuggestions', {}, { spinner: 'Suppression' });
  }).then(function(data) {
    ALL_SUGGESTIONS = data || [];
    fermerRetraitV2();
    fermerSuggestionEditV2();
    if (e.retour === 'fiche') {
      if (fiche) finSuppressionVinV2(); else chargerSuggestionsFicheV2(e.codeSAQ);
    } else {
      afficherSuggestionsV2();
      rafraichirRechercheSiOuverteV2();
    }
    afficherMessage(r.part ? 'Note supprimée : le vin quitte « À découvrir »' : 'Note supprimée');
  }).catch(function(err) {
    r.enCours = false;
    messageErreurV2('Erreur : ' + causeServeurV2(err));
  });
}

function remplirMenuSommelierSuggestionV2(actuel, modifiable) {
  var display = document.getElementById('suggestionEditV2-sommelier-display');
  var menu = document.getElementById('suggestionEditV2-sommelier-menu');
  display.textContent = actuel || '+ Ajouter';
  display.setAttribute('data-valeur', actuel || '');
  menu.classList.remove('ouvert');
  if (modifiable) {
    var sommeliers = (CONFIG && CONFIG.sommeliers) ? CONFIG.sommeliers : [];
    menu.innerHTML = sommeliers.map(function(s) {
      return '<div class="item-liste' + (s === actuel ? ' actif' : '') + '" onclick="choisirSommelierSuggestionV2(\'' + s.replace(/'/g, "\\'") + '\')">' + s + '</div>';
    }).join('') + '<div class="item-liste" id="suggestionEditV2-sommelier-ajouter" onclick="ouvrirChampAjoutV2(\'suggestionEditV2-sommelier\', \'Nouveau sommelier\', confirmerAjoutSommelierV2)">+ Ajouter un sommelier</div>';
    display.classList.add('champ-cliquable');
    display.classList.remove('ligne-info');
    display.onclick = basculerMenuSommelierSuggestionV2;
  } else {
    menu.innerHTML = '';
    display.classList.remove('champ-cliquable');
    display.classList.add('ligne-info');
    display.onclick = null;
  }
}

function basculerMenuSommelierSuggestionV2() {
  document.getElementById('suggestionEditV2-sommelier-menu').classList.toggle('ouvert');
}

function choisirSommelierSuggestionV2(valeur) {
  document.getElementById('suggestionEditV2-sommelier-menu').classList.remove('ouvert');
  remplirMenuSommelierSuggestionV2(valeur);
}

function confirmerAjoutSommelierV2() {
  var champ = document.getElementById('suggestionEditV2-sommelier-champ');
  if (!champ) return;
  var valeur = champ.value.trim();
  if (!valeur) { afficherMessage('Écris le nom d\'un sommelier'); return; }
  var existant = (CONFIG && CONFIG.sommeliers ? CONFIG.sommeliers : []).filter(function(s) { return memeTexteV2(s, valeur); })[0];
  if (existant) { choisirSommelierSuggestionV2(existant); return; }
  appelBackend('ajouterSommelierConfig', { sommelier: valeur }, { spinner: 'Sauvegarde' }).then(function() {
    CONFIG.sommeliers.push(valeur);
    CONFIG.sommeliers.sort(function(a, b) { return normaliserRechercheV2(a).localeCompare(normaliserRechercheV2(b)); });
    choisirSommelierSuggestionV2(valeur);
  }).catch(signalerErreurV2);
}

function fermerSuggestionEditV2() {
  document.getElementById('suggestionEditV2Overlay').style.display = 'none';
}

function confirmerSuggestionEditV2() {
  var sommelier = document.getElementById('suggestionEditV2-sommelier-display').getAttribute('data-valeur') || '';
  var note = document.getElementById('suggestionEditV2-note').value.trim();
  if (!sommelier) { afficherMessage('Choisis un sommelier'); return; }
  var e = suggestionEditV2;
  var appel = e.row ? appelBackend('corrigerSuggestion', { row: e.row, sommelier: sommelier, note: note }, { spinner: 'Sauvegarde' })
                     : appelBackend('ajouterSuggestion', { codeSAQ: e.codeSAQ, sommelier: sommelier, note: note }, { spinner: 'Sauvegarde' });
  appel.then(function() {
    return appelBackend('getSuggestions', {}, { spinner: 'Sauvegarde' });
  }).then(function(data) {
    ALL_SUGGESTIONS = data || [];
    document.getElementById('suggestionEditV2Overlay').style.display = 'none';
    if (e.retour === 'fiche') {
      chargerSuggestionsFicheV2(e.codeSAQ);
    } else if (e.retour === 'liste') {
      afficherSuggestionsV2();
      rafraichirRechercheSiOuverteV2();
    } else {
      var cb = barcodeDepuisSAQV2(e.codeSAQ);
      cacherToutesPagesV2();
      if (cb) ouvrirApresTap(function() { ouvrirFicheV2(cb, 'suggestions'); });
    }
  }).catch(signalerErreurV2);
}

function ajouterDepuisSuggestionsV2() {
  suggestionsV2Attente = true;
  cacherToutesPagesV2();
  ouvrirApresTap(startScannerV2);
}

// ==================== LISTE D'ACHAT V2 (promotions intégrées) ====================
// Modes AFFICHER : favoris | achat | suggestions | decouvertes | nepasracheter
var filtresAchatV2 = filtresVidesV2('achatV2');
var achatV2Mode = 'achat';
var achatV2PromoSeul = false; // interrupteur « Que les vins en promotion »
var succursalesAchatV2 = [];

// Promotions SAQ repliées dans la liste d'achat
var promosMesV2 = null;        // promos sur MES vins (par code SAQ)
var promosMesEnCours = false;  // leur recherche est partie (8 déc. 2026 : jamais deux à la fois)
var promosMesPanne = '';       // sa dernière panne (« La SAQ ne répond pas ») : « En promo » allumé la dit
var promosDecV2 = null;        // toutes les promos SAQ (Découvertes)
var promosDecEnCours = false;
var promosDecDebut = 0;        // début du chargement des Découvertes (le compteur « 0:45 »)
var COMPTEUR_DEC_V2 = null;
var promoParCodeV2 = {};       // code SAQ -> { prixRegulier, prixFinal, rabais, pointsBonis }

function codesSAQCaveV2() {
  var vues = {};
  var codes = [];
  (ALL_DATA || []).forEach(function(i) {
    var c = (i['Code SAQ'] || '').toString().trim();
    if (c && !vues[c]) { vues[c] = true; codes.push(c); }
  });
  return codes;
}

function vinParCodeSAQV2(codeSAQ) {
  var c = (codeSAQ || '').toString().trim();
  return (ALL_DATA || []).filter(function(i) {
    return (i['Code SAQ'] || '').toString().trim() === c;
  })[0] || null;
}

function indexerPromosMesV2() {
  promoParCodeV2 = {};
  (promosMesV2 || []).forEach(function(p) {
    var c = (p.codeSAQ || '').toString().trim();
    if (c) promoParCodeV2[c] = p;
  });
}

function achatV2Ouvert() {
  var c = document.getElementById('achatV2Container');
  return c && c.style.display !== 'none';
}

function chargerPromosMesV2() {
  if (promosMesV2) { indexerPromosMesV2(); return; }
  if (promosMesEnCours) return;
  promosMesEnCours = true;
  promosMesPanne = '';
  appelBackend('getPromotionsSAQ', { codesSAQ: codesSAQCaveV2() }, { spinner: '', timeout: 120000 }).then(function(promos) {
    promosMesEnCours = false;
    promosMesV2 = promos || [];
    indexerPromosMesV2();
    // les menus aussi : avec « En promo », ils ne montraient que les vins connus avant l'arrivée des promotions
    if (achatV2Ouvert() && achatV2Mode !== 'decouvertes') { remplirFiltresAchatV2(); appliquerFiltresAchatV2(); }
    // les cartes des Propositions montrent aussi le prix (page et section de la Recherche)
    var sugg = document.getElementById('suggestionsV2Container');
    if (sugg && sugg.style.display !== 'none') afficherSuggestionsV2();
    rafraichirRechercheSiOuverteV2();
  }).catch(function(err) {
    promosMesEnCours = false;
    promosMesPanne = causeV2(err);
    journaliserV2('Promotions des vins de la cave')(err);
    if (achatV2Ouvert() && achatV2PromoSeul && achatV2Mode !== 'decouvertes') appliquerFiltresAchatV2();
  });
}

function chargerDecouvertesV2() {
  if (promosDecV2 || promosDecEnCours) return;
  promosDecEnCours = true;
  promosDecDebut = Date.now();
  appelBackend('getToutesPromotionsSAQ', { codesSAQ: codesSAQCaveV2() }, { spinner: '', timeout: 300000 }).then(function(promos) {
    promosDecV2 = promos || [];
    promosDecEnCours = false;
    if (achatV2Ouvert() && achatV2Mode === 'decouvertes') { remplirFiltresAchatV2(); appliquerFiltresAchatV2(); }
  }).catch(function(e) {
    promosDecEnCours = false;
    // sinon le verre tournerait pour rien ; rechoisir la liste relance le chargement
    if (achatV2Ouvert() && achatV2Mode === 'decouvertes') {
      document.getElementById('achatV2-cartes').innerHTML = '<div class="texte-secondaire">Promos SAQ indisponibles' + (e && e.message ? ' : ' + e.message : '') + ' — rechoisis la liste pour réessayer</div>';
    }
  });
}

// « 0:45 » depuis le début du chargement des Découvertes
function dureeDecouvertesV2() {
  var s = promosDecEnCours ? Math.floor((Date.now() - promosDecDebut) / 1000) : 0;
  return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
}

function promoDuVinV2(w) {
  if (w.__promo) return w.__promo;
  var c = (w['Code SAQ'] || '').toString().trim();
  return (c && promoParCodeV2[c]) ? promoParCodeV2[c] : null;
}

function ouvrirAchatV2() {
  montrerPageV2('achatV2Container');
  panierSessionAchatV2 = {};
  filtresAchatV2 = filtresVidesV2('achatV2');
  achatV2Mode = 'achat';
  achatV2PromoSeul = false;
  if (!succursalesAchatV2.length) {
    appelBackend('getSuccursales', {}, { spinner: '' }).then(function(succ) {
      succursalesAchatV2 = succ || [];
      remplirFiltresAchatV2();
    }).catch(journaliserV2('Succursales'));
  }
  chargerPromosMesV2();
  remplirFiltresAchatV2();
  appliquerFiltresAchatV2();
}

function fermerAchatV2() {
  cacherPageV2('achatV2Container');
}

// Le rond « Cépage absent » (28 nov. 2026, l'utilisateur, à la SAQ : « j'ai toute la liste des 0 bouteilles = 119 vins !
// J'achèterai jamais ça. Par contre un filtre comme ça me permettrait de faire un choix ») : seulement les vins dont le cépage
// principal n'a plus aucune bouteille en cave (synonymes compris) ; un vin sans cépage n'y passe pas. Toutes les listes.
function baseAchatV2() {
  var vins = baseListeAchatV2();
  if (!filtresAchatV2.absent) return vins;
  var dans = cepagesPrincipauxCaveV2(true);
  return vins.filter(function(w) { var c = cleCommuneCepageV2(cepageDominant(w)); return c && !dans[c]; });
}

function baseListeAchatV2() {
  if (achatV2Mode === 'decouvertes') {
    return (promosDecV2 || []).map(function(p) {
      return {
        Nom: p.nom, 'Code SAQ': p.codeSAQ, Couleur: p.couleur || '', Pays: p.pays || '',
        Region: p.region || '', Cepage: p.cepage || '', Appellation: p.appellation || '', 'Pastille gout': p.pastille || '',
        'Photo URL': p.photo || '', 'Code-barres': '', __decouverte: true,
        __promo: { prixRegulier: p.prixRegulier, prixFinal: p.prixFinal, rabais: p.rabais, pointsBonis: p.pointsBonis || 0 }
      };
    });
  }
  // « À découvrir » (30 nov. 2026, l'utilisateur : « Oui ») : les mêmes vins que la page (Curieux Bégin compris), toucher → la
  // SAQ ; dessous, qui l'a recommandé. Copiés : une fiche en mémoire n'est jamais marquée pour les autres listes.
  if (achatV2Mode === 'suggestions') {
    var aDecouvrir = vinsADecouvrirV2().map(function(g) {
      var quis = [];
      quisADecouvrirV2(g).forEach(function(q) { if (q && quis.indexOf(q) === -1) quis.push(q); });
      return Object.assign({}, vinADecouvrirV2(g), { __decouverte: g.codeSAQ.indexOf('cb:') !== 0, __quis: quis });
    });
    return achatV2PromoSeul ? aDecouvrir.filter(function(w) { return !!promoDuVinV2(w); }) : aDecouvrir;
  }
  var arr = vinsAvecBouteillesV2();
  var out;
  if (achatV2Mode === 'favoris') {
    out = arr.filter(function(g) { return (g.wine.Favori || '') === 'Oui'; });
  } else if (achatV2Mode === 'nepasracheter') {
    out = arr.filter(function(g) { return (g.wine.Racheter || '') === 'Non'; });
  } else if (achatV2Mode === 'essentiels') {
    out = arr.filter(essentielManquantV2);
  } else {
    out = arr.filter(function(g) { return (g.wine.Racheter || '') === 'Oui' && g.count === 0; });
  }
  var vins = out.map(function(g) { g.wine.__count = g.count; return g.wine; });
  if (achatV2PromoSeul) vins = vins.filter(function(w) { return !!promoDuVinV2(w); });
  return vins;
}

// Chaque vin (cleVinV2) et ses bouteilles en cave : { wine, count }
function vinsAvecBouteillesV2() {
  var grouped = {};
  (ALL_DATA || []).forEach(function(item) {
    var key = cleVinV2(item);
    if (!grouped[key]) grouped[key] = { wine: item, count: 0 };
    if (bouteilleEnCaveV2(item)) grouped[key].count++;
  });
  return Object.keys(grouped).map(function(k) { return grouped[k]; });
}

// Un essentiel (champ Panier, « Essentiel ? » de la fiche ; 20 déc. 2026, l'utilisateur : le sur-inventaire devient un
// essentiel) qui n'a plus de bouteille : sa liste, en tête, et le point doré du menu. Un essentiel est à racheter.
function essentielManquantV2(g) {
  return (g.wine.Panier || '') === 'Oui' && (g.wine.Racheter || '') === 'Oui' && g.count === 0;
}

function remplirFiltresAchatV2() {
  var f = filtresAchatV2;
  var modes = { essentiels: 'achatV2-mode-essentiels', favoris: 'achatV2-mode-favoris', achat: 'achatV2-mode-achat', suggestions: 'achatV2-mode-suggestions', decouvertes: 'achatV2-mode-decouvertes', nepasracheter: 'achatV2-mode-nepasracheter' };
  Object.keys(modes).forEach(function(m){
    var el = document.getElementById(modes[m]);
    if (el) el.classList.toggle('actif', achatV2Mode === m);
  });
  majToggleHautV2('achatV2-promo', achatV2PromoSeul);
  majToggleHautV2('achatV2-absent', f.absent);

  var base = baseAchatV2();
  var forCouleur = base;
  var forPays = base.filter(function(i){ return passeFiltreV2(f.couleur, i.Couleur); });
  var forCepage = base.filter(function(i){
    return passeFiltreV2(f.couleur, i.Couleur) && passeFiltreV2(f.pays, i.Pays);
  });
  var forAppellation = forCepage.filter(function(i){
    return passeFiltreV2(f.cepage, i.Cepage, contientCepageV2);
  });
  var forPastille = forAppellation.filter(function(i){
    return passeFiltreV2(f.appellation, i.Appellation);
  });

  var listes = {
    couleur: valeursUniquesV2(forCouleur, 'Couleur'),
    pays: valeursUniquesV2(forPays, 'Pays'),
    cepage: menuCepagesV2([].concat.apply([], forCepage.map(function(i){ return cepagesDuTexteV2(i.Cepage); }))),
    appellation: valeursUniquesV2(forAppellation, 'Appellation'),
    pastille: valeursUniquesV2(forPastille, 'Pastille gout')
  };

  Object.keys(listes).forEach(function(cle){ remplirMenuFiltreV2('achatV2', cle, listes[cle]); });

  var menuSucc = document.getElementById('achatV2-f-succ-menu');
  if (menuSucc) {
    var items = succursalesAchatV2.map(function(s){
      return '<div class="item-liste' + (s.numero === f.succ ? ' actif' : '') + '" onclick="choisirFiltreV2(\'achatV2\', \'succ\', \'' + s.numero + '\')">' + s.nom + '</div>';
    }).join('');
    items += '<div class="item-liste' + (f.succ === 'FAV' ? ' actif' : '') + '" onclick="choisirFiltreV2(\'achatV2\', \'succ\', \'FAV\')">Favorites</div>';
    items += '<div class="item-liste' + (f.succ === 'TOUTES' ? ' actif' : '') + '" onclick="choisirFiltreV2(\'achatV2\', \'succ\', \'TOUTES\')">Toutes les succursales</div>';
    items += '<div class="item-liste" onclick="gererFavoritesV2(\'achatV2\')">Gérer les favorites</div>';
    menuSucc.innerHTML = items;
    var dispSucc = document.getElementById('achatV2-f-succ-display');
    if (dispSucc) {
      if (f.succ === 'FAV') dispSucc.textContent = 'Favorites';
      else if (f.succ === 'TOUTES') dispSucc.textContent = 'Toutes les succursales';
      else {
        var sel = succursalesAchatV2.filter(function(s){ return s.numero === f.succ; })[0];
        dispSucc.textContent = sel ? sel.nom : 'Succursale';
      }
    }
  }

  remplirMenuFiltreV2('achatV2', 'sommelier', achatV2Mode === 'suggestions'
    ? valeursUniquesV2(base.reduce(function(l, w) { return l.concat(w.__quis.map(function(q) { return { q: q }; })); }, []), 'q') : sommeliersConnusV2());
}

function toggleAchatPromoSeulV2() {
  achatV2PromoSeul = !achatV2PromoSeul;
  // pas encore là : relancée à chaque toucher si elle a raté (« Éteins et rallume »), jamais deux à la fois
  if (!promosMesV2) chargerPromosMesV2();
  remplirFiltresAchatV2();
  appliquerFiltresAchatV2();
}

function choisirModeAchatV2(mode) {
  achatV2Mode = mode;
  filtresAchatV2.couleur = ''; filtresAchatV2.pays = ''; filtresAchatV2.cepage = ''; filtresAchatV2.appellation = ''; filtresAchatV2.pastille = ''; filtresAchatV2.sommelier = '';
  if (mode === 'decouvertes' && !promosDecV2) chargerDecouvertesV2();
  remplirFiltresAchatV2();
  appliquerFiltresAchatV2();
  fermerFiltresV2('achatV2');
}

function majEntonnoirAchatV2() {
  var f = filtresAchatV2;
  var loupe = document.getElementById('achatV2-loupe');
  if (loupe) loupe.classList.toggle('actif', !!(achatV2PromoSeul || f.absent || f.couleur || f.pays || f.cepage || f.appellation || f.pastille || f.succ || f.sommelier));
}

function appliquerFiltresAchatV2() {
  if (achatV2Mode === 'decouvertes' && !promosDecV2) {
    chargerDecouvertesV2();
    remplirFiltresAchatV2();
    document.getElementById('achatV2-compte').textContent = '';
    document.getElementById('achatV2-cartes').innerHTML = '<div class="spinner-en-ligne">' + verreSpinnerHtmlV2() +
      '<div class="spinner-texte">Promos SAQ · <span id="achatV2-compteur">' + dureeDecouvertesV2() + '</span></div>' +
      '<div class="texte-secondaire sans-majuscules">Patience… la SAQ envoie toutes ses promotions. Ça peut prendre une minute ou deux.</div></div>';
    if (!COMPTEUR_DEC_V2) COMPTEUR_DEC_V2 = setInterval(function() {
      var el = document.getElementById('achatV2-compteur');
      if (!el || !promosDecEnCours) { clearInterval(COMPTEUR_DEC_V2); COMPTEUR_DEC_V2 = null; return; }
      el.textContent = dureeDecouvertesV2();
    }, 1000);
    majEntonnoirAchatV2();
    return;
  }
  // « En promo » avant la fin de leur recherche (8 déc. 2026, l'utilisateur : « rien ne m'indique qu'il recherche les promos ») :
  // l'attente de « Liste promos SAQ », jamais « 0 vin » ; la recherche ratée : le dire, et comment réessayer
  if (achatV2PromoSeul && !promosMesV2 && achatV2Mode !== 'decouvertes') {
    document.getElementById('achatV2-compte').textContent = '';
    var cartes = document.getElementById('achatV2-cartes');
    if (promosMesEnCours) {
      cartes.innerHTML = '<div class="spinner-en-ligne">' + verreSpinnerHtmlV2() + '<div class="spinner-texte">En promo</div>' +
        '<div class="texte-secondaire sans-majuscules">Je cherche les promotions des vins de la cave…</div></div>';
    } else {
      cartes.innerHTML = '<div class="texte-secondaire sans-majuscules"></div>';
      cartes.firstChild.textContent = (promosMesPanne || 'La SAQ ne répond pas') + '. Éteins et rallume « En promo » pour réessayer.';
    }
    majEntonnoirAchatV2();
    return;
  }
  var f = filtresAchatV2;
  var base = baseAchatV2();
  var filtered = base.filter(function(i){
    return passeFiltreV2(f.couleur, i.Couleur) &&
      passeFiltreV2(f.pays, i.Pays) &&
      passeFiltreV2(f.cepage, i.Cepage, contientCepageV2) &&
      passeFiltreV2(f.appellation, i.Appellation) &&
      passeFiltreV2(f.pastille, i['Pastille gout'], contientTexteV2) &&
      (!f.sommelier || passeFiltreV2(f.sommelier, quisDuVinAchatV2(i), listeContientV2));
  });
  afficherCartesAchatV2(filtered);
  majEntonnoirAchatV2();
}

function cleCartePanierV2(w) {
  return ((w['Code-barres'] || w['Code SAQ'] || w.Nom || '') + '').toString().trim().replace(/\s+/g, '');
}

// Qui a recommandé ce vin : « À découvrir » le sait déjà (Curieux Bégin compris) ; sinon, les notes des sommeliers
function quisDuVinAchatV2(w) { return w.__quis || sommeliersDuVinV2((w['Code SAQ'] || '').toString().trim()); }

function sommeliersDuVinV2(codeSAQ) {
  var c = (codeSAQ || '').toString().trim();
  if (!c) return [];
  var vus = {}, out = [];
  (ALL_SUGGESTIONS || []).forEach(function(s) {
    if ((s.codeSAQ || '').toString().trim() !== c) return;
    var nom = (s.sommelier || '').toString().trim();
    var k = normaliserRechercheV2(nom);
    if (nom && !vus[k]) { vus[k] = true; out.push(nom); }
  });
  return out;
}

var imgBonisAchatV2 = { 250:'https://res.cloudinary.com/dym93w23h/image/upload/v1786910660/250_hgv2se.png', 500:'https://res.cloudinary.com/dym93w23h/image/upload/v1786910661/500_ko3y8t.png', 750:'https://res.cloudinary.com/dym93w23h/image/upload/v1786910662/750_rscr3d.png', 800:'https://res.cloudinary.com/dym93w23h/image/upload/v1786910663/800_cqr4co.png', 1000:'https://res.cloudinary.com/dym93w23h/image/upload/v1786910664/1000_lunrjq.png', 1250:'https://res.cloudinary.com/dym93w23h/image/upload/v1786910665/1250_yeot7a.png', 1500:'https://res.cloudinary.com/dym93w23h/image/upload/v1786910666/1500_acyruz.png', 1750:'https://res.cloudinary.com/dym93w23h/image/upload/v1786910667/1750_rv32nr.png', 2000:'https://res.cloudinary.com/dym93w23h/image/upload/v1786910667/2000_c7mwzw.png', 2250:'https://res.cloudinary.com/dym93w23h/image/upload/v1786910668/2250_fm1igm.png', 2500:'https://res.cloudinary.com/dym93w23h/image/upload/v1786910669/2500_lygz2e.png', 2750:'https://res.cloudinary.com/dym93w23h/image/upload/v1786910670/2750_lw24g6.png', 3000:'https://res.cloudinary.com/dym93w23h/image/upload/v1786910671/3000_xu2s3l.png' };

function boisPointsAchatV2(pts) {
  if (!pts) return '';
  return imgBonisAchatV2[pts] ? '<br><img class="achat-bonis" src="' + imgBonisAchatV2[pts] + '" alt="+' + pts + ' pts">' : '<br>+' + pts + ' pts';
}

function blocPrixAchatV2(w) {
  var promo = promoDuVinV2(w);
  if (promo) {
    var barre = (promo.rabais > 0.01 && promo.prixRegulier != null) ? '<span class="prix-barre">' + montantV2(promo.prixRegulier) + '</span><br>' : '';
    var fin = (promo.prixFinal != null) ? montantV2(promo.prixFinal) : '';
    return '<div class="fs-12 color-white">' + barre + fin + changementPrixV2(w) + boisPointsAchatV2(promo.pointsBonis) + '</div>';
  }
  return blocPrixV2(w);
}

// Cépages PRINCIPAUX déjà eus (tout ALL_DATA, sauf les vins jamais eus : vinEuV2) — pour marquer les cépages nouveaux en Découvertes
// Les cépages principaux (nom commun) de la cave : de tous ses vins, bus compris (la 🍇 des Découvertes), ou, enCave, de ses
// seules bouteilles en cave, « À ranger » compris (le rond « Cépage absent », 28 nov. 2026)
function cepagesPrincipauxCaveV2(enCave) {
  var s = {};
  (enCave ? bouteillesEnCaveV2() : ALL_DATA || []).forEach(function(w){
    if (!enCave && !vinEuV2(w)) return;
    var c = cleCommuneCepageV2(cepageDominant(w));
    if (c) s[c] = true;
  });
  return s;
}

function afficherCartesAchatV2(liste) {
  var parCepage = (achatV2Mode === 'decouvertes');
  liste.sort(function(a, b){
    if (parCepage) {
      var ca = cleCommuneCepageV2(cepagesDuTexteV2(a.Cepage)[0]);
      var cbb = cleCommuneCepageV2(cepagesDuTexteV2(b.Cepage)[0]);
      if (ca !== cbb) { if (!ca) return 1; if (!cbb) return -1; return ca.localeCompare(cbb); }
      return (a.Nom || '').localeCompare(b.Nom || '');
    }
    var pa = normaliserRechercheV2(a.Pays || 'zzz');
    var pb = normaliserRechercheV2(b.Pays || 'zzz');
    if (pa !== pb) return pa.localeCompare(pb);
    return (a.Nom || '').localeCompare(b.Nom || '');
  });
  var div = document.getElementById('achatV2-cartes');
  document.getElementById('achatV2-compte').innerHTML = libelleCompteAchatV2(liste.length);
  if (liste.length === 0) { div.innerHTML = '<div class="texte-secondaire">' + (parCepage ? 'Aucune promotion' : achatV2Mode === 'essentiels' ? 'Aucun essentiel à racheter' : 'Aucune bouteille') + '</div>'; return; }
  var f = filtresAchatV2;
  var derniereSection = null;
  var cavePrincipaux = parCepage ? cepagesPrincipauxCaveV2() : null;
  div.innerHTML = liste.map(function(w){
    var entete = '';
    var sectionCle, sectionTexte;
    if (parCepage) {
      var cep = cepagesDuTexteV2(w.Cepage)[0] || '';
      sectionCle = cleCommuneCepageV2(cep);
      sectionTexte = cep ? cepageCommunV2(cep) : 'Sans cépage';
    } else {
      sectionCle = normaliserRechercheV2(w.Pays || '');
      sectionTexte = w.Pays || 'Sans pays';
    }
    if (sectionCle !== derniereSection) {
      derniereSection = sectionCle;
      var marque = (parCepage && cep && !cavePrincipaux[sectionCle]) ? ' <span class="cepage-nouveau">🍇</span>' : '';
      entete = '<div class="titre-2">' + sectionTexte + marque + '</div>';
    }
    var cle = cleCartePanierV2(w);
    var coche = !!panierSessionAchatV2[cle];
    var cb = (w['Code-barres'] || '').toString().trim().replace(/\s+/g, '');
    var codeSAQ = (w['Code SAQ'] || '').toString().trim();
    var nom = decodeHTML(w.Nom || '—');
    var sous = sousVinV2(w);
    if (achatV2Mode === 'suggestions') {
      var soms = quisDuVinAchatV2(w);
      if (soms.length) sous = [sous, '<span class="color-primary">' + soms.join(', ') + '</span>'].filter(Boolean).join('<br>');
    }
    var onclick;
    if (f.succ === 'TOUTES' && codeSAQ) onclick = 'dispoProchesAchatV2(\'' + codeSAQ + '\')';
    else if (w.__decouverte) onclick = codeSAQ ? 'window.open(\'https://www.saq.com/fr/' + codeSAQ + '\')' : '';
    else onclick = tapFicheV2(cb, 'achat');
    var cocheHtml = '<span class="coche-panier' + (coche ? ' actif' : '') + '" onclick="togglePanierSessionV2(\'' + cle.replace(/'/g, "\\'") + '\', event)"></span>';
    var prixHtml = blocPrixAchatV2(w);
    var btl = (achatV2Mode === 'favoris' && typeof w.__count === 'number') ? '<div class="fs-12">' + w.__count + ' btl</div>' : '';
    var dispo = (f.succ && f.succ !== 'TOUTES' && codeSAQ) ? '<div id="achatV2-dispo-' + codeSAQ + '">…</div>' : '';
    var proches = codeSAQ ? '<span id="achatV2-proches-' + codeSAQ + '"></span>' : '';
    var cellier = (w.Cellier === 'Oui') ? ' <span class="color-primary fs-11">Espace Cellier</span>' : '';
    return entete + carteV2({ classes: couleurClasseV2(w.Couleur) + (coche ? ' carte-vide' : ''), onclick: onclick, photo: w['Photo URL'], titre: nom + cellier,
      sous: sous, droite: cocheHtml + prixHtml + btl + dispo + proches, droiteClasses: 'carte-droite-empilee' });
  }).join('');

  if (f.succ) chargerDispoAchatV2(liste);
}

var panierSessionAchatV2 = {};

function togglePanierSessionV2(cle, ev) {
  if (ev) ev.stopPropagation();
  var actif;
  if (panierSessionAchatV2[cle]) { delete panierSessionAchatV2[cle]; actif = false; }
  else { panierSessionAchatV2[cle] = true; actif = true; }
  if (ev && ev.target) {
    ev.target.classList.toggle('actif', actif);
    var carte = ev.target.closest('.carte');
    if (carte) carte.classList.toggle('carte-vide', actif);
  }
}

function libelleCompteAchatV2(n) {
  var txt;
  if (achatV2Mode === 'decouvertes') txt = n + ' vin' + (n > 1 ? 's' : '') + ' en promotion';
  else if (achatV2Mode === 'suggestions') txt = n + ' vin' + (n > 1 ? 's' : '') + ' à découvrir';
  else if (achatV2Mode === 'nepasracheter') txt = n + ' vin' + (n > 1 ? 's' : '') + ' à ne pas racheter';
  else if (achatV2Mode === 'essentiels') txt = n + (n > 1 ? ' vins essentiels' : ' vin essentiel');
  else if (achatV2Mode === 'favoris') txt = n + ' vin' + (n > 1 ? 's' : '');
  else txt = n + ' vin' + (n > 1 ? 's' : '');
  if (achatV2Mode !== 'decouvertes' && achatV2PromoSeul) txt += ' en promotion';
  var f = filtresAchatV2;
  var sel = succursalesAchatV2.filter(function(s){ return s.numero === f.succ; })[0];
  if (sel) {
    var nom = (sel.nom || '').trim();
    var m = nom.match(/^(.*?)\s+[—–-]\s+(.*)$/) || nom.match(/^([^,]+),\s*(.*)$/);
    var lignes = 'Succ. ' + (m ? m[1] : nom);
    if (m && m[2]) lignes += '<br>' + m[2];
    txt += '<br><span class="color-primary">' + lignes + '</span>';
  } else if (f.succ === 'FAV') txt += '<br><span class="color-primary">Favorites</span>';
  else if (f.succ === 'TOUTES') txt += '<br><span class="color-primary">Toutes les succursales</span>';
  return txt;
}

function majCompteAchatV2() {
  var cartes = document.querySelectorAll('#achatV2-cartes .carte');
  var n = 0;
  Array.prototype.forEach.call(cartes, function(c){ if (c.style.display !== 'none') n++; });
  document.getElementById('achatV2-compte').innerHTML = libelleCompteAchatV2(n);
  majEntetesAchatV2();
}

// Masque un en-tête de section (pays/cépage) qui n'a plus aucune carte visible sous lui
function majEntetesAchatV2() {
  var div = document.getElementById('achatV2-cartes');
  if (!div) return;
  var entete = null;
  var aVisible = false;
  Array.prototype.forEach.call(div.children, function(el){
    if (el.classList.contains('titre-2')) {
      if (entete) entete.style.display = aVisible ? '' : 'none';
      entete = el;
      aVisible = false;
    } else if (el.classList.contains('carte') && el.style.display !== 'none') {
      aVisible = true;
    }
  });
  if (entete) entete.style.display = aVisible ? '' : 'none';
}

function chargerDispoAchatV2(liste) {
  var f = filtresAchatV2;
  if (!f.succ || f.succ === 'TOUTES') return;
  if (f.succ === 'FAV') {
    var favoris = succursalesAchatV2.map(function(s){ return s.numero; });
    liste.forEach(function(w){
      var codeSAQ = (w['Code SAQ'] || '').toString().trim();
      if (!codeSAQ) return;
      function el(){ return document.getElementById('achatV2-dispo-' + codeSAQ); }
      appelBackend('getSuccursalesDisponibles', { codeSAQ: codeSAQ }, { spinner: '', timeout: 120000 }).then(function(succursales){
        var e = el(); if (!e) return;
        var dansFav = (succursales || []).filter(function(s){ return favoris.indexOf(s.numero) !== -1 && s.quantite > 0; });
        if (!dansFav.length) { e.innerHTML = '<span class="dispo-non">✗</span>'; return; }
        e.innerHTML = dansFav.map(function(s){ return '<span class="dispo-oui">' + s.nom + ' ' + s.quantite + '</span>'; }).join('<br>');
      }).catch(function(){ var e = el(); if (e) e.textContent = '—'; });
    });
    return;
  }
  // Succursale précise : l'inventaire d'abord (un seul appel, gardé pour le scan sans réseau) → la liste se réduit
  // aux vins disponibles → la quantité n'est demandée que pour ceux-là. Sans inventaire : une question par vin, comme avant.
  var succ = f.succ;
  var codes = liste.map(function(w){ return (w['Code SAQ'] || '').toString().trim(); }).filter(Boolean);
  inventaireSuccV2(succ).then(function(inv) {
    if (filtresAchatV2.succ !== succ) return;
    var dispo = {};
    inv.produits.forEach(function(p){ dispo[p.codeSAQ] = true; });
    codes.forEach(function(codeSAQ){
      if (dispo[codeSAQ]) { quantiteDispoAchatV2(codeSAQ, succ); return; }
      var e = document.getElementById('achatV2-dispo-' + codeSAQ);
      var carte = e ? e.closest('.carte') : null;
      if (carte) carte.style.display = 'none';
    });
    majCompteAchatV2();
  }).catch(function() {
    if (filtresAchatV2.succ !== succ) return;
    codes.forEach(function(codeSAQ){ quantiteDispoAchatV2(codeSAQ, succ); });
  });
}

// Quantité d'un vin dans la succursale (« X btl ») ; absent → la carte est masquée
function quantiteDispoAchatV2(codeSAQ, succ) {
  function el(){ return document.getElementById('achatV2-dispo-' + codeSAQ); }
  appelBackend('verifierDispoSAQ', { codeSAQ: codeSAQ, succursale: succ }, { spinner: '' }).then(function(res){
    var e = el(); if (!e) return;
    if (res && res.disponible) {
      e.innerHTML = '<span class="dispo-oui">' + (res.quantite ? res.quantite + ' btl' : '✓') + '</span>';
    } else {
      var carte = e.closest('.carte');
      if (carte) carte.style.display = 'none';
      majCompteAchatV2();
    }
  }).catch(function(){ var e = el(); if (e) e.textContent = '—'; });
}

// ==================== INVENTAIRE DE LA SUCCURSALE ====================
// Tout ce que la succursale choisie dans la Liste d'achat a en stock (route getInventaireSuccursale, ~1500 produits).
// Chargé une fois par succursale (dans l'auto, avec du réseau), gardé en mémoire pour le scan entre les murs de béton,
// et en copie dans le téléphone (repris au redémarrage : < 24 h, ou toujours sans réseau). Vidé par le bouton « Données ».
var INVENTAIRE_SUCC_V2 = null;         // { succ, produits: [{ codeSAQ, nom, cups:[…], pays, appellation, cepage, aromes… }] }
var INVENTAIRE_SUCC_V2_ATTENTE = null; // { succ, promesse } pendant le chargement (évite les doubles appels)

function inventaireSuccV2(succ) {
  if (INVENTAIRE_SUCC_V2 && INVENTAIRE_SUCC_V2.succ === succ) return Promise.resolve(INVENTAIRE_SUCC_V2);
  if (INVENTAIRE_SUCC_V2_ATTENTE && INVENTAIRE_SUCC_V2_ATTENTE.succ === succ) return INVENTAIRE_SUCC_V2_ATTENTE.promesse;
  function page(n, cumul) {
    return appelBackend('getInventaireSuccursale', { succursale: succ, page: n }, { spinner: '', timeout: 330000 }).then(function(res) {
      // Exige une vraie réponse : un backend pas encore redéployé répond « Action inconnue » → on retombe sur l'ancien mode
      if (!res || res.success !== true || !Array.isArray(res.produits)) throw new Error((res && (res.message || res.error)) || 'Inventaire indisponible');
      cumul = cumul.concat(res.produits);
      if (!res.termine && res.pageSuivante) return page(res.pageSuivante, cumul);
      return cumul;
    });
  }
  var promesse = page(1, []).then(function(produits) {
    INVENTAIRE_SUCC_V2 = { succ: succ, produits: produits };
    garderCopieV2('inventaireSucc', INVENTAIRE_SUCC_V2); // pour rouvrir l'app sans réseau en succursale
    return INVENTAIRE_SUCC_V2;
  });
  INVENTAIRE_SUCC_V2_ATTENTE = { succ: succ, promesse: promesse };
  var fin = function() { if (INVENTAIRE_SUCC_V2_ATTENTE && INVENTAIRE_SUCC_V2_ATTENTE.promesse === promesse) INVENTAIRE_SUCC_V2_ATTENTE = null; };
  promesse.then(fin, fin);
  return promesse;
}

// Produit de l'inventaire qui porte ce code-barres (un code par millésime ; zéros de tête ignorés)
function produitInventaireParCodeV2(code) {
  if (!INVENTAIRE_SUCC_V2) return null;
  var produits = INVENTAIRE_SUCC_V2.produits;
  for (var i = 0; i < produits.length; i++) {
    if ((produits[i].cups || []).some(function(c){ return memeCodeV2(c, code); })) return produits[i];
  }
  return null;
}

function dispoProchesAchatV2(codeSAQ) {
  var el = document.getElementById('achatV2-proches-' + codeSAQ);
  if (!el) return;
  el.innerHTML = '<br>Recherche…';
  function chercher(lat, lng) {
    appelBackend('getSuccursalesDisponibles', { codeSAQ: codeSAQ, lat: lat, lng: lng }, { spinner: '', timeout: 120000 }).then(function(succursales){
      var dispo = (succursales || []).filter(function(s){ return s.quantite > 0; });
      if (!dispo.length) { el.innerHTML = '<br><span class="dispo-non">✗</span>'; return; }
      el.innerHTML = dispo.slice(0, 3).map(function(s){
        var adresseMaps = encodeURIComponent([s.adresse, s.ville, 'QC'].filter(Boolean).join(', '));
        return '<br><span class="dispo-oui" onclick="event.stopPropagation(); window.open(\'https://maps.apple.com/?daddr=' + adresseMaps + '\', \'_blank\')">' + s.nom + ' ' + s.quantite + '</span>';
      }).join('');
    }).catch(function(err) { el.innerHTML = ''; journaliserV2('Succursales proches')(err); });
  }
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      function(pos) { chercher(pos.coords.latitude, pos.coords.longitude); },
      function() { chercher(null, null); }
    );
  } else { chercher(null, null); }
}

// ==================== GESTION DES SUCCURSALES FAVORITES ====================
var toutesSuccursalesV2 = [];
var gererFavCibleV2 = '';

function gererFavoritesV2(cible) {
  gererFavCibleV2 = cible;
  chargerToutesSuccursalesV2(rendreGererFavoritesV2);
}

// Toutes les succursales de la SAQ, demandées une fois, puis suite()
function chargerToutesSuccursalesV2(suite) {
  if (toutesSuccursalesV2.length) { suite(); return; }
  appelBackend('getToutesSuccursales', {}, { spinner: ' ' }).then(function(liste) {
    toutesSuccursalesV2 = liste || [];
    suite();
  }).catch(function(err) { messageErreurV2('Liste des succursales indisponible : ' + causeV2(err)); });
}

// Les succursales dont la ville ou l'adresse contient ce qui est tapé (deux lettres au moins)
function chercherSuccursalesV2(tape) {
  var terme = normaliserRechercheV2((tape || '').trim());
  return terme.length < 2 ? [] : toutesSuccursalesV2.filter(function(s) { return normaliserRechercheV2(s.ville + ' ' + s.adresse).indexOf(terme) !== -1; });
}

function rendreGererFavoritesV2() {
  var menu = document.getElementById(gererFavCibleV2 + '-f-succ-menu');
  if (!menu) return;
  var html = '<div class="item-liste actif" onclick="finirGererFavoritesV2()">Terminé</div>';
  html += succursalesAchatV2.map(function(s) {
    return '<div class="item-liste" onclick="changerFavoriteV2(\'' + s.numero + '\')">' + s.nom + '<span class="fav-x">✗</span></div>';
  }).join('');
  html += '<input type="text" id="gererFavV2-filtre" class="champ-saisie" placeholder="Chercher une ville" oninput="filtrerGererFavoritesV2()">';
  html += '<div id="gererFavV2-liste"></div>';
  menu.innerHTML = html;
  menu.classList.add('ouvert');
  filtrerGererFavoritesV2();
}

function filtrerGererFavoritesV2() {
  var div = document.getElementById('gererFavV2-liste');
  if (!div) return;
  var champ = document.getElementById('gererFavV2-filtre');
  if (normaliserRechercheV2(champ ? champ.value.trim() : '').length < 2) { div.innerHTML = '<div class="texte-secondaire"></div>'; return; }
  var favNums = succursalesAchatV2.map(function(s) { return s.numero; });
  div.innerHTML = chercherSuccursalesV2(champ.value).filter(function(s) { return favNums.indexOf(s.numero) === -1; }).map(function(s) {
    var nom = (s.ville + ' — ' + s.adresse);
    return '<div class="item-liste" onclick="changerFavoriteV2(\'' + s.numero + '\', \'' + nom.replace(/'/g, "\\'") + '\')">+ ' + nom + '</div>';
  }).join('');
}

// Une succursale favorite : ajoutée (avec son nom) ou retirée (sans nom), puis la liste redessinée
function changerFavoriteV2(numero, nom) {
  var appel = nom ? ['ajouterSuccursale', { nom: nom, numero: numero }, 'Ajout'] : ['supprimerSuccursale', { numero: numero }, 'Retrait'];
  appelBackend(appel[0], appel[1], { spinner: appel[2] }).then(function() {
    SUCC_FAV_NOMS_V2 = null;
    succursalesAchatV2 = succursalesAchatV2.filter(function(s) { return s.numero !== numero; });
    if (nom) succursalesAchatV2.push({ nom: nom, numero: numero });
    rendreGererFavoritesV2();
  }).catch(signalerErreurV2);
}

function finirGererFavoritesV2() {
  remplirFiltresAchatV2();
  var menu = document.getElementById(gererFavCibleV2 + '-f-succ-menu');
  if (menu) menu.classList.add('ouvert');
}

// ==================== FACTURE SAQ V2 ====================
var RECU_V2_ITEMS = [];
var RECU_V2_INDEX = 0;
var RECU_V2_BINGOS = 0;   // vins de la facture proposés dans Curieux Bégin (« Facture traitée — 2 bingos »)
var RECU_V2_ENTRES = [];  // les vins entrés, pour le ticket sous la validation : { nom, codeSAQ, qte, couleur, photo }

var RECU_V2_VISITE = { jour: '', succursale: '' };   // la visite de la facture : sa date, le nom de la succursale
var SUCC_FAV_NOMS_V2 = null;   // les favorites sous leur nom des Achats : [{ numero, nom }]

function ouvrirRecuV2() {
  document.getElementById('recuV2-fichier').value = '';
  document.getElementById('recuV2Container').style.display = 'flex';
  RECU_V2_BINGOS = 0;
  if (!ALL_CURIEUXBEGIN || !ALL_CURIEUXBEGIN.length) chargerCurieuxBeginScanV2(majBingoRecuV2);
}

// Bingo ! le vin à valider a été proposé dans Curieux Bégin : le plat et la saison → la recette
function majBingoRecuV2() {
  var div = document.getElementById('recuValidationV2-bingo');
  if (!div) return;
  var saq = (document.getElementById('recuValidationV2-codesaq').value || '').replace(/\D/g, '').trim();
  div.innerHTML = saq ? citationCurieuxBeginV2(saq, 'Bingo ! Curieux Bégin') : '';
}

function fermerRecuV2() {
  document.getElementById('recuV2Container').style.display = 'none';
  document.getElementById('recuValidationV2Container').style.display = 'none';
  RECU_V2_ITEMS = [];
  RECU_V2_INDEX = 0;
  RECU_V2_BINGOS = 0;
  RECU_V2_ENTRES = [];
}

function traiterPhotoRecuV2(input) {
  var fichier = input.files && input.files[0];
  if (!fichier) return;
  var lecteur = new FileReader();
  lecteur.onload = function() {
    var base64 = lecteur.result.split(',')[1];
    appelBackend('extraireRecuSAQ', { image: base64 }, { spinner: 'Lecture de la facture', timeout: 60000 }).then(function(res) {
      if (!res || !res.success) {
        messageErreurV2('Erreur OCR : ' + ((res && res.error) || 'inconnue'));
        fermerRecuV2();
        return;
      }
      if (!res.items || !res.items.length) {
        afficherMessage('Aucun code trouvé sur la facture');
        fermerRecuV2();
        return;
      }
      RECU_V2_ITEMS = res.items;
      RECU_V2_INDEX = 0;
      RECU_V2_ENTRES = [];
      RECU_V2_VISITE = { jour: res.date || dateIsoV2(), succursale: (res.succursale && res.succursale.nom) || '' };
      document.getElementById('recuV2Container').style.display = 'none';
      document.getElementById('recuValidationV2Container').style.display = 'flex';
      afficherVisiteRecuV2();
      if (!RECU_V2_VISITE.succursale) ouvrirSuccursaleRecuV2();
      afficherProchainRecuVinV2();
    }).catch(function(err) {
      messageErreurV2('Erreur de lecture de la facture : ' + causeV2(err));
      fermerRecuV2();
    });
  };
  lecteur.readAsDataURL(fichier);
}

// ===== La succursale et la date de la facture (24 déc. 2026, l'utilisateur ; sur aperçu : « 1 », deux lignes sous le titre) =====
// Lues par le serveur ; toucher une ligne la corrige, jusqu'au premier vin entré (toute la visite garde un seul endroit, un seul
// jour). Pas lue : la liste s'ouvre toute seule, les favorites d'abord ; « Aucune » laisse vide. Rien ne bloque l'entrée des vins.
function afficherVisiteRecuV2(texte) {
  document.getElementById('recuValidationV2-succ').textContent = texte || RECU_V2_VISITE.succursale || 'Choisis la succursale';
  document.getElementById('recuValidationV2-date').textContent = jourV2(RECU_V2_VISITE.jour, true);
  document.getElementById('recuValidationV2-succ-menu').classList.remove('ouvert');
  document.getElementById('recuValidationV2-jour').style.display = 'none';
}
function visiteRecuFigeeV2() {
  if (RECU_V2_ENTRES.length) afficherMessage('Un vin est déjà entré avec cette visite');
  return RECU_V2_ENTRES.length > 0;
}
function ouvrirDateRecuV2() {
  if (visiteRecuFigeeV2()) return;
  var champ = document.getElementById('recuValidationV2-jour');
  champ.max = dateIsoV2();
  champ.value = RECU_V2_VISITE.jour;
  champ.style.display = champ.style.display === 'none' ? '' : 'none';
}
function choisirDateRecuV2(jour) {
  if (!jour) return;
  if (jour > dateIsoV2()) { afficherMessage('Cette date est à venir'); return; }
  RECU_V2_VISITE.jour = jour;
  afficherVisiteRecuV2();
}
function ouvrirSuccursaleRecuV2() {
  if (visiteRecuFigeeV2()) return;
  var menu = document.getElementById('recuValidationV2-succ-menu');
  if (menu.classList.contains('ouvert')) { menu.classList.remove('ouvert'); return; }
  menu.classList.add('ouvert');
  rendreSuccursalesRecuV2();
  if (SUCC_FAV_NOMS_V2) return;
  appelBackend('nomsSuccursales', {}, { spinner: '', timeout: 60000 }).then(function(liste) {
    SUCC_FAV_NOMS_V2 = (liste || []).sort(function(a, b) { return a.nom.localeCompare(b.nom); });
    if (!document.getElementById('recuValidationV2-succ-filtre')) rendreSuccursalesRecuV2();   // il cherche déjà une ville : la laisser
  }).catch(journaliserV2('Succursales de la facture'));
}
function rendreSuccursalesRecuV2() {
  var ligne = function(texte, clic) { return '<div class="item-liste" onclick="' + clic + '">' + texte + '</div>'; };
  document.getElementById('recuValidationV2-succ-menu').innerHTML = ligne('Aucune', "choisirSuccursaleRecuV2('')") +
    (SUCC_FAV_NOMS_V2 || []).map(function(s) { return ligne(s.nom, "choisirSuccursaleRecuV2('" + s.numero + "')"); }).join('') +
    ligne('Toutes les succursales…', 'toutesSuccursalesRecuV2()');
}
// Toutes : chercher par la ville (la liste de « Gérer les favorites »)
function toutesSuccursalesRecuV2() {
  chargerToutesSuccursalesV2(function() {
    var menu = document.getElementById('recuValidationV2-succ-menu');
    menu.innerHTML = '<input type="text" id="recuValidationV2-succ-filtre" class="champ-saisie" placeholder="Chercher une ville" oninput="filtrerSuccursalesRecuV2()"><div id="recuValidationV2-succ-liste"></div>';
  });
}
function filtrerSuccursalesRecuV2() {
  document.getElementById('recuValidationV2-succ-liste').innerHTML = chercherSuccursalesV2(document.getElementById('recuValidationV2-succ-filtre').value).map(function(s) {
    return '<div class="item-liste" onclick="choisirSuccursaleRecuV2(\'' + s.numero + '\')">' + s.ville + ' — ' + s.adresse + '</div>';
  }).join('');
}
function choisirSuccursaleRecuV2(numero) {
  RECU_V2_VISITE.succursale = '';
  if (!numero) { afficherVisiteRecuV2('Aucune succursale'); return; }
  var fav = (SUCC_FAV_NOMS_V2 || []).filter(function(s) { return s.numero === numero; })[0];
  if (fav) { RECU_V2_VISITE.succursale = fav.nom; afficherVisiteRecuV2(); return; }
  appelBackend('nomsSuccursales', { numero: numero }, { spinner: 'Succursale', timeout: 60000 }).then(function(liste) {
    RECU_V2_VISITE.succursale = (liste && liste[0] && liste[0].nom) || '';
    afficherVisiteRecuV2();
  }).catch(signalerErreurV2);
}

// Après le dernier vin, l'écran reste sur le ticket complet (le ✕ le ferme) ; rien d'entré → il se ferme sur le message
function afficherProchainRecuVinV2() {
  var fini = RECU_V2_INDEX >= RECU_V2_ITEMS.length;
  rendreTicketRecuV2();
  document.getElementById('recuValidationV2-saisie').style.display = fini ? 'none' : '';
  document.getElementById('recuValidationV2-titre').textContent = fini ? 'Facture SAQ' : 'Valider l\'achat';
  if (fini) {
    var bingos = RECU_V2_BINGOS;
    var message = bingos ? 'Facture traitée — ' + bingos + ' bingo' + (bingos > 1 ? 's' : '') : 'Facture traitée';
    if (RECU_V2_ENTRES.length) { document.getElementById('recuValidationV2-compte').textContent = message; return; }
    fermerRecuV2();
    afficherMessage(message);
    return;
  }
  var item = RECU_V2_ITEMS[RECU_V2_INDEX];
  document.getElementById('recuValidationV2-compte').textContent = (RECU_V2_INDEX + 1) + ' / ' + RECU_V2_ITEMS.length;
  document.getElementById('recuValidationV2-codesaq').value = item.codeSAQ || '';
  document.getElementById('recuValidationV2-qte').value = (item.qte && item.qte > 0) ? item.qte : 1;
  document.getElementById('recuValidationV2-statut').textContent = '';
  majBingoRecuV2();

  var codeSAQ = (item.codeSAQ || '').toString().trim();
  document.getElementById('recuValidationV2-nom').value = codeSAQ ? 'Recherche...' : '';
  if (!codeSAQ) return;

  var connu = vinParCodeSAQV2(codeSAQ);
  if (connu) {
    document.getElementById('recuValidationV2-nom').value = decodeHTML(connu.Nom || '');
    return;
  }

  appelBackend('ficheSAQ', { codeSAQ: codeSAQ }, { spinner: '' }).then(function(res) {
    var nom = (res && res.success && res.data) ? (res.data.nom || '') : '';
    document.getElementById('recuValidationV2-nom').value = nom ? decodeHTML(nom) : 'Vin introuvable, vérifie le code';
  }).catch(function() {
    document.getElementById('recuValidationV2-nom').value = 'Vin introuvable, vérifie le code';
  });
}

function passerRecuVinV2() {
  RECU_V2_INDEX++;
  afficherProchainRecuVinV2();
}

function confirmerRecuVinV2() {
  var codeSAQ = document.getElementById('recuValidationV2-codesaq').value.replace(/\D/g, '').trim();
  var statutEl = document.getElementById('recuValidationV2-statut');
  if (!codeSAQ) { statutEl.textContent = 'Écris un code SAQ'; return; }

  var qte = parseInt((document.getElementById('recuValidationV2-qte').value || '1'), 10);
  if (!(qte >= 1 && qte <= 99)) qte = 1;
  var bouteilles = [];
  for (var b = 0; b < qte; b++) bouteilles.push({ meuble: '', rangee: '', espace: '' });

  // Un vin déjà dans la cave (son code SAQ) : son code-barres est connu, la SAQ n'a pas à répondre (27 nov. 2026 : trois vins
  // d'une Facture « introuvables », dont un déjà acheté). Un vin nouveau : son code-barres à la SAQ (page, sinon catalogue).
  var connu = vinParCodeSAQV2(codeSAQ);
  var cupConnu = connu ? (connu['Code-barres'] || '').toString().replace(/\D/g, '') : '';
  (cupConnu ? Promise.resolve({ success: true, data: { codeCUP: cupConnu } }) : testSAQAvecRetryV2(codeSAQ)).then(function(scrap) {
    var trouve = scrap && scrap.success && scrap.data;
    var codeCUP = trouve ? (scrap.data.codeCUP || '').replace(/\D/g, '').trim() : '';
    if (!codeCUP) {
      // trouvé sans code-barres (ni sur sa page ni au catalogue), ou la SAQ qui ne répond pas : le dire, jamais « introuvable » à tort
      var cause = trouve ? '' : (scrap && scrap.error) || '';
      statutEl.textContent = trouve && scrap.data.nom ? 'Pas de code-barres à la SAQ pour ce vin'
        : /^Code HTTP: 404$/.test(cause) || !cause ? 'Vin introuvable, corrige le code' : 'La SAQ ne répond pas (' + cause + '), réessaie';
      if (cause && !/^Code HTTP: 404$/.test(cause)) logErreurV2('Facture, SAQ : ' + cause, 'facture', codeSAQ);
      return;
    }
    return appelBackend('ajouterVinAvecBouteilles', { codebarre: codeCUP, codeSAQ: codeSAQ, note: '', bouteilles: JSON.stringify(bouteilles), nom: '', source: 'Facture', jour: RECU_V2_VISITE.jour, succursale: RECU_V2_VISITE.succursale }, { spinner: 'Ajout' }).then(function(res) {
      if (!res || !res.success) {
        statutEl.textContent = (res && res.message) || 'Erreur d\'ajout';
        return;
      }
      ALL_ACHATS = null;   // le serveur a compté l'achat
      return rechargerInventaireV2('Ajout').then(function() {
        if (platsCurieuxBeginV2(codeSAQ).length) RECU_V2_BINGOS++;
        var vin = vinParCodeSAQV2(codeSAQ) || {};
        RECU_V2_ENTRES.push({ nom: vin.Nom ? decodeHTML(vin.Nom) : document.getElementById('recuValidationV2-nom').value, codeSAQ: codeSAQ, qte: qte,
          couleur: vin.Couleur || '', photo: vin['Photo URL'] || '' });
        RECU_V2_INDEX++;
        afficherProchainRecuVinV2();
      });
    });
  }).catch(function(err) {
    statutEl.textContent = 'Erreur : ' + causeV2(err);
    logErreurV2('Facture : ' + causeV2(err), 'facture');
  });
}

// Le ticket des vins entrés (21 nov. 2026, l'utilisateur : « pendant la validation », « c'est pareil qu'une fiche vin ») : la
// carte d'un vin de l'app — photo, couleur, nom, son code SAQ dessous, « 2 btl » à droite —, puis le total des bouteilles.
// Caché tant que rien n'est entré.
function rendreTicketRecuV2() {
  var ticket = document.getElementById('recuValidationV2-ticket');
  var total = 0;
  ticket.style.display = RECU_V2_ENTRES.length ? '' : 'none';
  ticket.innerHTML = RECU_V2_ENTRES.map(function(e) {
    total += e.qte;
    return carteV2({ classes: couleurClasseV2(e.couleur), photo: e.photo, placePhoto: true, titre: e.nom, sous: e.codeSAQ, droite: e.qte + ' btl' });
  }).join('') + '<div class="texte-secondaire">Total : ' + total + ' bouteille' + (total > 1 ? 's' : '') + '</div>';
}

// ==================== IMPORTER DES ACHATS (30 oct. 2026) ====================
// L'historique d'achat de saq.com, copié tel quel : chaque visite (date, succursale) et ses produits. La liste à cocher :
// les vins absents de Dionysos, tous cochés sauf les spiritueux et les formats autres que 750 ml. Importer : chaque vin coché
// est retrouvé à la SAQ par son nom (même nom, même couleur, même format) et entre avec sa fiche, sans bouteille (« Racheter »
// à Oui) — un doute le laisse « À vérifier ». Puis les achats des vins de la cave s'inscrivent (onglet Achats, sans doublon :
// l'import se recommence sans risque). Les bouteilles ne sont jamais touchées.
var IMPORT_ACHATS_V2 = null;
var MOIS_ACHATS_V2 = { janvier: 1, fevrier: 2, mars: 3, avril: 4, mai: 5, juin: 6, juillet: 7, aout: 8, septembre: 9, octobre: 10, novembre: 11, decembre: 12 };

function ouvrirImportAchatsV2() {
  IMPORT_ACHATS_V2 = null;
  document.getElementById('importAchatsV2-texte').value = '';
  montrerPageV2('importAchatsV2Container');
  afficherImportAchatsV2();
}

// Un import en cours s'arrête après le vin en cours : ce qui est fait est gardé (ses achats s'inscrivent)
function fermerImportAchatsV2() {
  if (IMPORT_ACHATS_V2) IMPORT_ACHATS_V2.arret = true;
  cacherPageV2('importAchatsV2Container');
}

// Un nom comparable : sans majuscules, accents ni ponctuation (« Montepulciano-d'Abruzzo » = « Montepulciano d'Abruzzo »)
function cleNomAchatV2(t) {
  return normaliserRechercheV2(decodeHTML(t || '')).replace(/[^a-z0-9]+/g, ' ').trim();
}
// « Vin rouge », « Vin mousseux rosé », « Vodka »… → la couleur de Dionysos ; ce qui n'est pas du vin = Spiritueux
function couleurAchatV2(type) {
  var t = normaliserRechercheV2(type);
  if (/mousseux|champagne|cremant|cava|prosecco/.test(t)) return 'Bulles';
  if (t.indexOf('vin rouge') === 0) return 'Rouge';
  if (t.indexOf('vin blanc') === 0) return 'Blanc';
  if (t.indexOf('vin rose') === 0) return 'Rosé';
  return t.indexOf('vin') === 0 ? '' : 'Spiritueux';
}
// Deux couleurs qui peuvent être le même vin : comparées seulement si ce sont deux couleurs de vin (rouge, blanc, rosé)
function memeCouleurAchatV2(a, b) {
  var x = normaliserRechercheV2(a).trim(), y = normaliserRechercheV2(b).trim(), vin = /^(rouge|blanc|rose)$/;
  return !vin.test(x) || !vin.test(y) || x === y;
}
// Les millilitres d'un format (« 750 ml » → 750, « 1,5 L » → 1500) ; 0 s'il n'y en a pas
function mlFormatV2(f) {
  var m = normaliserRechercheV2(f).replace(',', '.').match(/(\d+(?:\.\d+)?)\s*(ml|l)?\b/);
  return m ? Math.round(parseFloat(m[1]) * (m[2] === 'l' ? 1000 : 1)) : 0;
}

// Le texte collé → { visites, vins: [{ nom, couleur, format, pays, achats: [{ date, succursale, quantite }] }] }, un vin par nom
// et couleur. Une visite = une ligne « 1 novembre 2024 » suivie de la succursale ; un produit = sa ligne « Vin rouge | 750 ml |
// France », précédée de son nom (millésime retiré), puis, dans l'app SAQ, « Qté achetée: 2 » (29 nov. 2026 ; sans elle : 1).
// Une caissette n'a pas de ligne de vin (« Caissette réutilisable | false | false ») : ignorée, sa quantité aussi.
function lireAchatsSaqV2(texte) {
  var lignes = (texte || '').split(/\r?\n/).map(function(l) { return l.trim(); });
  var vins = {}, ordre = [], visite = null, visites = 0, dernier = null;
  lignes.forEach(function(l, i) {
    var d = normaliserRechercheV2(l).match(/^(\d{1,2})(?:er)? ([a-z]+) (\d{4})$/);
    if (d && MOIS_ACHATS_V2[d[2]]) {
      visite = { date: d[3] + '-' + ('0' + MOIS_ACHATS_V2[d[2]]).slice(-2) + '-' + ('0' + d[1]).slice(-2), succursale: lignes[i + 1] || '' };
      visites++;
      dernier = null;
      return;
    }
    var q = normaliserRechercheV2(l).match(/^qte achetee\s*:\s*(\d+)$/);
    if (q) { if (dernier) dernier.quantite = parseInt(q[1], 10); dernier = null; return; }
    var t = l.split('|').map(function(x) { return x.trim(); });
    if (t.length === 3) dernier = null;
    if (!visite || t.length !== 3 || !t[1] || t[1] === 'false' || !lignes[i - 1]) return;
    var nom = lignes[i - 1].replace(/\s+(19|20)\d{2}$/, '');
    var couleur = couleurAchatV2(t[0]);
    var cle = cleNomAchatV2(nom) + '|' + couleur;
    if (!vins[cle]) { vins[cle] = { nom: nom, couleur: couleur, format: t[1], pays: t[2], achats: [] }; ordre.push(cle); }
    vins[cle].achats.push(dernier = { date: visite.date, succursale: visite.succursale });
  });
  return { visites: visites, vins: ordre.map(function(k) { return vins[k]; }) };
}

// Le rond « Importer » sous le texte collé (28 nov. 2026, l'utilisateur : « Si il faut que tu m'expliques la fonction c'est pas
// bon signe » ; avant : « Lire », puis « Importer » même sans rien à choisir) : l'inventaire frais, chaque vin retrouvé dans la
// cave (même nom, même couleur) voit ses achats inscrits tout de suite ; un vin absent attend dans la liste, coché pour l'ajouter
// (le rond « Importer » sous la liste)
function lireImportAchatsV2() {
  var lu = lireAchatsSaqV2(document.getElementById('importAchatsV2-texte').value);
  if (!lu.vins.length) { afficherMessage('Aucun achat reconnu : colle l\'historique d\'achat de saq.com'); return; }
  rechargerInventaireV2('Lecture').then(function() {
    var cave = {};
    (ALL_DATA || []).forEach(function(i) { var k = cleNomAchatV2(i.Nom); (cave[k] = cave[k] || []).push(i); });
    lu.vins.forEach(function(v) {
      v.cave = (cave[cleNomAchatV2(v.nom)] || []).filter(function(i) { return memeCouleurAchatV2(i.Couleur, v.couleur); })[0] || null;
      v.coche = !v.cave && v.couleur !== 'Spiritueux' && mlFormatV2(v.format) === 750;
    });
    var e = IMPORT_ACHATS_V2 = { visites: lu.visites, vins: lu.vins, aVerifier: [], ajoutes: 0, achats: 0, quantites: 0, bus: 0, lance: true };
    return inscrireAchatsV2(e, 'Import').catch(function(err) { e.erreur = causeServeurV2(err); });
  }).then(afficherImportAchatsV2).catch(function(err) { messageErreurV2('Importer des achats : ' + causeServeurV2(err)); });
}

function basculerAchatV2(i) {
  var v = IMPORT_ACHATS_V2 && IMPORT_ACHATS_V2.vins[i];
  if (!v || IMPORT_ACHATS_V2.enCours) return;
  v.coche = !v.coche;
  afficherImportAchatsV2();
}

function importerAchatsV2() {
  var e = IMPORT_ACHATS_V2;
  if (!e || e.enCours) return;
  var aFaire = e.vins.filter(function(v) { return v.coche && !v.cave && e.aVerifier.indexOf(v) === -1; });
  e.enCours = true; e.lance = true; e.arret = false; e.erreur = ''; e.position = 0; e.total = aFaire.length;
  afficherImportAchatsV2();
  var suite = rechargerInventaireV2('');
  aFaire.forEach(function(v) {
    suite = suite.then(function() {
      if (e.arret) return;
      e.position++;
      var pos = document.getElementById('importAchatsV2-position');
      if (pos) pos.textContent = e.position;
      return importerUnVinAchatV2(e, v);
    });
  });
  suite.catch(function(err) { e.erreur = causeServeurV2(err); })
    .then(function() { return inscrireAchatsV2(e, ''); })
    .catch(function(err) { e.erreur = e.erreur || causeServeurV2(err); })
    .then(function() { return rechargerInventaireV2(''); })
    .catch(journaliserV2('Importer des achats'))
    .then(function() { e.enCours = false; afficherImportAchatsV2(); });
}

// Un vin coché, cherché à la SAQ par son nom : un seul produit sûr (même nom, même couleur, même format) → il entre ;
// sinon il attend « À vérifier » avec les produits trouvés. Une SAQ muette arrête l'import (à relancer).
function importerUnVinAchatV2(e, v) {
  return appelBackend('chercherVinsSAQParNom', { nom: v.nom }, { spinner: '' }).then(function(res) {
    verifierReponseV2(res);
    if (!res || !res.success) throw new Error((res && res.message) || 'Recherche SAQ refusée');
    var cle = cleNomAchatV2(v.nom), ml = mlFormatV2(v.format);
    v.candidats = (res.produits || []).filter(function(p) { return memeCouleurAchatV2(p.couleur, v.couleur); });
    var surs = v.candidats.filter(function(p) {
      return cleNomAchatV2(p.nom) === cle && (!ml || !mlFormatV2(p.format) || mlFormatV2(p.format) === ml);
    });
    if (surs.length === 1) return creerVinAchatV2(e, v, surs[0], '');
    v.raison = v.candidats.length ? 'Lequel ?' : 'Introuvable à la SAQ';
    e.aVerifier.push(v);
  });
}

// Le vin trouvé entre dans la cave (importerVinSAQ : sans bouteille, rien d'écrit s'il y est déjà sous un autre nom)
function creerVinAchatV2(e, v, p, spinner) {
  function fin(cave) {
    v.cave = cave;
    e.aVerifier = e.aVerifier.filter(function(x) { return x !== v; });
  }
  var connu = vinParCodeSAQV2(p.codeSAQ);
  if (connu) { fin(connu); return Promise.resolve(); }
  return appelBackend('importerVinSAQ', { codeSAQ: p.codeSAQ, cups: JSON.stringify(p.cups || []) }, { spinner: spinner }).then(function(res) {
    verifierReponseV2(res);
    if (!res || !res.success) {
      v.raison = (res && res.message) || 'Ajout refusé';
      if (e.aVerifier.indexOf(v) === -1) e.aVerifier.push(v);
      return;
    }
    if (!res.dejaLa) e.ajoutes++;
    fin({ 'Code SAQ': p.codeSAQ, 'Code-barres': res.codebarre, Racheter: 'Oui' });
  });
}

// Les achats des vins de la cave pas encore inscrits (le serveur ne double pas ceux qu'il a déjà, il complète leur quantité,
// puis inscrit à l'Historique les bouteilles achetées jamais vues) ; une proposition achetée redevient un vin (« Racheter »
// à Oui, comme à l'Arrivée)
function inscrireAchatsV2(e, spinner) {
  var vins = e.vins.filter(function(v) { return v.cave && !v.inscrit; });
  var achats = [];
  vins.forEach(function(v) {
    var saq = (v.cave['Code SAQ'] || '').toString().trim(), cb = (v.cave['Code-barres'] || '').toString().trim();
    v.achats.forEach(function(a) { achats.push({ date: a.date, succursale: a.succursale, nom: v.nom, codeSAQ: saq, codebarre: cb, quantite: a.quantite }); });
  });
  if (!achats.length) return Promise.resolve();
  return appelBackend('ajouterAchats', { achats: JSON.stringify(achats) }, { spinner: spinner }).then(function(res) {
    verifierReponseV2(res);
    if (!res || !res.success) throw new Error((res && res.message) || 'Achats refusés');
    vins.forEach(function(v) { v.inscrit = true; });
    e.achats += res.ajoutes || 0;
    e.quantites += res.quantites || 0;
    e.bus += res.bus || 0;
    ALL_ACHATS = null;
    if (res.bus) ALL_HISTORIQUE = [];
    return vins.filter(function(v) { return estPropositionV2(v.cave) && v.cave['Code-barres']; }).reduce(function(suite, v) {
      return suite.then(function() {
        return appelBackend('updateWineField', { codebarre: v.cave['Code-barres'], field: 'Racheter', value: 'Oui' }, { spinner: spinner });
      });
    }, Promise.resolve());
  });
}

// « À vérifier » : le bon produit touché entre dans la cave, avec ses achats
function choisirAchatAVerifierV2(i, j) {
  var e = IMPORT_ACHATS_V2;
  var v = e && e.aVerifier[i];
  if (!v || e.enCours || !v.candidats[j]) return;
  creerVinAchatV2(e, v, v.candidats[j], 'Ajout').then(function() {
    return inscrireAchatsV2(e, 'Ajout');
  }).then(function() {
    return rechargerInventaireV2('Ajout');
  }).then(afficherImportAchatsV2).catch(function(err) {
    messageErreurV2('Importer des achats : ' + causeServeurV2(err));
  });
}

function afficherImportAchatsV2() {
  var e = IMPORT_ACHATS_V2;
  var compte = document.getElementById('importAchatsV2-compte');
  var liste = document.getElementById('importAchatsV2-liste');
  // « Importer » seulement s'il reste quelque chose à faire (28 nov. 2026, l'utilisateur, l'import fini : « Pourquoi c'est
  // indiqué importer ? ») : un premier import, une reprise après une panne, des achats pas inscrits ou un vin coché à ajouter
  var reste = e && (!e.lance || e.erreur || e.vins.some(function(v) { return v.cave ? !v.inscrit : v.coche && e.aVerifier.indexOf(v) === -1; }));
  document.getElementById('importAchatsV2-saisie').style.display = e ? 'none' : '';
  document.getElementById('importAchatsV2-importer').style.display = (reste && !e.enCours) ? '' : 'none';
  if (!e) { compte.textContent = ''; liste.innerHTML = ''; return; }
  if (e.enCours) {
    compte.textContent = '';
    liste.innerHTML = '<div class="spinner-en-ligne">' + verreSpinnerHtmlV2() +
      '<div class="spinner-texte">Import · <span id="importAchatsV2-position">' + e.position + '</span> / ' + e.total + '</div>' +
      '<div class="texte-secondaire sans-majuscules">Chaque vin est cherché à la SAQ : quelques secondes par vin.</div></div>';
    return;
  }
  var pluriel = function(n, mot) { return n + ' ' + mot + (n > 1 ? 's' : ''); };
  var lignes = [pluriel(e.visites, 'visite') + ' · ' + pluriel(e.vins.length, 'vin') + ' · ' + e.vins.filter(function(v) { return v.cave; }).length + ' que je connais'];
  if (e.lance) lignes.push(pluriel(e.ajoutes, 'vin') + ' ajouté' + (e.ajoutes > 1 ? 's' : '') + ' · ' + pluriel(e.achats, 'achat') + ' inscrit' + (e.achats > 1 ? 's' : ''));
  if (e.quantites) lignes.push(pluriel(e.quantites, 'quantité') + ' complétée' + (e.quantites > 1 ? 's' : ''));
  if (e.bus) lignes.push(pluriel(e.bus, 'bouteille') + ' « Import SAQ » ajoutée' + (e.bus > 1 ? 's' : '') + ' à l\'Historique');
  if (e.erreur) lignes.push('Import arrêté : ' + e.erreur + ' — touche Importer pour continuer');
  compte.innerHTML = lignes.join('<br>');

  var html = '';
  if (e.aVerifier.length) html += '<div class="titre-2">À vérifier</div>' + e.aVerifier.map(function(v, i) {
    return carteV2({ classes: couleurClasseV2(v.couleur), titre: v.nom, sous: v.raison }) + (v.candidats || []).map(function(p, j) {
      return carteV2({ classes: 'histo-mets ' + couleurClasseV2(p.couleur), onclick: 'choisirAchatAVerifierV2(' + i + ',' + j + ')',
        titre: p.nom, sous: [p.pays, p.format, p.codeSAQ].filter(Boolean).join(' · ') });
    }).join('');
  }).join('');
  var aAjouter = e.vins.filter(function(v) { return !v.cave && e.aVerifier.indexOf(v) === -1; });
  if (aAjouter.length) html += '<div class="titre-2">À ajouter</div>' + aAjouter.map(function(v) {
    var i = e.vins.indexOf(v);
    return carteV2({ classes: couleurClasseV2(v.couleur), onclick: 'basculerAchatV2(' + i + ')', titre: v.nom,
      sous: [v.pays, v.format, pluriel(v.achats.length, 'achat')].join(' · '), droite: cocheMenageV2('basculerAchatV2(' + i + ')', v.coche) });
  }).join('');
  liste.innerHTML = html || '<div class="texte-secondaire">Je connais déjà tous ces vins</div>';
}
