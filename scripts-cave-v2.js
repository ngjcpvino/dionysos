/* ============================================================
   © 2026 Dionysos — Tous droits réservés
   SCRIPTS-CAVE-V2.JS
   Cave à vin (cartes et filtres), À ranger, Sans cépage, Valeur de la cave
============================================================ */

// ==================== CAVE À VIN V2 ====================
// La Cave ouverte par une part du Profil : son ✕ y ramène (toucherPartProfilV2)
var CAVE_DEPUIS_PROFIL_V2 = false;

function ouvrirCaveV2() {
  CAVE_DEPUIS_PROFIL_V2 = false;
  montrerPageV2('caveV2Container');
  majToggleHautV2('caveV2-dispo', filtresCaveV2.dispo);
  remplirFiltresCaveV2();
  appliquerFiltresCaveV2();
}

function fermerCaveV2() {
  cacherPageV2('caveV2Container');
  reinitialiserFiltresV2('caveV2');
  if (CAVE_DEPUIS_PROFIL_V2) { CAVE_DEPUIS_PROFIL_V2 = false; revenirPageV2('profilV2Container'); }
}

// Une page-liste de vins (Cave, Sans cépage) : le compte (avant, puis « N vins », puis la ligne suite), les cartes,
// ou siVide. tap(g) : le JS du tap d'une carte.
function afficherCartesVinsV2(prefixe, groups, siVide, tap, suite, avant) {
  document.getElementById(prefixe + '-compte').innerHTML = (avant || '') + groups.length + ' vin' + (groups.length > 1 ? 's' : '') + (suite ? '<br>' + suite : '');
  document.getElementById(prefixe + '-cartes').innerHTML = groups.length ?
    groups.map(function(g) { return carteGroupeVinV2(g, tap(g)); }).join('') : '<div class="texte-secondaire">' + siVide + '</div>';
}

// ==================== SANS CÉPAGE V2 ====================
function ouvrirSansCepageV2() {
  montrerPageV2('sansCepageV2Container');
  afficherCartesSansCepageV2();
}

function fermerSansCepageV2() {
  document.getElementById('sansCepageV2Container').style.display = 'none';
}

// Vins sans cépage (hors spiritueux) — la liste « Sans cépage » et la pastille d'OUTILS
function vinsSansCepageV2() {
  return (ALL_DATA || []).filter(function(i) {
    return !(i.Cepage || '').toString().trim() && i.Couleur !== 'Spiritueux';
  });
}

function afficherCartesSansCepageV2() {
  afficherCartesVinsV2('sansCepageV2', grouperVinsV2(vinsSansCepageV2()), 'Aucun vin sans cépage', function(g) { return tapFicheV2(g.cb, 'sanscepage'); });
}

// Le compte de la Cave (21 nov. 2026, l'utilisateur) : « Liste de 240 vins », « 115 vins en cave », « 134 bouteilles en stock »
// — les trois suivent ce qui est affiché (filtres, « En cave »)
function afficherCartesCaveV2(groups) {
  var enCave = groups.filter(function(g) { return g.count > 0; }).length;
  var totalBtl = groups.reduce(function(t, g){ return t + (g.count || 0); }, 0);
  afficherCartesVinsV2('caveV2', groups, 'Aucun vin', function(g) { return tapFicheV2(g.cb, 'cave'); },
    enCave + ' vin' + (enCave > 1 ? 's' : '') + ' en cave<br>' + totalBtl + ' bouteille' + (totalBtl > 1 ? 's' : '') + ' en stock', 'Liste de ');
}

var filtresCaveV2 = filtresVidesV2('caveV2');

// Les vins de la Cave : tout le classeur, sauf les propositions sans bouteille (elles sont dans Propositions et la Liste d'achat)
function vinsCaveV2() {
  return (ALL_DATA || []).filter(vinEuV2);   // mes vins : ceux que j'ai eus (30 nov. 2026 ; les autres sont dans À découvrir)
}

