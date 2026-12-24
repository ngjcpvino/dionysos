/* ============================================================
   © 2026 Dionysos — Tous droits réservés
   SCRIPTS-HISTORIQUE-V2.JS
   Historique (Dégustations, Achats) et ajout d'un bu antérieur
============================================================ */

// ==================== HISTORIQUE V2 ====================
// Filtres : ce qui est propre à la page (Bu ou donné en premier, 21 nov. 2026 ; Appréciation), puis le vin, puis le goût — comme la
// Cave. Le Vin, écrit en tête du panneau, vient en dernier dans la cascade : les autres choix réduisent les vins proposés.
var libellesFiltreHistoV2 = { sortie: 'Bu ou donné', note: 'Appréciation', couleur: 'Couleur', cepage: 'Cépage', pays: 'Pays', appellation: 'Appellation', accord: 'Accord', pastille: 'Pastille de goût', acidite: 'Acidité', vin: 'Vin' };
var filtresHistoV2 = filtresVidesV2('histoV2');
var histoEditV2 = { row: 0, note: 0 };

function ouvrirHistoV2() {
  ouvrirPageFiltreeV2('histoV2', (ALL_HISTORIQUE && ALL_HISTORIQUE.length) ? null : function() {
    return appelBackend('getHistorique', {}, { spinner: ' ' }).then(function(data) { ALL_HISTORIQUE = data || []; });
  }, 'Dégustations');
}

function fermerHistoV2() {
  cacherPageV2('histoV2Container');
}

// Le vin d'une entrée de l'historique ou d'un achat (fiche en mémoire, par l'un de ses codes-barres puis son code SAQ, zéros de
// tête ignorés comme memeCodeV2) — {} s'il n'y est plus
function indexVinsHistoV2() {
  var parCb = {}, parSaq = {};
  var cle = function(code) { return (code || '').toString().replace(/\D/g, '').replace(/^0+/, ''); };
  (ALL_DATA || []).forEach(function(d) {
    codesBarresDuVinV2(d).concat([d['Code-barres']]).map(cle).forEach(function(cb) { if (cb && !parCb[cb]) parCb[cb] = d; });
    var saq = cle(d['Code SAQ']);
    if (saq && !parSaq[saq]) parSaq[saq] = d;
  });
  return function(h) { return parCb[cle(h.codebarre)] || parSaq[cle(h.codeSAQ)] || {}; };
}

// Les valeurs d'une entrée pour un filtre (une liste : un vin peut avoir plusieurs accords) ; appréciation « 0 » = aucune ;
// un don n'a pas d'appréciation (aucune valeur : il ne passe pas « Sans appréciation ») ; « Bu ou donné » (21 nov. 2026)
function valeursFiltreHistoV2(cle, h, w) {
  switch (cle) {
    case 'vin': return [h.nom || ''];
    case 'note': return estDonV2(h) ? [] : [String(parseInt(h.bonAccord, 10) || 0)];
    case 'sortie': return [estDonV2(h) ? 'Donné' : 'Bu'];
    case 'couleur': return [w.Couleur || h.couleur || ''];
    case 'cepage': return [cepageDominant(w) ? cepageCommunV2(decodeHTML(cepageDominant(w))) : ''];
    case 'pays': return [w.Pays || ''];
    case 'appellation': return [w.Appellation || ''];
    case 'accord': return (w.Accords || '').split(',').map(function(a) { return a.trim(); });
    case 'pastille': return [w['Pastille gout'] || ''];
    case 'acidite': return [w['Acidité'] || ''];
  }
  return [];
}
// Cépage = cépage principal, comme la Cave
function passeFiltreHistoV2(cle, h, w, choix) {
  if (cle === 'cepage') return passeFiltreV2(choix, cepageDominant(w), memeCepageV2);
  if (cle === 'pastille') return passeFiltreV2(choix, w['Pastille gout'], contientTexteV2);
  return passeFiltreV2(choix, valeursFiltreHistoV2(cle, h, w), listeContientV2);
}
function libelleNoteHistoV2(n) { n = parseInt(n, 10) || 0; return n ? n + ' verre' + (n > 1 ? 's' : '') : 'Sans appréciation'; }
function filtresHistoActifsV2() {
  var f = filtresHistoV2;
  return !!(f.mets || f.cave || Object.keys(libellesFiltreHistoV2).some(function(k) { return f[k]; }));
}

// En cascade, comme la Cave : un menu ne propose que ce qui reste après les choix faits au-dessus de lui ;
// les valeurs viennent des vins de l'historique (Dégustations) ou des achats (Achats)
function remplirMenusHistoV2(prefixe, entrees, f, cles) {
  var vinDe = indexVinsHistoV2();
  var listes = valeursEnCascadeV2(entrees, f, cles.map(function(cle) {
    return [cle, function(h) { return valeursFiltreHistoV2(cle, h, vinDe(h)); }, function(h, choix) { return passeFiltreHistoV2(cle, h, vinDe(h), choix); },
            cle === 'note' ? function(a, b) { return b - a; } : null];
  }));
  var fiches = {};
  entrees.forEach(function(h) { if (!fiches[h.nom]) fiches[h.nom] = vinDe(h); });
  cles.forEach(function(cle) {
    if (cle === 'vin') poserVinsFiltreV2(prefixe, listes.vin.map(function(v) { return { valeur: v, w: fiches[v] || {} }; }));
    else remplirMenuFiltreV2(prefixe, cle, listes[cle], cle === 'note' ? libelleNoteHistoV2 : null);
  });
}
function remplirFiltresHistoV2() {
  var f = filtresHistoV2;
  remplirMenusHistoV2('histoV2', ALL_HISTORIQUE || [], f, Object.keys(libellesFiltreHistoV2));

  var champMets = document.getElementById('histoV2-f-mets');
  if (champMets) champMets.value = f.mets;

  var loupe = document.getElementById('histoV2-loupe');
  if (loupe) loupe.classList.toggle('actif', filtresHistoActifsV2());
  majToggleHautV2('histoV2-cave', f.cave);
}

function filtrerMetsHistoV2() {
  var champ = document.getElementById('histoV2-f-mets');
  filtresHistoV2.mets = champ ? champ.value.trim() : '';
  var loupe = document.getElementById('histoV2-loupe');
  if (loupe) loupe.classList.toggle('actif', filtresHistoActifsV2());
  afficherHistoV2();
}

// « 1 bouteille bue », « 97 bouteilles bues » : chaque mot s'accorde
function plurielV2(n, texte) { return n + ' ' + texte.replace(/(\S+)/g, '$1' + (n > 1 ? 's' : '')); }

