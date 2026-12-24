/* ============================================================
   © 2026 Dionysos — Tous droits réservés
   SCRIPTS-RECHERCHE-V2.JS
   Recherche de l'accueil
============================================================ */

// ==================== RECHERCHE V2 ====================
function ouvrirRechercheV2() {
  montrerPageV2('rechercheV2Container');
  var champ = document.getElementById('rechercheV2-champ');
  champ.value = '';
  filtresRechercheV2 = filtresVidesV2('rechercheV2');
  remplirFiltresRechercheV2();
  document.getElementById('rechercheV2-compte').textContent = '';
  document.getElementById('rechercheV2-cartes').innerHTML = '<div class="texte-secondaire">Tape un mot : vin, producteur, arôme, aliment, sommelier, recette…</div>';
  RECHERCHE_V2_SECTION_OUVERTE = '';
  chargerSourcesRechercheV2();
}

function fermerRechercheV2() {
  cacherPageV2('rechercheV2Container');
}

var filtresRechercheV2 = filtresVidesV2('rechercheV2');

function remplirFiltresRechercheV2() {
  var f = filtresRechercheV2;
  majToggleHautV2('rechercheV2-cave', f.cave);
  remplirMenuFiltreV2('rechercheV2', 'sommelier', sommeliersConnusV2());
  var listes = valeursEnCascadeV2(ALL_DATA || [], f, [
    critereChampV2('couleur', 'Couleur'),
    ['cepage', function(i) { return cepagesDuTexteV2(i.Cepage).map(function(x) { return cepageCommunV2(x); }); },
               function(i, choix) { return passeFiltreV2(choix, i.Cepage, contientCepageV2); }],
    critereChampV2('pays', 'Pays'), critereChampV2('appellation', 'Appellation'), CRITERE_ACCORDS_V2,
    critereChampV2('pastille', 'Pastille gout', contientTexteV2)
  ]);
  Object.keys(listes).forEach(function(cle) { remplirMenuFiltreV2('rechercheV2', cle, listes[cle]); });
}