// Le Meuble (18 déc. 2026, l'utilisateur : « voir ce qui est disponible au frais, donc cellier ») : en tête, sans « sauf » ; il
// passe bouteille par bouteille, la carte ne garde que celles du meuble et le compte suit (comme « Liste du meuble »)
function remplirFiltresCaveV2() {
  var listes = valeursEnCascadeV2(vinsCaveV2(), filtresCaveV2, [
    ['meuble', function(i) { return bouteilleEnCaveV2(i) ? [meubleV2(i)] : []; }, dansMeubleV2, comparerEmplacementsV2],
    critereChampV2('couleur', 'Couleur'),
    ['cepage', function(i) { var c = cepageDominant(i); return c ? [cepageCommunV2(decodeHTML(c))] : []; },
               function(i, choix) { return passeFiltreV2(choix, cepageDominant(i), memeCepageV2); }],
    critereChampV2('pays', 'Pays'), critereChampV2('appellation', 'Appellation'), CRITERE_ACCORDS_V2,
    critereChampV2('pastille', 'Pastille gout', contientTexteV2), critereChampV2('acidite', 'Acidité')
  ]);
  Object.keys(listes).forEach(function(cle) { remplirMenuFiltreV2('caveV2', cle, listes[cle]); });
}

// Le texte de la recherche de la Cave, prêt à comparer
function rechercheCaveV2() { return normaliserRechercheV2(document.getElementById('caveV2-f-nom').value.trim()); }

// Les vins que la Cave affiche, groupés : ses filtres, sa recherche et « En cave » — les cartes, et ce que « Partager la
// liste » envoie (28 nov. 2026)
function groupesCaveV2() {
  var f = filtresCaveV2;
  var nom = rechercheCaveV2();
  var champsExclusCave = { row: 1, bottle: 1, Statut: 1, Meuble: 1, Rangee: 1, Espace: 1, 'Date d\'ajout': 1, 'Date sortie': 1, Source: 1, 'Photo URL': 1 };
  var filtered = vinsCaveV2().filter(function(i) {
    return dansMeubleV2(i, f.meuble) &&
      passeFiltreV2(f.couleur, i.Couleur) &&
      passeFiltreV2(f.cepage, cepageDominant(i), memeCepageV2) &&
      passeFiltreV2(f.pays, i.Pays) &&
      passeFiltreV2(f.appellation, i.Appellation) &&
      passeFiltreV2(f.accords, i.Accords || '', contientChaineV2) &&
      passeFiltreV2(f.pastille, i['Pastille gout'], contientTexteV2) &&
      passeFiltreV2(f.acidite, i['Acidité'], contientTexteV2);
  });
  if (nom) {
    var exacts = filtered.filter(function(i) {
      return Object.keys(i).some(function(k) { return !champsExclusCave[k] && normaliserRechercheV2(i[k]).indexOf(nom) !== -1; });
    });
    filtered = exacts.length ? exacts : vinsParMotsV2(filtered, nom, function(i) { return i; }, null, true);   // mot par mot, puis une faute pardonnée
  }
  var groups = grouperVinsV2(filtered);
  return f.dispo ? groups.filter(function(g) { return g.count > 0; }) : groups;
}

function appliquerFiltresCaveV2() {
  var f = filtresCaveV2;
  afficherCartesCaveV2(groupesCaveV2());
  remplirFiltresCaveV2();
  var loupe = document.getElementById('caveV2-loupe');
  if (loupe) loupe.classList.toggle('actif', !!(f.meuble || f.couleur || f.cepage || f.pays || f.appellation || f.accords || f.pastille || f.acidite || rechercheCaveV2()));
}

// « Partager la liste », en bas du panneau de la Cave (28 nov. 2026, l'utilisateur : « Une liste exportable… partager ma
// cave de rouge, pinot » ; sur aperçu : « 2 ») : les vins affichés, dans le même ordre. En tête, ce que la liste montre
// (« Rouge · Pinot noir — 5 vins ») ; puis par vin ce que dit sa carte, sans bouteilles ni emplacement (ni l'étoile du
// favori), et ses codes SAQ et code-barres (le principal). Le partage de l'appareil (texto, courriel, Notes…) ; sans lui,
// la liste est copiée.
function texteCaveV2(groups) {
  var f = filtresCaveV2;
  var recherche = document.getElementById('caveV2-f-nom').value.trim();
  var tete = PANNEAUX_V2.cave.filtres.map(function(x) { return f[x[0]] ? libelleChoixV2(f[x[0]]) : ''; }).filter(Boolean);
  if (recherche) tete.push('« ' + recherche + ' »');
  var compte = groups.length + ' vin' + (groups.length > 1 ? 's' : '');
  var blocs = groups.map(function(g) {
    var w = g.wine;
    var codes = [w['Code SAQ'] ? 'SAQ ' + String(w['Code SAQ']).trim() : '', w['Code-barres'] ? 'Code-barres ' + String(w['Code-barres']).trim() : ''];
    return [decodeHTML(w.Nom || ''), decodeHTML([w.Pays, w.Region].filter(Boolean).join(' • ')), annoterCepagesV2(w.Cepage),
      decodeHTML(w.Appellation || ''), codes.filter(Boolean).join(' · ')].filter(Boolean).join('\n');
  });
  return [(tete.length ? tete.join(' · ') + ' — ' : '') + compte].concat(blocs).join('\n\n');
}