function afficherHistoV2() {
  var f = filtresHistoV2;
  var vinDe = indexVinsHistoV2();
  var cles = Object.keys(libellesFiltreHistoV2);

  var base = (ALL_HISTORIQUE || []).filter(function(h){
    if (f.mets && normaliserRechercheV2(h.plat || '').indexOf(normaliserRechercheV2(f.mets)) === -1) return false;
    var w = vinDe(h);
    if (!cles.every(function(k) { return passeFiltreHistoV2(k, h, w, f[k]); })) return false;
    if (f.cave && !vinEnCaveV2(h.codebarre)) return false;
    return true;
  });

  var groupes = groupesHistoV2(base);

  // le compte (21 nov. 2026, l'utilisateur) : « 81 vins », « 97 bouteilles bues », « 1 bouteille donnée » — ce qui est affiché ;
  // une ligne à zéro n'est pas montrée
  var div = document.getElementById('histoV2-cartes');
  var dons = base.filter(estDonV2).length, bues = base.length - dons;
  document.getElementById('histoV2-compte').innerHTML = [plurielV2(groupes.length, 'vin'), bues ? plurielV2(bues, 'bouteille bue') : '',
    dons ? plurielV2(dons, 'bouteille donnée') : ''].filter(Boolean).join('<br>');
  if (groupes.length === 0) { div.innerHTML = '<div class="texte-secondaire">Aucune entrée</div>'; return; }
  div.innerHTML = groupes.map(function(g) { return groupeHistoV2(g, 'histo'); }).join('');
}

// ==================== ACHATS (24 déc. 2026) ====================
// L'historique d'achat, visite par visite (l'utilisateur : « Visite » ; sur aperçu : « 1 ») : une ligne par jour d'achat, la plus
// récente en haut et ouverte, les autres repliées ; un filtre actif garde et ouvre les visites qui ont un vin qui répond.
var filtresHistoAchatsV2 = filtresVidesV2('histoAchatsV2');
var VISITES_ACHATS_V2 = {};   // les visites touchées : ouverte (vrai) ou repliée (faux), gardées au retour de la fiche

function ouvrirHistoAchatsV2() {
  ouvrirPageFiltreeV2('histoAchatsV2', ALL_ACHATS ? null : function() { return achatsV2(' '); }, 'Achats');
}

function fermerHistoAchatsV2() { cacherPageV2('histoAchatsV2Container'); }

// Un choix de filtre (ou l'ouverture de la page) : les menus, l'entonnoir, et les visites reprennent leur état de départ
function rafraichirHistoAchatsV2() {
  VISITES_ACHATS_V2 = {};
  afficherHistoAchatsV2();
}

function basculerVisiteAchatsV2(jour) {
  var id = 'histoAchatsV2-' + jour;
  basculerSousMenuV2(id);
  VISITES_ACHATS_V2[jour] = document.getElementById(id).style.display === 'block';
}

function afficherHistoAchatsV2() {
  var f = filtresHistoAchatsV2, cles = Object.keys(f), vinDe = indexVinsHistoV2();
  // le nom de la fiche : un vin acheté deux fois sous deux écritures reste un seul choix au menu Vin
  var achats = (ALL_ACHATS || []).map(function(a) { return Object.assign({}, a, { nom: decodeHTML(vinDe(a).Nom || a.nom || '—') }); });
  remplirMenusHistoV2('histoAchatsV2', achats, f, cles.filter(function(k) { return k !== 'vin'; }).concat('vin'));
  var filtre = cles.some(function(k) { return f[k]; });
  document.getElementById('histoAchatsV2-loupe').classList.toggle('actif', filtre);

  var visites = {}, vins = {};
  achats = achats.filter(function(a) { return cles.every(function(k) { return passeFiltreHistoV2(k, a, vinDe(a), f[k]); }); });
  achats.forEach(function(a) {
    var jour = dateHistoIsoV2(a.date), w = vinDe(a);
    (visites[jour] = visites[jour] || []).push(a);
    vins[cleVinV2(w.Nom ? w : { 'Code SAQ': a.codeSAQ, 'Code-barres': a.codebarre })] = true;
  });
  var jours = Object.keys(visites).sort().reverse();
  document.getElementById('histoAchatsV2-compte').innerHTML = !jours.length ? '' :
    [plurielV2(jours.length, 'visite'), plurielV2(Object.keys(vins).length, 'vin'),
     plurielV2(bouteillesAcheteesV2(achats), 'bouteille achetée')].join('<br>');
  document.getElementById('histoAchatsV2-cartes').innerHTML = !jours.length ? '<div class="texte-secondaire">Aucun achat</div>' :
    jours.map(function(jour, i) {
      var ouverte = VISITES_ACHATS_V2[jour] !== undefined ? VISITES_ACHATS_V2[jour] : filtre || i === 0;
      return visiteAchatsV2(jour, visites[jour], vinDe, ouverte);
    }).join('');
}

// Une visite : sa date et son nombre de vins ; dépliée, la succursale (l'import de saq.com, et la Facture depuis le 24 déc. 2026) et ses vins ;
// « 2 btl » seulement quand il y en a plus d'une
function visiteAchatsV2(jour, achats, vinDe, ouverte) {
  var succursales = valeursUniquesV2(achats, 'succursale').map(decodeHTML);
  return '<div class="item-liste choix-placement" onclick="basculerVisiteAchatsV2(\'' + jour + '\')"><span>' + jourV2(jour, true) + '</span>' +
    '<span class="emp-compte">' + plurielV2(achats.length, 'vin') + '</span></div>' +
    '<div id="histoAchatsV2-' + jour + '" style="display:' + (ouverte ? 'block' : 'none') + ';">' +
    (succursales.length ? '<div class="texte-secondaire texte-gauche">' + succursales.join(' · ') + '</div>' : '') +
    achats.map(function(a) {
      var w = vinDe(a), n = bouteillesAchatV2(a);
      return carteV2({ classes: couleurClasseV2(w.Couleur), onclick: tapFicheV2((w['Code-barres'] || '').toString().trim(), 'histoachats'),
        photo: w['Photo URL'], placePhoto: true, titre: a.nom, sous: sousVinV2(w), droite: n > 1 ? n + ' btl' : null });
    }).join('') + '</div>';
}

