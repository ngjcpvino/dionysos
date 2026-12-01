/* ============================================================
   © 2026 Dionysos — Tous droits réservés
   SCRIPTS-CAVE-V2.JS
   Cave à vin (cartes et filtres), À ranger, Sans cépage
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

// ==================== À RANGER V2 ====================
function ouvrirARangerV2() {
  montrerPageV2('aRangerV2Container');
  afficherCartesARangerV2();
}

function fermerARangerV2() {
  document.getElementById('aRangerV2Container').style.display = 'none';
}

// Une page-liste de vins (Cave, À ranger, Sans cépage) : le compte (avant, puis « N vins », puis la ligne suite), les cartes,
// ou siVide. tap(g) : le JS du tap d'une carte.
function afficherCartesVinsV2(prefixe, groups, siVide, tap, suite, avant) {
  document.getElementById(prefixe + '-compte').innerHTML = (avant || '') + groups.length + ' vin' + (groups.length > 1 ? 's' : '') + (suite ? '<br>' + suite : '');
  document.getElementById(prefixe + '-cartes').innerHTML = groups.length ?
    groups.map(function(g) { return carteGroupeVinV2(g, tap(g)); }).join('') : '<div class="texte-secondaire">' + siVide + '</div>';
}

function afficherCartesARangerV2() {
  afficherCartesVinsV2('aRangerV2', grouperVinsV2(bouteillesEnCaveV2('aranger')), 'Tout est bien rangé', function(g) {
    return g.cb ? 'deplacerDepuisListeV2(\'' + g.cb + '\', \'aranger\')' : '';
  });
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

function remplirFiltresCaveV2() {
  var listes = valeursEnCascadeV2(vinsCaveV2(), filtresCaveV2, [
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
    return passeFiltreV2(f.couleur, i.Couleur) &&
      passeFiltreV2(f.cepage, cepageDominant(i), memeCepageV2) &&
      passeFiltreV2(f.pays, i.Pays) &&
      passeFiltreV2(f.appellation, i.Appellation) &&
      passeFiltreV2(f.accords, i.Accords || '', contientChaineV2) &&
      passeFiltreV2(f.pastille, i['Pastille gout'], contientTexteV2) &&
      passeFiltreV2(f.acidite, i['Acidité'], contientTexteV2) &&
      (!nom || Object.keys(i).some(function(k) {
        if (champsExclusCave[k]) return false;
        return normaliserRechercheV2(i[k]).indexOf(nom) !== -1;
      }));
  });
  var groups = grouperVinsV2(filtered);
  return f.dispo ? groups.filter(function(g) { return g.count > 0; }) : groups;
}

function appliquerFiltresCaveV2() {
  var f = filtresCaveV2;
  afficherCartesCaveV2(groupesCaveV2());
  remplirFiltresCaveV2();
  var loupe = document.getElementById('caveV2-loupe');
  if (loupe) loupe.classList.toggle('actif', !!(f.couleur || f.cepage || f.pays || f.appellation || f.accords || f.pastille || f.acidite || rechercheCaveV2()));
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
  var texte = texteCaveV2(groups);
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