function partagerCaveV2() {
  var groups = groupesCaveV2();
  if (!groups.length) { afficherMessage('Aucun vin à partager'); return; }
  partagerTexteV2(texteCaveV2(groups));
}

// Une liste à partager (la Cave, la Valeur de la cave) : le partage de l'appareil (texto, courriel, Notes…) ; sans lui, copiée
function partagerTexteV2(texte) {
  var copier = function() {
    if (!navigator.clipboard) { messageErreurV2('Partager : cet appareil ne peut ni partager ni copier'); return; }
    navigator.clipboard.writeText(texte).then(function() { afficherMessage('Liste copiée'); })
      .catch(function(err) { messageErreurV2('Partager : ' + causeV2(err)); });
  };
  if (!navigator.share) { copier(); return; }
  navigator.share({ text: texte }).catch(function(err) {
    if (err && (err.name === 'AbortError' || err.name === 'InvalidStateError')) return;   // annulé, ou déjà ouvert (double toucher)
    copier();
  });
}

// ==================== VALEUR DE LA CAVE V2 ====================
// Pour l'assureur (5 déc. 2026 ; sur aperçu : « 2 », l'anneau). Chaque bouteille de la maison (À ranger, hors tri et
// spiritueux compris) au prix de son vin : le prix régulier de la SAQ, que le serveur remet à jour chaque nuit
// (CONFIG.assurance.prixDu). L'anneau : la valeur sur le dernier montant déclaré. Les déclarations sont un registre
// (CONFIG.assurance.declarations, la plus récente d'abord) : jamais effacées ; toucher une déclaration la corrige.