// Des entrées de l'Historique, regroupées par vin (Code SAQ sinon code-barres — même clé que partout ; sa fiche en mémoire
// par son code-barres) : le vin bu le plus récemment en haut (31 oct. 2026, l'utilisateur). La page Historique et la Recherche.
function groupesHistoV2(entrees) {
  var fiches = {};
  (ALL_DATA || []).forEach(function(d) {
    var cb = (d['Code-barres'] || '').toString().trim();
    if (cb) fiches[cb] = d;
  });
  var parVin = {};
  entrees.forEach(function(h) {
    var cb = (h.codebarre || '').toString().trim();
    var cle = cleVinV2({ 'Code SAQ': h.codeSAQ, 'Code-barres': h.codebarre });
    if (!parVin[cle]) parVin[cle] = { cb: cb, nom: h.nom, couleur: h.couleur, wine: fiches[cb] || {}, mets: [] };
    parVin[cle].mets.push(h);
  });
  var groupes = Object.values(parVin);
  groupes.forEach(function(g) { g.dernier = dateHistoIsoV2(derniereDateHistoV2(g.mets.map(function(m) { return m.date; }))); });
  return groupes.sort(function(a, b) { return b.dernier < a.dernier ? -1 : b.dernier > a.dernier ? 1 : 0; });
}
// Un vin de l'Historique et ses plats, du plus récent au plus ancien (provenance : 'histo' ou 'recherche', où ramènent
// sa fiche et la correction d'un plat)
function groupeHistoV2(g, provenance) {
  var nom = decodeHTML(g.nom || '—');
  var carteVin = carteV2({ classes: 'histo-vin ' + couleurClasseV2(g.couleur), onclick: tapFicheV2(g.cb, provenance), photo: g.wine['Photo URL'] || '',
    titre: nom, sous: sousVinV2(g.wine) });
  return '<div class="histo-groupe">' + carteVin + g.mets.slice().sort(platPlusRecentV2).map(function(m) { return carteMetHistoV2(m, nom, provenance); }).join('') + '</div>';
}

// Date du jour « aaaa-mm-jj » (heure locale) — la valeur d'un champ date
function dateIsoV2(d) {
  d = d || new Date();
  return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
}
// « jj-mm-aaaa » de l'Historique → « aaaa-mm-jj »
function dateHistoIsoV2(jma) {
  var m = (jma || '').match(/^(\d{2})-(\d{2})-(\d{4})$/);
  return m ? m[3] + '-' + m[2] + '-' + m[1] : '';
}
// Deux entrées de l'Historique, la plus récente d'abord (même jour : l'ordre reçu, la dernière inscrite en tête)
function platPlusRecentV2(a, b) {
  var da = dateHistoIsoV2(a.date), db = dateHistoIsoV2(b.date);
  return db < da ? -1 : db > da ? 1 : 0;
}
// La plus récente de dates « jj-mm-aaaa » ('' si aucune)
function derniereDateHistoV2(dates) {
  return dates.slice().sort(function(a, b) { return dateHistoIsoV2(b) < dateHistoIsoV2(a) ? -1 : 1; })[0] || '';
}

function ouvrirHistoEditV2(row, plat, note, nom, provenance, codeSAQ, codebarre) {
  var entree = (ALL_HISTORIQUE || []).filter(function(h) { return h.row === row; })[0];
  histoEditV2 = { row: row, note: note || 0, provenance: provenance || 'histo', date: dateHistoIsoV2(entree && entree.date) };
  var champDate = document.getElementById('histoEditV2-date');
  champDate.value = histoEditV2.date;
  champDate.max = dateIsoV2();
  document.getElementById('histoEditV2-vin').textContent = nom || '';
  var w = null;
  if ((provenance || 'histo') === 'fiche') {
    w = CURRENT_WINE_DATA;
  } else {
    var saq = (codeSAQ || '').toString().trim();
    var cb = (codebarre || '').toString().trim();
    w = (ALL_DATA || []).find(function(i) {
      if (saq) return (i['Code SAQ'] || '').toString().trim() === saq;
      if (cb) return memeCodeV2(i['Code-barres'], cb);
      return false;
    }) || null;
  }  
  var origineEl = document.getElementById('histoEditV2-origine');
  if (origineEl) origineEl.textContent = w ? [w.Pays, w.Region, w.Appellation].filter(Boolean).map(decodeHTML).join(' • ') : '';
  document.getElementById('histoEditV2-plat').value = plat || '';
  dessinerVerresV2('histoEditV2-verres', note, 'choisirNoteHistoEditV2');
  document.getElementById('histoEditV2Overlay').style.display = 'flex';
}

function choisirNoteHistoEditV2(note) {
  histoEditV2.note = note;
  allumerVerresV2('histoEditV2-verres', note);
}

function sauverHistoEditV2() {
  var plat = document.getElementById('histoEditV2-plat').value.trim();
  var date = document.getElementById('histoEditV2-date').value;
  if (date && date > dateIsoV2()) { afficherMessage('Cette date est dans le futur'); return; }
  var nouvelleDate = date && date !== histoEditV2.date ? date : '';
  appelBackend('corrigerHistorique', { row: histoEditV2.row, plat: plat, note: histoEditV2.note || '', date: nouvelleDate }, { spinner: 'Sauvegarde' }).then(function(res){
    if (!res || !res.success) { messageErreurV2('Correction : ' + ((res && (res.message || res.error)) || 'refusée')); return; }
    // un serveur pas encore redéployé ignore la date sans le dire
    var dateIgnoree = nouvelleDate && !res.avecDate;
    return rechargerHistoriqueV2('histoEditV2Overlay', histoEditV2.provenance, 'Sauvegarde', dateIgnoree ? 'Corrigé, sauf la date : Code.gs à recoller' : 'Corrigé');
  }).catch(function(err) { retourAccueilV2('Correction : ' + causeV2(err)); });
}

// Supprimer une entrée : la même confirmation que partout (4 déc. 2026, l'utilisateur, sur le rond « Annuler » qui partait
// sans rien demander et se lisait « fermer sans enregistrer » : « Corrige ! »). Au serveur, rien ne s'efface (27 nov. 2026 :
// une autre écriture l'annule) : une ligne « Annulation » s'ajoute, l'app ne montre plus l'entrée. La bouteille ne revient pas.
function supprimerHistoEditV2() {
  RETRAIT_V2 = { confirmer: confirmerSuppressionHistoV2 };
  montrerConfirmationV2(document.getElementById('histoEditV2-vin').textContent, document.getElementById('histoEditV2-origine').textContent,
    'Supprimer', 'Supprimer cette entrée ? Elle quitte l\'historique. La bouteille ne revient pas en cave.');
}

function confirmerSuppressionHistoV2(r) {
  confirmerSuppressionV2(r, 'annulerHistorique', { row: histoEditV2.row }, function() {
    return rechargerHistoriqueV2('histoEditV2Overlay', histoEditV2.provenance, 'Suppression', 'Entrée supprimée');
  });
}