function normaliserRechercheV2(t) {
  return (t || '').toString().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function memeTexteV2(a, b) {
  return normaliserRechercheV2(a) === normaliserRechercheV2(b);
}

function contientTexteV2(texte, morceau) {
  return normaliserRechercheV2(texte).indexOf(normaliserRechercheV2(morceau)) !== -1;
}

// Les vins qui répondent à ce qui est écrit, mot par mot (24 déc. 2026) : ceux dont le nom contient tous les mots, puis ceux où
// chaque mot commence un mot du vin (producteur, couleur, cépage, pays, région, appellation) — « blanc portugal ». Aucun, et
// fautes : une lettre de travers est pardonnée (presqueV2).
function vinsParMotsV2(liste, tape, vinDe, nomDe, fautes) {
  var enMots = function(t) { t = (t || '').toString(); return normaliserRechercheV2(t.indexOf('&') === -1 ? t : decodeHTML(t)).split(/[^a-z0-9]+/).filter(Boolean); };
  var mots = enMots(tape);
  if (!mots.length) return [];
  var lus = liste.map(function(x) {
    var w = vinDe(x) || {}, nom = enMots(nomDe ? nomDe(x) : w.Nom);
    return { x: x, nom: nom, tout: nom.concat(enMots([w.Producteur, w.Couleur, w.Cepage, w.Pays, w.Region, w.Appellation].filter(Boolean).join(' '))) };
  });
  var tous = function(l, passe) { return mots.every(function(m) { return l.some(function(t) { return passe(m, t); }); }); };
  var parNom = lus.filter(function(v) { return tous(v.nom, function(m, t) { return t.indexOf(m) !== -1; }); });
  var debut = function(m, t) { return t.indexOf(m) === 0; };
  var trouves = parNom.concat(lus.filter(function(v) { return parNom.indexOf(v) === -1 && tous(v.tout, debut); }));
  if (!trouves.length && fautes) trouves = lus.filter(function(v) { return tous(v.tout, function(m, t) { return debut(m, t) || presqueV2(m, t); }); });
  return trouves.map(function(v) { return v.x; });
}
// Le mot écrit est-il, à une faute près (deux dès 8 lettres), ce mot ou son début ? Une faute : une lettre de trop, oubliée,
// changée, ou deux lettres inversées. Au moins 5 lettres, le même début
function presqueV2(m, t) {
  if (m.length < 5 || t.length < m.length - 1 || !(m[0] === t[0] || (m[0] === t[1] && m[1] === t[0]))) return false;
  var avant2 = [], avant = [], j;
  for (j = 0; j <= t.length; j++) avant.push(j);
  for (var i = 1; i <= m.length; i++) {
    var ligne = [i];
    for (j = 1; j <= t.length; j++) {
      var n = Math.min(avant[j] + 1, ligne[j - 1] + 1, avant[j - 1] + (m[i - 1] === t[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && m[i - 1] === t[j - 2] && m[i - 2] === t[j - 1]) n = Math.min(n, avant2[j - 2] + 1);
      ligne.push(n);
    }
    avant2 = avant;
    avant = ligne;
  }
  return Math.min.apply(null, avant) <= (m.length > 7 ? 2 : 1);
}

// Limite d'affichage par section : au-delà, le mot est trop large pour être utile.
var MAX_SECTION_RECHERCHE_V2 = 50;
// Section d'accords dépliée (par son titre) : elle survit aux frappes suivantes.
var RECHERCHE_V2_SECTION_OUVERTE = '';

// Les listes d'accords ne sont chargées qu'à l'ouverture de leur page. La recherche
// les fouille toutes : elle va chercher celles qui manquent (une fois par session ;
// le bouton « Données » les revide).
function chargerSourcesRechercheV2() {
  var aFaire = [];
  if (!ALL_HISTORIQUE || !ALL_HISTORIQUE.length) aFaire.push({ action: 'getHistorique', poser: function(d) { ALL_HISTORIQUE = d || []; } });
  if (!ALL_NOTES || !ALL_NOTES.length) aFaire.push({ action: 'getNotesAccord', poser: function(d) { ALL_NOTES = d || []; } });
  if (!ALL_ACCORDS) aFaire.push({ action: 'getChartier', poser: function(d) { ALL_ACCORDS = d || []; } });
  if (!ALL_RECETTES) aFaire.push({ action: 'getRecettes', poser: function(d) { ALL_RECETTES = d || []; } });
  if (!ALL_CURIEUXBEGIN) aFaire.push({ action: 'getCurieuxBegin', poser: function(d) { ALL_CURIEUXBEGIN = d || []; } });
  if (!aFaire.length) return;
  var chaine = Promise.resolve();
  aFaire.forEach(function(src) {
    chaine = chaine.then(function() {
      return appelBackend(src.action, {}, { spinner: ' ' }).then(function(d) { src.poser(d); });
    });
  });
  chaine.then(function() {
    if (document.getElementById('rechercheV2Container').style.display !== 'none') lancerRechercheV2();
  }).catch(function(err) {
    messageErreurV2('Recherche : ' + causeV2(err));
  });
}

// Ouvre Chartier déjà filtré sur un cépage (depuis un résultat de recherche).
function ouvrirChartierCepageV2(cep) {
  cacherToutesPagesV2();
  ouvrirChartierV2();
  choisirFiltreV2('chartierV2', 'cepage', cep);
}

// La recherche fouille TOUT : Historique (les plats), vins, notes, propositions, Chartier, recettes SAQ,
// Curieux Bégin. Une section par source : l'Historique en tête, les vins, puis l'ordre du menu « Accord selon… ».
// Les filtres du panneau (couleur, cépage, sommelier…) ne portent que sur les vins.
function lancerRechercheV2() {
  var terme = normaliserRechercheV2(document.getElementById('rechercheV2-champ').value.trim());
  var compte = document.getElementById('rechercheV2-compte');
  var div = document.getElementById('rechercheV2-cartes');
  var f = filtresRechercheV2;
  var loupe = document.getElementById('rechercheV2-loupe');
  if (loupe) loupe.classList.toggle('actif', !!(f.sommelier || f.couleur || f.cepage || f.pays || f.appellation || f.accords || f.pastille || f.cave));
  if (terme.length < 2 && !f.sommelier) {
    compte.textContent = '';
    div.innerHTML = '<div class="texte-secondaire">Tape un mot : vin, producteur, arôme, aliment, sommelier, recette…</div>';
    return;
  }
  var saqSommelier = null;
  if (f.sommelier) {
    saqSommelier = {};
    (ALL_SUGGESTIONS || []).forEach(function(s) {
      if (s.sommelier === valeurChoixV2(f.sommelier)) saqSommelier[s.codeSAQ] = true;
    });
  }
  var champsExclus = { row: 1, bottle: 1, Statut: 1, Meuble: 1, Rangee: 1, Espace: 1, 'Date d\'ajout': 1, 'Date sortie': 1, Source: 1, 'Photo URL': 1 };
  var permis = (ALL_DATA || []).filter(function(i) {
    return (!saqSommelier || passeFiltreV2(f.sommelier, !!saqSommelier[(i['Code SAQ'] || '').toString().trim()], function(propose) { return propose; })) &&
      passeFiltreV2(f.couleur, i.Couleur) &&
      passeFiltreV2(f.cepage, i.Cepage, contientCepageV2) &&
      passeFiltreV2(f.pays, i.Pays) &&
      passeFiltreV2(f.appellation, i.Appellation) &&
      passeFiltreV2(f.accords, i.Accords || '', contientChaineV2) &&
      passeFiltreV2(f.pastille, i['Pastille gout'], contientTexteV2);
  });
  var trouves = terme.length < 2 ? permis : permis.filter(function(i) {
    return Object.keys(i).some(function(k) { return !champsExclus[k] && normaliserRechercheV2(i[k]).indexOf(terme) !== -1; });
  });
  var lui = function(i) { return i; };
  if (!trouves.length) trouves = vinsParMotsV2(permis, terme, lui);
  var enGroupes = function(liste) { return grouperVinsV2(liste).filter(function(g) { return !f.cave || g.count > 0; }); };
  var groups = enGroupes(trouves);
  var sectionVins = function(gr) {
    return { titre: 'Vins', pliable: false, total: gr.length, montres: gr.length, html: gr.map(function(g) { return carteGroupeVinV2(g, tapFicheV2(g.cb, 'recherche')); }).join('') };
  };

  var sections = [];
  // --- Historique, en tête et ouverte d'office : ce que j'ai écrit en buvant (le plat), sous son vin (4 déc. 2026, l'utilisateur :
  // « ce que j'écris quand je bois une bouteille ne ressort pas dans la recherche » ; sur aperçu : « 2 »)
  if (terme.length >= 2) {
    var bus = (ALL_HISTORIQUE || []).filter(function(h) { return contientTexteV2(h.plat, terme); });
    ajouterSectionRechercheV2(sections, 'Historique', groupesHistoV2(bus), function(g) { return groupeHistoV2(g, 'recherche'); });
  }
  if (groups.length) {
    sections.push(sectionVins(groups));
  }

  if (terme.length >= 2) {
    var contient = function(parts) { return normaliserRechercheV2(parts.filter(Boolean).join(' ')).indexOf(terme) !== -1; };
    var infos = saqInfosV2();
    var tousVins = grouperVinsV2(ALL_DATA || []);

    // --- Nos notes : aliments, ce que ça appelle, qui l'a dit
    var notes = (ALL_NOTES || []).filter(function(n) { return contient([n.aliments, n.appelle, n.source, n.cepages, n.appellations]); });
    ajouterSectionRechercheV2(sections, 'Notes d\'accord', notes, function(n) { return groupeNoteV2(n, tousVins, 'recherche'); });

    // --- Propositions : sommelier, note, nom du vin
    var props = (ALL_SUGGESTIONS || []).filter(function(sg) {
      var w = infos[sg.codeSAQ] || {};
      return contient([sg.sommelier, sg.note, decodeHTML(w.Nom || '')]);
    });
    var parSaq = {};
    props.forEach(function(sg) {
      if (!parSaq[sg.codeSAQ]) parSaq[sg.codeSAQ] = { codeSAQ: sg.codeSAQ, wine: infos[sg.codeSAQ] || {}, items: [] };
      parSaq[sg.codeSAQ].items.push(sg);
    });
    ajouterSectionRechercheV2(sections, 'Propositions', Object.keys(parSaq).map(function(k) { return parSaq[k]; }), groupeSuggestionV2);

    // --- Chartier : cépage, aliment, nuance, source
    var ch = (ALL_ACCORDS || []).filter(function(a) { return contient([a.cepage, a.aliment, a.nuance, a.source]); });
    ajouterSectionRechercheV2(sections, 'Chartier', ch, function(a) {
      var sousCh = [a.cepage, a.nuance, a.source].filter(Boolean).join(' · ');
      var cepEsc = (a.cepage || '').replace(/'/g, "\\'");
      return carteV2({ classes: 'histo-mets', onclick: a.cepage ? 'ouvrirApresTap(function(){ouvrirChartierCepageV2(\'' + cepEsc + '\')})' : '', titre: a.aliment || '—', sous: sousCh });
    });

    // --- Recettes SAQ : nom, types de plats, ingrédients
    var recs = (ALL_RECETTES || []).filter(function(r) {
      return contient([decodeHTML(r.nom || ''), (r.typesPlats || []).join(' '), (r.ingredients || []).join(' ')]);
    });
    ajouterSectionRechercheV2(sections, 'Recettes SAQ', recs, carteRecetteSaqV2);

    // --- Curieux Bégin : plat, vin, cépage
    var cbs = (ALL_CURIEUXBEGIN || []).filter(function(a) {
      var w = infos[(a.codeSAQ || '').toString().trim()];
      return contient([a.plat, a.vin, a.cepage, w ? (w.Nom || '') : '']);
    });
    var parCb = {};
    cbs.forEach(function(a) {
      var cs = (a.codeSAQ || '').toString().trim();
      if (!parCb[cs]) parCb[cs] = { codeSAQ: cs, wine: infos[cs] || null, ref: a, items: [] };
      parCb[cs].items.push(a);
    });
    ajouterSectionRechercheV2(sections, 'Curieux Bégin', Object.keys(parCb).map(function(k) { return parCb[k]; }), function(g) { return groupeCurieuxBeginV2(g, 'recherche'); });
  }

  // Rien nulle part : peut-être une faute dans le nom d'un vin
  if (!sections.length && terme.length >= 2) {
    var presque = enGroupes(vinsParMotsV2(permis, terme, lui, null, true));
    if (presque.length) sections.push(sectionVins(presque));
  }

  var total = sections.reduce(function(n, sec) { return n + sec.total; }, 0);
  compte.textContent = total + ' résultat' + (total > 1 ? 's' : '');
  if (!sections.length) { div.innerHTML = '<div class="texte-secondaire">Aucun résultat</div>'; return; }
  var pliables = sections.filter(function(sec) { return sec.pliable; });
  // La première section s'ouvre d'office si elle est repliable (l'Historique en tête, ou aucun vin) ; sinon rien d'ouvert.
  var titreOuvert = RECHERCHE_V2_SECTION_OUVERTE;
  if (!pliables.some(function(sec) { return sec.titre === titreOuvert; })) {
    titreOuvert = (sections.length && !sections[0].pliable) ? '' : (pliables.length ? pliables[0].titre : '');
  }
  div.innerHTML = sections.map(function(sec, i) {
    var reste = sec.total - sec.montres;
    var coupe = reste > 0 ? '<div class="texte-secondaire">' + reste + ' de plus — précise la recherche</div>' : '';
    if (!sec.pliable) return '<div class="titre-2">' + sec.titre + '</div>' + sec.html + coupe;
    var ouvert = (sec.titre === titreOuvert);
    return '<div class="titre-2 emp-meuble-pliable' + (ouvert ? ' ouvert' : '') + '" onclick="basculerSectionRechercheV2(' + i + ')">' + sec.titre + '</div>' +
           '<div id="rechercheV2-section-' + i + '" class="menu-liste' + (ouvert ? ' ouvert' : '') + '" data-titre="' + sec.titre + '">' + sec.html + coupe + '</div>';
  }).join('');
  RECHERCHE_V2_SECTION_OUVERTE = titreOuvert;
}

// Une note ou une proposition corrigée depuis la recherche : remettre la liste à jour.
function rafraichirRechercheSiOuverteV2() {
  var c = document.getElementById('rechercheV2Container');
  if (c && c.style.display !== 'none') lancerRechercheV2();
}

// Ajoute une section de résultats, coupée à MAX_SECTION_RECHERCHE_V2 cartes.
// Tout ce qui vient d'« Accord selon… » est pliable : la page reste lisible.
function ajouterSectionRechercheV2(sections, titre, liste, rendu) {
  if (!liste.length) return;
  var montres = liste.slice(0, MAX_SECTION_RECHERCHE_V2);
  sections.push({ titre: titre, pliable: true, total: liste.length, montres: montres.length, html: montres.map(function(x) { return rendu(x); }).join('') });
}

// Une seule section d'accords ouverte à la fois ; elle le reste pendant qu'on tape.
function basculerSectionRechercheV2(i) {
  var cible = document.getElementById('rechercheV2-section-' + i);
  if (!cible) return;
  var etait = cible.classList.contains('ouvert');
  Array.prototype.forEach.call(document.querySelectorAll('#rechercheV2-cartes .menu-liste'), function(d) { d.classList.remove('ouvert'); });
  Array.prototype.forEach.call(document.querySelectorAll('#rechercheV2-cartes .emp-meuble-pliable'), function(t) { t.classList.remove('ouvert'); });
  if (etait) { RECHERCHE_V2_SECTION_OUVERTE = ''; return; }
  cible.classList.add('ouvert');
  if (cible.previousElementSibling) cible.previousElementSibling.classList.add('ouvert');
  RECHERCHE_V2_SECTION_OUVERTE = cible.getAttribute('data-titre') || '';
}