// Ce que le serveur envoie avec les réglages ; un serveur pas encore à jour : rien de déclaré, des prix sans date
function assuranceV2() {
  return (CONFIG && CONFIG.assurance) || { declarations: [], prixDu: '', absents: [] };
}
function codeSaqV2(i) { return (i['Code SAQ'] || '').toString().trim().replace(/^'/, ''); }
// Le prix d'une bouteille (celui de son vin) ; 0 = sans prix
function prixBouteilleV2(i) { var p = parseFloat(i.Prix); return p > 0 ? p : 0; }
function bouteillesTexteV2(n) { return n + ' bouteille' + (n > 1 ? 's' : ''); }

// La cave pour l'assureur : { bouteilles, total, meubles : [{ nom, bouteilles, total, vins : [[bouteilles d'un vin]] }],
// sansPrix et plusVendus : les vins à vérifier (grouperVinsV2) }. Le meuble d'une bouteille : son libellé d'emplacement
// sans la place (« Cellier », « À ranger », « À ranger – hors tri »), dans l'ordre des emplacements.
function valeurCaveV2() {
  var absents = assuranceV2().absents || [];
  var v = { bouteilles: 0, total: 0, meubles: [] }, parMeuble = {};
  var bouteilles = bouteillesEnCaveV2();
  bouteilles.forEach(function(i) {
    var nom = (i.Meuble && i.Rangee && i.Espace) ? String(i.Meuble) : emplacementV2(i.Meuble, i.Rangee, i.Espace);
    var m = parMeuble[nom] || (parMeuble[nom] = { nom: nom, bouteilles: 0, total: 0, parVin: {} });
    var prix = prixBouteilleV2(i), cle = cleVinV2(i);
    m.bouteilles++; m.total += prix; v.bouteilles++; v.total += prix;
    (m.parVin[cle] || (m.parVin[cle] = [])).push(i);
  });
  v.meubles = Object.keys(parMeuble).map(function(k) {
    var m = parMeuble[k];
    m.vins = Object.keys(m.parVin).map(function(c) { return m.parVin[c]; })
      .sort(function(a, b) { return decodeHTML(a[0].Nom || '').localeCompare(decodeHTML(b[0].Nom || '')); });
    delete m.parVin;
    return m;
  }).sort(function(a, b) { return comparerEmplacementsV2(a.nom, b.nom) || a.nom.localeCompare(b.nom); });
  v.total = Math.round(v.total * 100) / 100;
  v.sansPrix = grouperVinsV2(bouteilles.filter(function(i) { return !prixBouteilleV2(i); }));
  v.plusVendus = grouperVinsV2(bouteilles.filter(function(i) { return prixBouteilleV2(i) && absents.indexOf(codeSaqV2(i)) !== -1; }));
  return v;
}

// Le point doré d'OUTILS et de « Valeur de la cave » : la cave vaut plus que le dernier montant déclaré (rien de déclaré : non)
function valeurDepasseV2() {
  var d = assuranceV2().declarations[0];
  return !!d && valeurCaveV2().total > d.montant + 0.005;
}

function ouvrirValeurV2() {
  montrerPageV2('valeurV2Container');
  afficherValeurV2();
}
function fermerValeurV2() { cacherPageV2('valeurV2Container'); }

// L'anneau (un dessin du Profil) : le fond, l'or de la valeur sur le montant assuré (plein s'il est dépassé), la valeur au centre ;
// dessous, le montant assuré, ou « aucun montant déclaré » ; ce qui dépasse, en rouge
function anneauValeurV2(total, d) {
  var cx = 150, cy = 140, r = 110, tour = 2 * Math.PI * r, part = d ? Math.min(total / d.montant, 1) : 0;
  var cercle = function(classe, plus) { return '<circle class="' + classe + '" cx="' + cx + '" cy="' + cy + '" r="' + r + '"' + (plus || '') + '/>'; };
  var ligne = function(y, texte, classe) {
    return '<text x="' + cx + '" y="' + y + '" text-anchor="middle"' + (classe === 'grand' ? ' class="grand">' + texte : '><tspan' + (classe ? ' class="' + classe + '"' : '') + '>' + texte + '</tspan>') + '</text>';
  };
  return '<svg viewBox="0 0 300 280">' + cercle('anneau-fond') +
    (part > 0 ? cercle('anneau-or', ' stroke-dasharray="' + (tour * part).toFixed(1) + ' ' + tour.toFixed(1) + '" transform="rotate(-90 ' + cx + ' ' + cy + ')"') : '') +
    ligne(cy + 6, montantV2(total), 'grand') +
    ligne(cy + 32, d ? 'sur ' + montantV2(d.montant) + ' assurés' : 'aucun montant déclaré') +
    (d && total > d.montant + 0.005 ? ligne(cy + 56, 'dépasse de ' + montantV2(total - d.montant), 'surplus') : '') + '</svg>';
}

// Un bloc de la page (Par meuble, À vérifier, Déclarations) : son titre, ses cartes
function blocValeurV2(titre, cartes) { return '<div class="emp-bloc"><div class="titre-2">' + titre + '</div>' + cartes + '</div>'; }
function montantCarteV2(t) { return '<span class="fs-12 color-white">' + t + '</span>'; }

function afficherValeurV2() {
  var v = valeurCaveV2(), a = assuranceV2(), d = a.declarations[0];
  document.getElementById('valeurV2-compte').textContent = bouteillesTexteV2(v.bouteilles) + (a.prixDu ? ' · prix SAQ du ' + jourV2(a.prixDu) : '');
  document.getElementById('valeurV2-anneau').innerHTML = anneauValeurV2(v.total, d);
  var assure = document.getElementById('valeurV2-assure');
  assure.textContent = d ? 'Assurée le ' + jourV2(d.date, false, true) + (v.total <= d.montant + 0.005 ? ' · marge ' + montantV2(d.montant - v.total) : '') : '';
  assure.style.display = d ? '' : 'none';
  var blocs = '';
  if (v.meubles.length) blocs += blocValeurV2('Par meuble', v.meubles.map(function(m) {
    return carteV2({ titre: m.nom, sous: bouteillesTexteV2(m.bouteilles), droite: montantCarteV2(montantV2(m.total)), droiteClasses: 'carte-droite-empilee' });
  }).join(''));
  var aVerifier = function(g, raison, droite) {
    return carteV2({ classes: couleurClasseV2(g.wine.Couleur), onclick: tapFicheV2(g.cb, 'valeur'), titre: decodeHTML(g.wine.Nom || '—'),
      sous: raison + ' · ' + bouteillesTexteV2(g.count), droite: montantCarteV2(droite), droiteClasses: 'carte-droite-empilee' });
  };
  var cartes = v.sansPrix.map(function(g) { return aVerifier(g, 'Sans prix', '—'); })
    .concat(v.plusVendus.map(function(g) { return aVerifier(g, 'La SAQ ne le vend plus', montantV2(prixBouteilleV2(g.wine))); }));
  if (cartes.length) blocs += blocValeurV2('À vérifier', cartes.join('') +
    '<div class="texte-secondaire texte-gauche">Toucher un vin ouvre sa fiche, pour lui donner un prix avec le crayon.</div>');
  if (a.declarations.length) blocs += blocValeurV2('Déclarations', a.declarations.map(function(x, k) {
    return carteV2({ classes: 'entree-histo', onclick: 'ouvrirApresTap(function(){ouvrirDeclarerV2(' + k + ')})', titre: montantV2(x.montant), droite: jourV2(x.date, true) });
  }).join(''));
  document.getElementById('valeurV2-blocs').innerHTML = blocs;
}

// « Partager la liste » : datée ; la valeur, le jour des prix, le montant assuré ; puis par meuble, chaque vin (son prix, × ses
// bouteilles), ses codes, et chaque bouteille avec sa place et sa date d'entrée
function texteValeurV2() {
  var v = valeurCaveV2(), a = assuranceV2(), d = a.declarations[0], absents = a.absents || [];
  var tete = ['Valeur de la cave — ' + jourV2(dateIsoV2(), true),
    bouteillesTexteV2(v.bouteilles) + ' · ' + montantV2(v.total) + (a.prixDu ? ', aux prix réguliers de la SAQ du ' + jourV2(a.prixDu, true) : ''),
    d ? 'Montant assuré ' + montantV2(d.montant) + ', déclaré le ' + jourV2(d.date, true) : ''];
  var blocs = v.meubles.map(function(m) {
    return [m.nom.toUpperCase() + ' — ' + bouteillesTexteV2(m.bouteilles) + ' · ' + montantV2(m.total)].concat(m.vins.map(function(btls) {
      var w = btls[0], prix = prixBouteilleV2(w), n = btls.length, saq = codeSaqV2(w);
      var ligne = prix ? montantV2(prix) + (n > 1 ? ' × ' + n + ' = ' + montantV2(prix * n) : '') +
        (absents.indexOf(saq) !== -1 ? ' (la SAQ ne le vend plus, son dernier prix)' : '') : 'Sans prix';
      var codes = [saq ? 'SAQ ' + saq : '', w['Code-barres'] ? 'Code-barres ' + String(w['Code-barres']).trim() : ''].filter(Boolean).join(' · ');
      return [decodeHTML(w.Nom || '—'), ligne, codes].concat(btls.map(texteBouteilleRetraitV2)).filter(Boolean).join('\n');
    })).join('\n\n');
  });
  return [tete.filter(Boolean).join('\n')].concat(blocs).join('\n\n');
}
function partagerValeurV2() {
  if (!bouteillesEnCaveV2().length) { afficherMessage('Aucune bouteille à partager'); return; }
  partagerTexteV2(texteValeurV2());
}

// « Déclarer » (k absent) ou corriger la déclaration k : trois milliers ronds au-dessus de la valeur (il arrondit), « Autre
// montant » à taper ; la date, aujourd'hui ou passée. ✕ = rien d'inscrit. Sans réseau, rien ne part : l'écran attend.
var DECLARER_V2 = null;   // { ancienne : la déclaration corrigée (ou null), montants, choix : un montant ou 'autre', envoi }
function ouvrirDeclarerV2(k) {
  var d = k == null ? null : assuranceV2().declarations[k] || null;
  var total = valeurCaveV2().total, base = (Math.floor(total / 1000) + 1) * 1000;
  var montants = [base, base + 1000, base + 2000];
  if (d && montants.indexOf(d.montant) === -1) montants.unshift(d.montant);
  DECLARER_V2 = { ancienne: d, montants: montants, choix: d ? d.montant : base, envoi: false };
  document.getElementById('declarerV2-valeur').textContent = 'Valeur ' + montantV2(total);
  document.getElementById('declarerV2-action').textContent = d ? 'Corriger' : 'Déclarer';
  document.getElementById('declarerV2-rond').textContent = d ? 'Enregistrer' : 'Déclarer';
  document.getElementById('declarerV2-autre').value = '';
  var date = document.getElementById('declarerV2-date');
  date.value = d ? d.date : dateIsoV2();
  date.max = dateIsoV2();
  rendreMontantsDeclarerV2();
  montrerPageV2('declarerV2Overlay');
}
function fermerDeclarerV2() {
  cacherPageV2('declarerV2Overlay');
  DECLARER_V2 = null;
}
// Les montants, des lignes à cocher (celles du placement) ; « Autre montant » ouvre sa case
function rendreMontantsDeclarerV2() {
  var D = DECLARER_V2;
  document.getElementById('declarerV2-montants').innerHTML = D.montants.map(function(m, k) {
    return ligneChoixPlacementV2(montantV2(m), 'choisirMontantDeclarerV2(' + k + ')', D.choix === m);
  }).join('') + ligneChoixPlacementV2('Autre montant', 'choisirMontantDeclarerV2(-1)', D.choix === 'autre');
  document.getElementById('declarerV2-autre').style.display = D.choix === 'autre' ? '' : 'none';
}
function choisirMontantDeclarerV2(k) {
  if (!DECLARER_V2) return;
  DECLARER_V2.choix = k < 0 ? 'autre' : DECLARER_V2.montants[k];
  rendreMontantsDeclarerV2();
  if (k < 0) document.getElementById('declarerV2-autre').focus();
}
function confirmerDeclarerV2() {
  var D = DECLARER_V2;
  if (!D || D.envoi) return;   // un 2e toucher
  var montant = D.choix;
  if (montant === 'autre') {
    montant = lireMontantV2(document.getElementById('declarerV2-autre').value);
    if (montant === '') { afficherMessage('Écris le montant'); return; }
    if (montant === null || !(montant > 0)) { afficherMessage('Montant pas clair — écris-le comme 7 500'); return; }
  }
  var date = document.getElementById('declarerV2-date').value || dateIsoV2();
  if (date > dateIsoV2()) { afficherMessage('Cette date est dans le futur'); return; }
  var d = D.ancienne;
  if (d && Math.abs(d.montant - montant) < 0.005 && d.date === date) { fermerDeclarerV2(); return; }   // rien de changé
  if (horsLigneV2()) { afficherMessage('Sans réseau, rien ne s\'enregistre. Réessaie quand il revient.'); return; }
  D.envoi = true;
  var quoi = d ? 'Correction' : 'Déclaration';
  appelBackend(d ? 'corrigerDeclaration' : 'ajouterDeclaration',
    d ? { row: d.row, montant: montant, date: date, ancienMontant: d.montant, ancienneDate: d.date } : { montant: montant, date: date },
    { spinner: 'Sauvegarde' }).then(function(res) {
    verifierReponseV2(res);
    if (res && res.assurance && CONFIG) CONFIG.assurance = res.assurance;   // les déclarations à jour, sans autre appel
    if (!res || !res.success) {   // la déclaration a changé entre-temps (l'autre téléphone) : la page montre ce qui est
      fermerDeclarerV2();
      afficherValeurV2();
      messageErreurV2(quoi + ' : ' + ((res && res.message) || 'refusée'));
      return;
    }
    fermerDeclarerV2();
    afficherValeurV2();
    afficherMessage(d ? 'Corrigé' : 'Déclaration inscrite');
  }).catch(function(err) {
    D.envoi = false;
    messageErreurV2(quoi + ' : ' + causeServeurV2(err));
  });
}