// Après une écriture dans l'historique : relu, l'éditeur (overlay) fermé, puis la fiche (provenance 'fiche'),
// la Recherche ('recherche') ou l'Historique redessinés, et le message
function rechargerHistoriqueV2(overlay, provenance, spinner, message) {
  return appelBackend('getHistorique', {}, { spinner: spinner }).then(function(data) {
    ALL_HISTORIQUE = data || [];
    document.getElementById(overlay).style.display = 'none';
    if (provenance === 'fiche') {
      chargerPlatsV2(CURRENT_WINE_CODEBARRE);
    } else if (provenance === 'recherche') {
      lancerRechercheV2();
    } else {
      remplirFiltresHistoV2();
      afficherHistoV2();
    }
    afficherMessage(message);
  });
}

function fermerHistoEditV2() {
  document.getElementById('histoEditV2Overlay').style.display = 'none';
}

// ===== Ajout manuel d'un accord au carnet (Historique) =====
var histoAjoutV2 = { codebarre: '', codeSAQ: '', nom: '', note: 0, provenance: 'histo' };

function ouvrirHistoAjoutDepuisFicheV2() {
  var cb = CURRENT_WINE_CODEBARRE;
  var w = (ALL_DATA || []).filter(function(d) { return memeCodeV2(d['Code-barres'], cb); })[0];
  if (!w) { afficherMessage('Vin introuvable'); return; }
  document.getElementById('histoAjoutV2-plat').value = '';
  choisirVinHistoAjoutV2(cb, (w['Code SAQ'] || '').toString().trim(), decodeHTML(w.Nom || ''));
  histoAjoutV2.provenance = 'fiche';
  document.getElementById('histoAjoutV2Overlay').style.display = 'flex';
}

function ouvrirHistoAjoutV2() {
  fermerFiltresV2('histoV2');
  histoAjoutV2 = { codebarre: '', codeSAQ: '', nom: '', note: 0, provenance: 'histo' };
  document.getElementById('histoAjoutV2-vin').textContent = 'Ajouter à l\'historique';
  document.getElementById('histoAjoutV2-action').textContent = 'Choisir un vin';
  document.getElementById('histoAjoutV2-recherche').value = '';
  document.getElementById('histoAjoutV2-recherche').style.display = 'block';
  document.getElementById('histoAjoutV2-resultats').innerHTML = '';
  document.getElementById('histoAjoutV2-resultats').classList.remove('ouvert');
  document.getElementById('histoAjoutV2-form').style.display = 'none';
  document.getElementById('histoAjoutV2-plat').value = '';
  document.getElementById('histoAjoutV2Overlay').style.display = 'flex';
}

function fermerHistoAjoutV2() {
  document.getElementById('histoAjoutV2Overlay').style.display = 'none';
}

function rechercherVinHistoAjoutV2() {
  var q = document.getElementById('histoAjoutV2-recherche').value.toLowerCase().trim();
  var menu = document.getElementById('histoAjoutV2-resultats');
  if (q.length < 2) { menu.innerHTML = ''; menu.classList.remove('ouvert'); return; }
  var vus = {};
  var vins = [];
  (ALL_DATA || []).forEach(function(d){
    var nom = decodeHTML(d.Nom || '');
    var cb = (d['Code-barres'] || '').toString().trim().replace(/\s+/g, '');
    if (!nom || !cb) return;
    var cle = cleVinV2(d);
    if (vus[cle]) return;
    if (nom.toLowerCase().indexOf(q) === -1) return;
    vus[cle] = true;
    vins.push({ nom: nom, cb: cb, saq: (d['Code SAQ'] || '').toString().trim() });
  });
  vins.sort(function(a, b){ return a.nom.localeCompare(b.nom); });
  menu.innerHTML = vins.slice(0, 20).map(function(v){
    return '<div class="item-liste" onclick="choisirVinHistoAjoutV2(\'' + v.cb + '\', \'' + v.saq + '\', \'' + v.nom.replace(/'/g, "\\'") + '\')">' + v.nom + '</div>';
  }).join('');
  menu.classList.add('ouvert');
}

function choisirVinHistoAjoutV2(cb, saq, nom) {
  histoAjoutV2.codebarre = cb;
  histoAjoutV2.codeSAQ = saq;
  histoAjoutV2.nom = nom;
  histoAjoutV2.note = 0;
  document.getElementById('histoAjoutV2-vin').textContent = nom;
  document.getElementById('histoAjoutV2-action').textContent = 'Ajouter un plat';
  document.getElementById('histoAjoutV2-recherche').style.display = 'none';
  document.getElementById('histoAjoutV2-resultats').innerHTML = '';
  document.getElementById('histoAjoutV2-resultats').classList.remove('ouvert');
  var champDate = document.getElementById('histoAjoutV2-date');
  champDate.value = dateIsoV2();
  champDate.max = dateIsoV2();

  dessinerVerresV2('histoAjoutV2-verres', 0, 'choisirNoteHistoAjoutV2');
  var accordsActuels = [];
  var vin = (ALL_DATA || []).filter(function(d){ return (d['Code-barres'] || '').toString().trim().replace(/\s+/g, '') === cb; })[0];
  if (vin && vin.Accords) accordsActuels = vin.Accords.split(',').map(function(a){ return a.trim(); }).filter(Boolean);
  remplirMenuAccordsV2('histoAjoutV2-accord', accordsActuels);
  majAccordsDisplayHistoAjoutV2();
  document.getElementById('histoAjoutV2-form').style.display = 'block';
}

function choisirNoteHistoAjoutV2(note) {
  histoAjoutV2.note = note;
  allumerVerresV2('histoAjoutV2-verres', note);
}

function toggleAccordHistoAjoutV2(el) {
  el.classList.toggle('actif');
  majAccordsDisplayHistoAjoutV2();
}

function majAccordsDisplayHistoAjoutV2() {
  var sel = accordsChoisisV2('histoAjoutV2-accord');
  var disp = document.getElementById('histoAjoutV2-accords-display');
  if (disp) disp.textContent = sel.length ? sel.join(', ') : 'Accords';
}

function confirmerHistoAjoutV2() {
  if (!histoAjoutV2.codebarre) { afficherMessage('Choisis un vin'); return; }
  // plat et appréciation facultatifs : un vin bu il y a longtemps n'a souvent que sa date
  var plat = document.getElementById('histoAjoutV2-plat').value.trim();
  var date = document.getElementById('histoAjoutV2-date').value || dateIsoV2();
  if (date > dateIsoV2()) { afficherMessage('Cette date est dans le futur'); return; }
  var dateIgnoree = false;
  var accords = accordsChoisisV2('histoAjoutV2-accord');
  appelBackend('ajouterHistoriqueManuel', { codebarre: histoAjoutV2.codebarre, plat: plat, note: histoAjoutV2.note || '', date: date }, { spinner: 'Enregistrement' }).then(function(res){
    // un serveur pas encore redéployé écrit la date du jour sans le dire
    dateIgnoree = date !== dateIsoV2() && !(res && res.avecDate);
    if (accords.length) {
      return appelBackend('updateWineField', { codebarre: histoAjoutV2.codebarre, field: 'Accords', value: accords.join(', ') }, { spinner: 'Enregistrement' });
    }
  }).then(function(){
    return rechargerInventaireV2('Enregistrement');
  }).then(function(){
    return rechargerHistoriqueV2('histoAjoutV2Overlay', histoAjoutV2.provenance, 'Enregistrement', dateIgnoree ? 'Ajouté à la date du jour : Code.gs à recoller' : 'Ajouté au carnet');
  }).catch(function(err) { retourAccueilV2('Ajout à l\'historique : ' + causeV2(err)); });
}

// ===================== PROFIL =====================
// Les vraies bouteilles (21 nov. 2026, l'utilisateur : « il faut partir de ces données pour toutes les tartes ») : chaque
// ligne de l'Historique — bue, donnée, ou « Import » (une bouteille achetée que Dionysos n'a jamais vue, bue avant l'app ou
// partie sans elle : inscrite par le serveur à l'import des achats, rattraperBusImport_, quantités comprises) — et chaque
// bouteille en cave : une bouteille, une part. L'onglet Achats n'y compte pas directement (mêlé aux vraies, il faussait tout). Se lit d'un
// coup : pas de phrase, pas de liste.
// Une part a au moins 2 % de sa tarte (27 nov. 2026, l'utilisateur : « 2 % de la tarte c'est le minimum ») : plus petite, elle
// va dans « Autres ». Le nombre de parts suit la cave (avant : 7 pays, un nombre fixe — « Il doit bien avoir une façon de
// présenter sans fixer le nombre de pays ! »). Les tartes qui ont leur propre nombre (t.max : pastilles, cépages) le gardent.
var PART_MIN_TARTE_V2 = 0.02;

// Les quatre tartes : la valeur du vin qu'elles comptent, et le filtre de la Cave qu'ouvre une part (30 oct. 2026)
var TARTES_PROFIL_V2 = {
  pays: { id: 'profilV2-pays', valeur: function(w) { return w.Pays; }, inconnu: 'Pays inconnu', quoi: 'pays', filtre: 'pays' },
  // le rouge et le blanc seulement, le rouge centré à 9 h, le blanc à 3 h (5 nov. 2026, l'utilisateur : « notre œil voit
  // que rouge est à gauche pour le reste ») ; cote : la moitié où se centre une part
  couleurs: { id: 'profilV2-couleurs', valeur: function(w, h) {
      var c = w.Couleur || h.couleur, k = couleurConnueV2(c) ? couleurClasseV2(c) : '';
      return k === 'vin-rouge' ? 'Rouge' : k === 'vin-blanc' ? 'Blanc' : '';
    }, inconnu: '', quoi: 'couleurs', classe: function(nom) { return classeCouleurTarteV2(nom); }, filtre: 'couleur',
    cote: function(nom) { return nom === 'Rouge' ? 'gauche' : 'droite'; } },
  // coupée en deux (3 nov. 2026, l'utilisateur) : les rouges à gauche, les blancs à droite, chaque moitié sur 100 % ;
  // toutes les pastilles montrées (pas d'« Autres ») ; pas de « Rouge » / « Blanc » sous les noms (5 nov. : le côté le dit)
  pastilles: { id: 'profilV2-pastilles', valeur: function(w) { return w['Pastille gout']; }, inconnu: '', quoi: 'pastilles',
    classe: function(nom) { return classePastilleV2(nom); }, filtre: 'pastille', moities: ['Rouge', 'Blanc'], max: 20 },
  // la 4e (5 nov. 2026, l'utilisateur) : le cépage principal (nom commun : Garnacha compte avec Grenache), coupée en deux
  // comme les pastilles ; 12 cépages par moitié puis « Autres » (5 nov. : 7 laissaient « Autres » à 34 %) ; un cépage
  // non nommé (« Autres cépages ») ne compte pas ; trait : la fine ligne de haut en bas qui sépare les rouges des blancs
  // (21 nov. 2026, l'utilisateur : toutes les parts sont d'or, rien ne marquait la frontière ; pas sur les Pastilles)
  cepages: { id: 'profilV2-cepages', valeur: function(w) {
      var c = decodeHTML(cepageDominant(w)).trim();
      return c && !/^autre/.test(cleCepageV2(c)) ? cepageCommunV2(c) : '';
    }, cle: cleCepageV2, inconnu: '', quoi: 'cépages', filtre: 'cepage', moities: ['Rouge', 'Blanc'], max: 12, trait: true }
};
var ZOOM_PROFIL_V2 = {};    // tarte → les valeurs d'un « Autres » ouvert (absente : toutes)
var PARTS_PROFIL_V2 = {};   // tarte → ses parts dessinées (ce que touche le doigt)

function ouvrirProfilV2() {
  ZOOM_PROFIL_V2 = {};
  montrerPageV2('profilV2Container');
  (ALL_HISTORIQUE.length ? Promise.resolve() : appelBackend('getHistorique', {}, { spinner: ' ' }).then(function(d) { ALL_HISTORIQUE = d || []; }))
    .then(rendreProfilV2).catch(function(err) { retourAccueilV2('Profil : ' + causeServeurV2(err)); });
}

function fermerProfilV2() {
  cacherPageV2('profilV2Container');
}

// Les entrées ({ codebarre, codeSAQ } : les bouteilles du Profil, bouteillesProfilV2) regroupées par une valeur de leur vin
// (t.valeur(vin, entrée)), comptées en bouteilles (une entrée = sa quantité si elle en a une, sinon 1), de la plus grande
// part à la plus petite ; les parts d'au moins 2 % de la tarte dessinée (PART_MIN_TARTE_V2 ; t.max parts si la tarte a son
// nombre), puis « Autres (N quoi) » (ses valeurs dans membres).
// Sans valeur : la part t.inconnu, ou rien si elle est vide (les pastilles : la tarte ne parle que de goût). t.classe(nom),
// facultative : la couleur d'une part (sa classe CSS) ; '' = sa nuance d'or. t.cote(nom), facultative : la moitié où
// se centre la part (« gauche » / « droite »). seulement : les valeurs gardées.
// Une même valeur écrite autrement (« Pinot noir », « Pinot Noir », « pinot noir » — 5 nov. 2026) compte UNE fois, sous
// l'écriture la plus fréquente : t.cle(valeur), sinon sans majuscules ni accents.
function partsParV2(liste, t, seulement) {
  var vinDe = indexVinsHistoV2();
  var cleDe = t.cle || function(v) { return normaliserRechercheV2(v).trim(); };
  var garder = seulement ? seulement.map(cleDe) : null;
  var compte = {}, ecritures = {}, inconnu = t.inconnu, tous = 0;
  (liste || []).forEach(function(h) {
    var w = vinDe(h), v = decodeHTML(t.valeur(w, h) || '').trim() || inconnu, n = bouteillesAchatV2(h);
    if (!v) return;
    tous += n;
    var k = cleDe(v);
    if (garder && garder.indexOf(k) === -1) return;
    compte[k] = (compte[k] || 0) + n;
    ecritures[k] = ecritures[k] || {};
    ecritures[k][v] = (ecritures[k][v] || 0) + n;
  });
  var parts = Object.keys(compte).map(function(k) {
    var e = ecritures[k];
    return { nom: Object.keys(e).sort(function(a, b) { return e[b] - e[a] || a.localeCompare(b); })[0], n: compte[k] };
  }).sort(function(a, b) { return b.n - a.n || a.nom.localeCompare(b.nom); });
  var dessine = parts.reduce(function(n, p) { return n + p.n; }, 0);
  var petite = parts.findIndex(function(p) { return p.n / dessine < PART_MIN_TARTE_V2; });
  var reste = parts.splice(t.max || (petite === -1 ? parts.length : petite));
  if (reste.length === 1) parts.push(reste[0]);
  else if (reste.length) parts.push({ nom: 'Autres (' + reste.length + ' ' + t.quoi + ')', n: reste.reduce(function(s, p) { return s + p.n; }, 0),
    membres: reste.map(function(p) { return p.nom; }) });
  if (t.classe) parts.forEach(function(p) { p.classe = t.classe(p.nom); });
  // un « Autres » ouvert (seulement) : le dessin s'agrandit, mais chaque % reste celui de TOUTE la tarte (p.base) —
  // ses parts redonnent ensemble le % d'« Autres » (6 nov. 2026, l'utilisateur)
  if (seulement) parts.forEach(function(p) { p.base = tous; });
  if (t.cote) parts.forEach(function(p) { p.moitie = t.cote(p.nom); });
  return parts;
}

// Une tarte coupée en deux (t.moities : la couleur de gauche, celle de droite) : les parts de chaque moitié, sur 100 % de sa
// couleur (p.total) ; les vins d'une autre couleur ne comptent pas. p.couleur : la couleur telle qu'écrite (le filtre de la Cave).
// zoom ({ membres, couleur } : un « Autres » ouvert) : ses valeurs seulement, de sa couleur, dans SA moitié, sur 100 %
// (5 nov. 2026, l'utilisateur : une tarte entière mettait des rouges à droite).
function partsMoitiesV2(liste, t, zoom) {
  var vinDe = indexVinsHistoV2(), out = [];
  t.moities.forEach(function(couleur, k) {
    if (zoom && couleurClasseV2(zoom.couleur) !== couleurClasseV2(couleur)) return;
    var siens = (liste || []).filter(function(h) {
      var c = vinDe(h).Couleur || h.couleur;
      return couleurConnueV2(c) && couleurClasseV2(c) === couleurClasseV2(couleur);
    });
    var parts = partsParV2(siens, t, zoom ? zoom.membres : null), total = parts.reduce(function(n, p) { return n + p.n; }, 0);
    parts.forEach(function(p) { p.moitie = k ? 'droite' : 'gauche'; p.total = total; p.couleur = couleur; });
    out = out.concat(parts);
  });
  return out;
}

// Les couleurs : chaque part prend la couleur de son vin (.vin-*, comme la bande des cartes)
function classeCouleurTarteV2(nom) { return nom === 'Couleur inconnue' || nom.indexOf('Autres') === 0 ? '' : couleurClasseV2(nom); }

// Les pastilles : chaque part prend la couleur de sa pastille à la SAQ (30 oct. 2026, l'utilisateur) ; une pastille que
// la SAQ ne colore pas (« Corsé et fumé ») et « Autres » gardent leur nuance d'or
// Les pastilles de goût de la SAQ, sous leur nom (la liste du crayon de la fiche ; une couleur chacune, .pastille-*)
var PASTILLES_SAQ_V2 = ['Délicat et léger', 'Fruité et vif', 'Aromatique et rond', 'Fruité et doux', 'Fruité et extra-doux', 'Fruité et léger', 'Fruité et généreux', 'Aromatique et souple', 'Aromatique et charnu'];
function clePastilleV2(nom) { return normaliserRechercheV2(nom).trim().replace(/\s+et\s+/, '-').replace(/\s+/g, '-'); }
function classePastilleV2(nom) {
  var k = clePastilleV2(nom);
  return PASTILLES_SAQ_V2.some(function(p) { return clePastilleV2(p) === k; }) ? 'pastille-' + k : '';
}

// L'ordre des parts sur le cercle, dans le sens des aiguilles : la 1re (la plus grande) centrée en haut, les parts du côté
// droit (les plus grandes près du haut), la 2e (qui tombe ainsi en bas), puis celles du côté gauche. Chaque part va du côté
// le moins chargé : les deux côtés pèsent à peu près pareil (l'utilisateur, 28 oct. 2026).
function ordreTarteV2(parts) {
  var droite = [], gauche = [], sd = 0, sg = 0;
  parts.slice(2).forEach(function(p) {
    if (sd <= sg) { droite.push(p); sd += p.n; } else { gauche.push(p); sg += p.n; }
  });
  return parts.slice(0, 1).concat(droite, parts.slice(1, 2), gauche.reverse());
}

// La tarte (SVG) : les parts placées par ordreTarteV2, mais écrites dans l'ordre du rang ; leurs nuances d'or alternent (plus bas).
// La 1re et la 2e ont leur nom et leur % au-dessus et au-dessous de la tarte ; les autres, à côté de leur part, reliés à elle
// par un trait fin. D'un même côté, les écritures s'écartent pour ne pas se chevaucher.
// Un nom de plus de NOM_TARTE_V2 caractères passe à la ligne, à une espace ou après un trait d'union (5 nov. 2026,
// l'utilisateur : un long nom élargissait l'image, et toute la tarte rapetissait) → ses lignes
var NOM_TARTE_V2 = 16;
function lignesNomTarteV2(nom) {
  var mots = [];
  (nom.match(/\([^)]*\)|\S+/g) || []).forEach(function(m) {   // une parenthèse reste entière : « Autres » / « (18 cépages) »
    var bouts = m.length > NOM_TARTE_V2 ? m.split('-') : [m];
    bouts.forEach(function(b, i) { mots.push(b + (i < bouts.length - 1 ? '-' : '')); });
  });
  var lignes = [];
  mots.forEach(function(m) {
    var der = lignes[lignes.length - 1];
    var colle = der !== undefined && /-$/.test(der) ? der + m : der + ' ' + m;
    if (der !== undefined && colle.length <= NOM_TARTE_V2) lignes[lignes.length - 1] = colle; else lignes.push(m);
  });
  return lignes;
}

// t : la tarte (TARTES_PROFIL_V2), pour le toucher d'une part (toucherPartProfilV2).
// Coupée en deux (parts de partsMoitiesV2) : chaque moitié sur 100 % de sa couleur, la plus grande part en haut, et toutes
// les écritures à côté de leur part (à gauche pour la moitié gauche, à droite pour l'autre).
function tarteV2(parts, t) {
  var total = parts.reduce(function(s, p) { return s + p.n; }, 0);
  var cx = 230, r = 90, ecart = 34, f = function(v) { return v.toFixed(1); };
  var pt = function(a, rayon) { return [cx + rayon * Math.cos(a), rayon * Math.sin(a)]; };
  var place = [], moities = parts.some(function(p) { return p.moitie; });
  var poser = function(liste, angle, tour) {
    liste.forEach(function(p) {
      var fin = angle + tour * p.n / (p.total || total);
      place[parts.indexOf(p)] = [angle, fin];
      angle = fin;
    });
  };
  var gauche = parts.filter(function(p) { return p.moitie === 'gauche'; }), droite = parts.filter(function(p) { return p.moitie === 'droite'; });
  if (moities && parts.every(function(p) { return p.total; })) {   // chaque moitié sur 100 % de sa couleur
    poser(gauche.reverse(), Math.PI / 2, Math.PI);   // du bas vers le haut
    poser(droite, -Math.PI / 2, Math.PI);           // du haut vers le bas
  } else if (moities) {   // une seule tarte (les Couleurs) : la gauche centrée à 9 h, la droite à 3 h
    var sg = gauche.reduce(function(n, p) { return n + p.n; }, 0) / total;
    poser(gauche, Math.PI - Math.PI * sg, 2 * Math.PI);
    poser(droite, Math.PI + Math.PI * sg, 2 * Math.PI);
  } else poser(ordreTarteV2(parts), -Math.PI / 2 - Math.PI * parts[0].n / total, 2 * Math.PI);
  // Les parts d'or (sans couleur à elles) : trois nuances qui alternent dans l'ordre où elles se suivent sur le cercle — deux
  // voisines jamais pareilles, peu importe le nombre de parts (27 nov. 2026, l'utilisateur : « Alterner 2 ou 3 couleurs ? » ;
  // avant : la nuance suivait le rang, et recommençait au-delà de 8 parts). Coupée en deux : chaque moitié part du haut (son
  // ordre = son rang). Entière : le cercle se referme — si la dernière tombait sur la nuance de la première, elle prend la 2e.
  var nuances = {};
  var alterner = function(suite, ferme) {
    var dor = suite.filter(function(i) { return !parts[i].classe; });
    dor.forEach(function(i, k) { nuances[i] = k % 3; });
    if (ferme && dor.length > 1 && dor.length % 3 === 1) nuances[dor[dor.length - 1]] = 1;
  };
  var indices = parts.map(function(p, i) { return i; });
  if (moities) ['gauche', 'droite'].forEach(function(c) { alterner(indices.filter(function(i) { return parts[i].moitie === c; }), false); });
  else {
    var depart = place[0][0], tour = function(i) { return ((place[i][0] - depart) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI); };
    alterner(indices.slice().sort(function(i, j) { return tour(i) - tour(j); }), true);
  }
  var formes = '', ecritures = '', cotes = { droite: [], gauche: [] }, haut = -r - 10, bas = r + 10, groupes = { gauche: '', droite: '' };
  parts.forEach(function(p, i) {
    var debut = place[i][0], fin = place[i][1], m = (debut + fin) / 2, pct = Math.round(p.n / (p.base || p.total || total) * 100);
    var a = pt(debut, r), b = pt(fin, r), arc = fin - debut;
    var cl = p.classe || (nuances[i] !== undefined ? 'nuance-' + nuances[i] : '');
    var classe = (cl ? ' class="' + cl + '"' : '') + ' onclick="toucherPartProfilV2(\'' + t + '\', ' + i + ')"';
    var forme = arc >= 2 * Math.PI - 1e-9 ? '<circle' + classe + ' cx="' + cx + '" cy="0" r="' + r + '"/>'
      : '<path' + classe + ' d="M' + cx + ' 0 L' + f(a[0]) + ' ' + f(a[1]) + ' A' + r + ' ' + r + ' 0 ' + (arc > Math.PI ? 1 : 0) + ' 1 ' + f(b[0]) + ' ' + f(b[1]) + 'Z"/>';
    if (p.moitie) groupes[p.moitie] += forme; else formes += forme;
    // sous le nom : le %
    // le nom, sur une ou plusieurs lignes, puis le % ; chaque ligne de plus = 16 de plus
    var toucher = ' onclick="toucherPartProfilV2(\'' + t + '\', ' + i + ')"';
    var nom = lignesNomTarteV2(p.nom), plus = 16 * (nom.length - 1);
    var lignes = function(x) {
      return nom[0] + nom.slice(1).map(function(l) { return '<tspan x="' + x + '" dy="16">' + l + '</tspan>'; }).join('') +
        '<tspan x="' + x + '" dy="16">' + pct + ' %</tspan>';
    };
    if (i < 2 && !moities) {   // le nom, puis le reste dessous : juste au-dessus de la tarte (la 1re), juste au-dessous (la 2e)
      var x = f(pt(m, r)[0]), enBas = i === 1;
      ecritures += '<text x="' + x + '" y="' + (enBas ? r + 22 : -r - 28 - plus) + '" text-anchor="middle"' + toucher + '>' + lignes(x) + '</text>';
      if (enBas) bas = Math.max(bas, r + 44 + plus); else haut = Math.min(haut, -r - 46 - plus);
      return;
    }
    cotes[Math.cos(m) >= 0 ? 'droite' : 'gauche'].push({ lignes: lignes, plus: plus, toucher: toucher, bord: pt(m, r), y: pt(m, r + 20)[1] });
  });
  Object.keys(cotes).forEach(function(cote) {
    var x = cote === 'droite' ? cx + r + 30 : cx - r - 30;
    cotes[cote].sort(function(e1, e2) { return e1.y - e2.y; }).forEach(function(e, i, l) {
      if (i && e.y < l[i - 1].y + ecart + l[i - 1].plus) e.y = l[i - 1].y + ecart + l[i - 1].plus;
      ecritures += '<line x1="' + f(e.bord[0]) + '" y1="' + f(e.bord[1]) + '" x2="' + (cote === 'droite' ? x - 6 : x + 6) + '" y2="' + f(e.y) + '"/>' +
        '<text x="' + x + '" y="' + f(e.y - 3) + '"' + (cote === 'droite' ? '' : ' text-anchor="end"') + e.toucher + '>' + e.lignes(x) + '</text>';
      haut = Math.min(haut, e.y - 20); bas = Math.max(bas, e.y + 20 + e.plus);
    });
  });
  // la ligne entre les rouges et les blancs (TARTES_PROFIL_V2[t].trait), seulement quand les deux moitiés sont là ; dans
  // le groupe de droite (sa couleur : .contenu > svg g line), par-dessus les deux moitiés
  var trait = TARTES_PROFIL_V2[t].trait && groupes.gauche && groupes.droite ? '<line x1="' + cx + '" y1="' + (-r) + '" x2="' + cx + '" y2="' + r + '"/>' : '';
  if (moities) formes = '<g>' + groupes.gauche + '</g><g>' + groupes.droite + trait + '</g>';
  // un « Autres » ouvert n'a que sa moitié : l'autre, vide, porte le rond du retour à la tarte entière (5 nov. 2026,
  // l'utilisateur) — le rond de l'app, avec une petite tarte rouge et blanc dedans
  if (moities && ZOOM_PROFIL_V2[t] && (!groupes.gauche || !groupes.droite)) {
    var rx = groupes.gauche ? cx + r / 2 : cx - r / 2;
    formes += '<g onclick="toutProfilV2(\'' + t + '\')"><circle class="retour-tarte" cx="' + rx + '" cy="0" r="22"/>' +
      '<path class="vin-rouge" d="M' + rx + ' -10 A10 10 0 0 0 ' + rx + ' 10Z"/><path class="vin-blanc" d="M' + rx + ' -10 A10 10 0 0 1 ' + rx + ' 10Z"/></g>';
  }
  return '<svg viewBox="0 ' + f(haut) + ' ' + (2 * cx) + ' ' + f(bas - haut) + '">' + formes + ecritures + '</svg>';
}

// Les bouteilles du Profil : chaque ligne de l'Historique (bue, donnée, Import) et chaque bouteille en cave — les vins
// seulement, pas les spiritueux (21 nov. 2026, l'utilisateur)
function bouteillesProfilV2() {
  var vinDe = indexVinsHistoV2();
  return (ALL_HISTORIQUE || []).concat(bouteillesEnCaveV2().map(function(i) { return { codebarre: i['Code-barres'], codeSAQ: i['Code SAQ'] }; }))
    .filter(function(h) { return couleurClasseV2(vinDe(h).Couleur || h.couleur) !== 'vin-spiritueux'; });
}

function rendreProfilV2() {
  var bouteilles = bouteillesProfilV2();
  Object.keys(TARTES_PROFIL_V2).forEach(function(t) {
    var d = TARTES_PROFIL_V2[t];
    var parts = PARTS_PROFIL_V2[t] = (d.moities ? partsMoitiesV2 : partsParV2)(bouteilles, d, ZOOM_PROFIL_V2[t]);
    var el = document.getElementById(TARTES_PROFIL_V2[t].id);
    // un « Autres » ouvert : le rond « Tout » remet la tarte entière
    el.innerHTML = parts.length ? tarteV2(parts, t) + (ZOOM_PROFIL_V2[t] && !d.moities ? '<div class="roundel" onclick="toutProfilV2(\'' + t + '\')">' +
      '<span class="roundel-anneau"></span><span class="roundel-barre">Tout</span></div>' : '') : '';
    el.style.display = parts.length ? '' : 'none';   // une tarte vide n'est pas montrée (ni la ligne qui la sépare)
  });
  if (!bouteilles.length) {
    var pays = document.getElementById('profilV2-pays');
    pays.innerHTML = '<div class="texte-secondaire">Aucune bouteille</div>';
    pays.style.display = '';
  }
  Array.prototype.forEach.call(document.querySelectorAll('#profilV2Container svg'), cadrerTarteV2);
}

// Toucher une part (30 oct. 2026, l'utilisateur) : « Autres » s'ouvre en sa propre tarte ; une autre part ouvre la Cave
// filtrée sur ce qu'elle représente — tous les vins, voilés compris (le Profil compte aussi les bues) ; le ✕ de la Cave ramène ici
function toucherPartProfilV2(t, i) {
  var p = (PARTS_PROFIL_V2[t] || [])[i], d = TARTES_PROFIL_V2[t];
  if (!p) return;
  if (p.membres) { ZOOM_PROFIL_V2[t] = d.moities ? { membres: p.membres, couleur: p.couleur } : p.membres; rendreProfilV2(); return; }
  if (p.nom === d.inconnu) return;
  naviguerV2(function() {
    viderFiltresV2('caveV2');
    filtresCaveV2[d.filtre] = p.nom;
    if (p.couleur) filtresCaveV2.couleur = p.couleur;   // une moitié : sa couleur aussi
    else if (d.filtre !== 'couleur') filtresCaveV2.couleur = SAUF_FILTRE_V2 + 'Spiritueux';   // un pays : comme la tarte, sans les spiritueux
    ouvrirCaveV2();
    CAVE_DEPUIS_PROFIL_V2 = true;
  });
}

function toutProfilV2(t) {
  delete ZOOM_PROFIL_V2[t];
  rendreProfilV2();
}

// Une écriture de côté qui dépasse (un long nom : « Aromatique et charnu ») : la tarte s'élargit des deux côtés, toujours centrée
function cadrerTarteV2(svg) {
  var b = svg.getBBox(), v = svg.viewBox.baseVal;
  var d = Math.max(0, v.x - b.x, (b.x + b.width) - (v.x + v.width));
  if (d) svg.setAttribute('viewBox', (v.x - d - 4) + ' ' + v.y + ' ' + (v.width + 2 * d + 8) + ' ' + v.height);
}
