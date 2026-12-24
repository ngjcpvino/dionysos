/* ============================================================
   © 2026 Dionysos — Tous droits réservés
   SCRIPTS-FICHE-V2.JS
   Fiche vin V2 — consultation seule, plein écran
============================================================ */

function ouvrirFicheV2(codebarre, provenance) {
  FICHE_V2_PROVENANCE = provenance || null;
  CURRENT_WINE_CODEBARRE = codebarre;
  montrerPageV2('ficheV2Overlay');
  document.getElementById('ficheV2-nom').textContent = 'Chargement...';
  document.getElementById('ficheV2-origine').innerHTML = '';
  document.getElementById('ficheV2-corps').innerHTML = '';

  var resultMemoire = ficheDepuisMemoireV2(codebarre);
  if (resultMemoire) {
    afficherFicheV2(resultMemoire);
    return;
  }
  appelBackend('getWineBottles', { codebarre: codebarre }, { spinner: '...' }).then(function(result) {
    if (!result) {
      fermerFicheV2();
      afficherMessage('Vin introuvable');
      return;
    }
    afficherFicheV2(result);
  }).catch(function(err) {
    fermerFicheV2();
    signalerErreurV2(err);
  });
}

function ficheDepuisMemoireV2(codebarre) {
  var cb = (codebarre || '').toString().trim();
  var items = (ALL_DATA || []).filter(function(i) {
    return memeCodeV2(i['Code-barres'], cb);
  });
  if (!items.length) return null;
  var w = items[0];
  var wine = {
    'Code-barres': w['Code-barres'],
    'Code SAQ': w['Code SAQ'] || '',
    'Nom': w.Nom || '',
    'Prix': w.Prix || '',
    'Couleur': w.Couleur || '',
    'Cépage': w.Cepage || '',
    'Cepage': w.Cepage || '',
    'Pays': w.Pays || '',
    'Region': w.Region || '',
    'Appellation': w.Appellation || '',
    'Désignation': w['Désignation'] || '',
    'Designation': w['Désignation'] || '',
    'Classification': w.Classification || '',
    'Format': w.Format || '',
    'Alcool': w.Alcool || '',
    'Sucre': w.Sucre || '',
    'Particularité': w['Particularité'] || '',
    'Producteur': w.Producteur || '',
    'Agent promo': w['Agent promo'] || '',
    'Millésime dégusté': w['Millésime dégusté'] || '',
    'Arômes': w['Arômes'] || '',
    'Acidité': w['Acidité'] || '',
    'Sucrosité': w['Sucrosité'] || '',
    'Corps': w.Corps || '',
    'Bouche': w.Bouche || '',
    'Température': w['Température'] || '',
    'Temperature': w['Température'] || '',
    'Bois': w['Bois'] || '',
    'Description': w.Description || '',
    'Racheter': w.Racheter || '',
    'Accords': w.Accords || '',
    'Favori': w.Favori || '',
    'Notes temporaires': w['Notes temporaires'] || '',
    'Divers': w.Divers || '',
    'Pastille gout': w['Pastille gout'] || '',
    'Photo URL': w['Photo URL'] || '',
    'Panier': w.Panier || '',
    'Famille': w.Famille || '',
    'Cellier': w.Cellier || ''
  };
  var bottles = items.filter(function(i) { return i.bottle && i.bottle > 0; }).map(function(i) {
    return { row: i.row, bottle: i.bottle, meuble: i.Meuble || '', rangee: i.Rangee || '', espace: i.Espace || '', statut: i.Statut || '' };
  });
  return { wine: wine, bottles: bottles };
}
 
function afficherFicheV2(result) {
  var wine = result.wine;
  var bottles = result.bottles || [];
  CURRENT_WINE_DATA = wine;
  CURRENT_WINE_BOTTLES = bottles;

  var couleur = (wine.Couleur || '').toLowerCase();
  var classeCouleur = couleur.includes('rouge') ? 'vin-rouge' :
                      couleur.includes('blanc') ? 'vin-blanc' :
                      couleur.includes('rose') || couleur.includes('rosé') ? 'vin-rose' :
                      couleur.includes('bulle') || couleur.includes('mousseux') ? 'vin-bulles' :
                      couleur.includes('spiritueux') ? 'vin-spiritueux' : 'vin-rouge';
  var panneauV2 = document.querySelector('#ficheV2Overlay .modal-v2-content');
  if (panneauV2) {
    panneauV2.classList.remove('vin-rouge', 'vin-blanc', 'vin-rose', 'vin-bulles', 'vin-spiritueux');
    panneauV2.classList.add(classeCouleur);
  }

  var nomEl = document.getElementById('ficheV2-nom');
  nomEl.textContent = decodeHTML(wine.Nom || 'Vin sans nom');
  var saqEl = document.getElementById('ficheV2-saq');
  if (wine['Code SAQ']) {
    saqEl.style.display = '';
    saqEl.onclick = function() { window.location.href = 'saq://products/' + wine['Code SAQ']; };
  } else {
    saqEl.style.display = 'none';
    saqEl.onclick = null;
  }

  var origine = [];
  if (wine.Pays) origine.push(decodeHTML(wine.Pays));
  if (wine.Region) origine.push(decodeHTML(wine.Region));
  if (wine.Appellation) origine.push(decodeHTML(wine.Appellation));
  document.getElementById('ficheV2-origine').textContent = origine.join(' • ');

  function ligne(libelle, valeur) {
    if (!valeur) return '';
    return '<div class="ligne-info"><span class="libelle">' + libelle + ' : </span>' + decodeHTML(valeur.toString()) + '</div>';
  }

  var html = '';

  // === INFORMATION ===
  html += '<div class="section">';
  html += '<h3 class="titre-2">Information</h3>';
 
  var favoriEtoile = wine.Favori === 'Oui' ? '<span id="ficheV2-etoile-favori" class="etoile-favori actif">★</span>' : '';
  // le texte de la fiche est gardé dans data-cepages (les % de la SAQ s'y ajoutent) ; on montre chaque synonyme
  // suivi de son nom commun — « Cannonau (Grenache) 85 % »
  html += wine['Cépage'] ? '<div class="ligne-info"><span class="libelle">Cépages : </span><span id="ficheV2-cepages" data-cepages="' + decodeHTML(wine['Cépage'].toString()).replace(/"/g, '&quot;') + '">' + annoterCepagesV2(wine['Cépage']) + '</span>' + (favoriEtoile ? ' ' + favoriEtoile : '') + '</div>' : '';
  html += ligne('Appellation', wine.Appellation);
  html += ligne('Pastille', wine['Pastille gout']);
  html += ligne('Classification', wine.Classification);
  html += ligne('Désignation', wine.Designation);
  html += ligne('Particularité', wine['Particularité']);
  
  html += '</div>';

  // === DESCRIPTION + PRIX (sans libellé) ===
  if (wine.Description || wine.Prix) {
    html += '<div class="section">';
    if (wine.Description) html += '<div class="texte">' + decodeHTML(wine.Description) + '</div>';
    if (wine.Prix) html += '<div class="ligne-info"><span id="ficheV2-prix">' + montantV2(wine.Prix) + '</span></div><div id="ficheV2-prix-avant">' + lignesPrixAvantV2(wine) + '</div>';
	 html += ligne('Code-barres', wine['Code-barres']);
  html += ligne('Code SAQ', wine['Code SAQ']);
    if (wine.Cellier === 'Oui') html += '<div class="ligne-info"><span class="color-primary">Espace Cellier</span></div>';
    html += '</div>';
  }

  // === DÉGUSTATION ===
  html += sectionDegustationV2(wine);

  // === PRODUCTION ===
  if (wine.Producteur || wine['Agent promo']) {
    html += '<div class="section">';
    html += '<h3 class="titre-2">Production</h3>';
    html += ligne('Producteur', wine.Producteur);
    html += ligne('Agent', wine['Agent promo']);
    html += '</div>';
  }

  // === NOTES : APPRÉCIATION ===
  html += '<div class="section">';
  html += '<h3 class="titre-2">Appréciation</h3>';
  html += '<div class="controle"><span class="libelle">Notes du sommelier</span>' +
          '<div id="ficheV2-notes-display" class="champ-cliquable" onclick="editerNotesSommelierV2()">' + (wine['Notes temporaires'] ? decodeHTML(wine['Notes temporaires'].toString()) : 'Aucune') + '</div></div>';
  var accordsActuels = (wine.Accords || '').split(',').map(function(a) { return a.trim(); }).filter(Boolean);
  html += '<div class="controle"><span class="libelle">Accords</span>' +
          '<div id="ficheV2-accords-display" class="champ-cliquable" onclick="basculerMenuAccordsListeV2(\'ficheV2-accord\')">' + (accordsActuels.length ? accordsActuels.join(', ') : 'Aucun') + '</div></div>';
  html += '<div id="ficheV2-accords-menu" class="menu-liste">' + menuAccordsHtmlV2('ficheV2-accord', accordsActuels) + '</div>';

  var aime = wine.Racheter || '';
  html += '<div class="colonnes-controle">' +
            '<div class="colonne-controle">' +
              '<span class="libelle">Racheter ?</span>' +
              '<div class="colonne-ronds">' +
                '<div id="ficheV2-aime-oui" class="cercle cercle-choix' + (aime === 'Oui' ? ' actif' : '') + '" onclick="setAimeV2(\'Oui\')">✓</div>' +
                '<div id="ficheV2-aime-non" class="cercle cercle-choix' + (aime === 'Non' ? ' actif' : '') + '" onclick="setAimeV2(\'Non\')">✗</div>' +
              '</div>' +
            '</div>' +
            '<div class="colonne-controle">' +
              '<span class="libelle">Essentiel ?</span>' +
              '<div class="colonne-ronds">' +
                '<div id="ficheV2-panier" class="cercle' + (wine.Panier === 'Oui' ? ' actif' : '') + '" onclick="basculerEssentielV2()">' + (wine.Panier === 'Oui' ? '✓' : '') + '</div>' +
              '</div>' +
            '</div>' +
            '<div class="colonne-controle">' +
              '<span class="libelle">Vin favori Cépage ?</span>' +
              '<div class="colonne-ronds">' +
                '<div id="ficheV2-favori" class="cercle' + (wine.Favori === 'Oui' ? ' actif' : '') + '" onclick="toggleFavoriV2()">' + (wine.Favori === 'Oui' ? '✓' : '') + '</div>' +
              '</div>' +
            '</div>' +
          '</div>';

  html += ligne('Divers', wine.Divers);
  html += '</div>';

  // === NOTES : HISTORIQUE ===
  html += '<div class="section" id="ficheV2-plats-section">';
  html += '<div class="ligne-ajout"><h3 class="titre-2">Historique</h3><div class="cercle" onclick="ouvrirHistoAjoutDepuisFicheV2()">+</div></div>';
  html += '<div id="ficheV2-plats"></div>';
  html += '</div>';

  // === ACCORDS SELON… ===
  html += '<div class="section">';
  html += '<h3 class="titre-2">Accords selon…</h3>';
  html += '<div class="menu-liste ouvert">';
  html += '<div class="item-liste" id="ficheV2-selon-som-titre" onclick="basculerVoletsV2(\'ficheV2-selon-\', \'som\')">Les sommeliers</div>';
  html += '<div id="ficheV2-selon-som" style="display:none;">';
  html += '<div id="ficheV2-suggestions"></div>';
  html += '<div class="ligne-ajout"><div class="cercle" onclick="ouvrirSuggestionV2(\'' + (wine['Code SAQ'] || '').toString().trim() + '\', \'fiche\')">+</div></div>';
  html += '</div>';
  html += '<div class="item-liste" id="ficheV2-selon-cb-titre" onclick="basculerVoletsV2(\'ficheV2-selon-\', \'cb\')">Curieux Bégin</div>';
  html += '<div id="ficheV2-selon-cb" style="display:none;"></div>';
  html += '<div class="item-liste" id="ficheV2-selon-chartier-titre" onclick="basculerVoletsV2(\'ficheV2-selon-\', \'chartier\')">Chartier</div>';
  html += '<div id="ficheV2-selon-chartier" style="display:none;"><div class="texte-secondaire">En développement</div></div>';
  html += '<div class="item-liste" id="ficheV2-selon-saq-titre" onclick="basculerVoletsV2(\'ficheV2-selon-\', \'saq\')">SAQ</div>';
  html += '<div id="ficheV2-selon-saq" style="display:none;"><div id="ficheV2-recettes"></div></div>';
  html += '</div>';
  html += '</div>';

// === INVENTAIRE (lecture seule) ===
  var bottlesActives = bottles.filter(function(b) { return b.statut !== 'Bu' && b.statut !== 'Sorti' && b.statut !== 'Suggestion'; });
  html += '<div class="section">';
  html += '<h3 class="titre-2">Inventaire</h3>';
  if (bottlesActives.length === 0) {
    html += '<div class="texte-secondaire">Aucune bouteille en inventaire</div>';
  } else {
    var emplacements = bottlesActives.map(function(b) {
      var range = !!(b.meuble && b.rangee && b.espace);
      return {
        range: range,
        texte: emplacementV2(b.meuble, b.rangee, b.espace),
        meuble: b.meuble || '',
        rangee: parseInt(b.rangee) || 0,
        espace: parseInt(b.espace) || 0
      };
    });
    emplacements.sort(function(a, b) {
      if (a.range !== b.range) return a.range ? -1 : 1;
      if (a.meuble !== b.meuble) return a.meuble.localeCompare(b.meuble);
      if (a.rangee !== b.rangee) return a.rangee - b.rangee;
      return a.espace - b.espace;
    });
    html += '<div class="ligne-info">' + emplacements.map(function(e) { return e.texte; }).join(' · ') + '</div>';
  }
  html += '</div>';

  if (wine['Photo URL']) {
    html += '<div class="photo"><img src="' + wine['Photo URL'] + '" alt="" loading="lazy" onclick="ouvrirPhotoV2(\'' + wine['Photo URL'] + '\')" onerror="photoRateeV2(this, true)"></div>';
  }

  html += '<div class="roundel" onclick="ouvrirActionDepuisFicheV2()"><span class="roundel-anneau"></span><span class="roundel-barre">ACTION</span></div>';

  if (wine['Code SAQ']) {
    html += '<div class="roundel" onclick="trouverCeVinV2()"><span class="roundel-anneau"></span><span class="roundel-barre">OÙ LE TROUVER</span></div>';
    html += '<div id="ficheV2-succursales"></div>';
  }


  document.getElementById('ficheV2-corps').innerHTML = html;
  chargerPlatsV2(CURRENT_WINE_CODEBARRE);
  chargerSuggestionsFicheV2(wine['Code SAQ']);
  chargerRecettesFicheV2(wine.Famille);
  chargerChartierFicheV2(wine);
  chargerCurieuxBeginFicheV2(wine);
  verifierPrixV2(CURRENT_WINE_CODEBARRE, wine['Code SAQ']);
}

var ALL_RECETTES = null;
var ALL_CURIEUXBEGIN = null;

// Normalise un code de famille : ignore les zéros de tête (Sheets écrit "009" comme le nombre 9)
function normFamilleV2(f) {
  var s = (f == null ? '' : f).toString().trim();
  return /^\d+$/.test(s) ? String(parseInt(s, 10)) : s;
}

function recettesDeLaFamilleV2(famille) {
  var fam = normFamilleV2(famille);
  if (!fam) return [];
  return (ALL_RECETTES || []).filter(function(r) {
    return (r.familles || []).some(function(x) { return normFamilleV2(x) === fam; });
  });
}

var RECETTES_FICHE_V2 = [];

// Accordéon des types de plats — un seul ouvert, titres cliquables vers saq.com
function basculerPlatFicheV2(i, type) {
  var conteneur = document.getElementById('ficheV2-recettes');
  if (!conteneur) return;
  var cible = document.getElementById('ficheV2-rec-' + i);
  var ouvrir = cible && cible.style.display === 'none';
  Array.prototype.forEach.call(conteneur.querySelectorAll('[id^="ficheV2-rec-"]'), function(v) { v.style.display = 'none'; });
  Array.prototype.forEach.call(conteneur.querySelectorAll('[id^="ficheV2-typ-"]'), function(t) { t.classList.remove('actif'); });
  if (!ouvrir) return;
  cible.innerHTML = RECETTES_FICHE_V2.filter(function(r) {
    return (r.typesPlats || []).indexOf(type) !== -1;
  }).map(function(r) {
    return { nom: decodeHTML(r.nom || ''), sku: (r.sku || '').toString() };
  }).filter(function(r) { return r.nom && r.sku; })
    .sort(function(a, b) { return a.nom.localeCompare(b.nom); })
    .map(function(r) {
      var skuEsc = r.sku.replace(/'/g, "\\'");
      return '<div class="item-liste accordeon-2 choix-placement">' +
               '<span class="corriger-nom" onclick="window.open(\'https://www.saq.com/fr/' + r.sku + '\', \'_blank\')">' + r.nom + '</span>' +
               '<span class="corriger-crayon" onclick="event.stopPropagation();ouvrirApresTap(function(){ouvrirCorrigerRecetteV2(\'' + skuEsc + '\')})">✎</span>' +
             '</div>';
    }).join('');
  cible.style.display = '';
  var titre = document.getElementById('ficheV2-typ-' + i);
  if (titre) titre.classList.add('actif');
}

function chargerRecettesFicheV2(famille) {
  var fam = (famille || '').toString().trim();
  var conteneur = document.getElementById('ficheV2-recettes');
  if (!conteneur) return;
  RECETTES_FICHE_V2 = [];
  if (!fam) { conteneur.innerHTML = '<div class="texte-secondaire">Aucun accord SAQ</div>'; return; }

  function rendre() {
    RECETTES_FICHE_V2 = recettesDeLaFamilleV2(fam);
    if (!RECETTES_FICHE_V2.length) { conteneur.innerHTML = '<div class="texte-secondaire">Aucune recette</div>'; return; }
    conteneur.innerHTML = comptesRecettesV2(RECETTES_FICHE_V2, 'typesPlats', true).map(function(x, i) {
      var esc = x.valeur.replace(/'/g, "\\'");
      return '<div class="item-liste accordeon-1" id="ficheV2-typ-' + i + '" onclick="basculerPlatFicheV2(' + i + ', \'' + esc + '\')">' + decodeHTML(x.valeur) + ' (' + x.compte + ')</div>' +
             '<div id="ficheV2-rec-' + i + '" style="display:none;"></div>';
    }).join('');
  }

  if (ALL_RECETTES) { rendre(); return; }
  appelBackend('getRecettes', {}, { spinner: '' }).then(function(data) {
    ALL_RECETTES = data || [];
    rendre();
  }).catch(journaliserV2('Recettes SAQ de la fiche'));
}

// ==================== Corriger une recette SAQ (depuis la fiche) ====================
var corrigerRecetteV2Etat = null; // { sku, typesPlats:[], ingredients:[] } — copie de travail

// Valeurs déjà connues d'un champ (types de plats / ingrédients), toutes recettes confondues
function valeursConnuesRecettesV2(champ) {
  var set = {};
  (ALL_RECETTES || []).forEach(function(r) { (r[champ] || []).forEach(function(v) { set[v] = true; }); });
  return Object.keys(set).sort(function(a, b) { return a.localeCompare(b); });
}

function ouvrirCorrigerRecetteV2(sku) {
  var r = (ALL_RECETTES || []).filter(function(x) { return (x.sku || '').toString() === sku.toString(); })[0];
  if (!r) { afficherMessage('Recette introuvable'); return; }
  corrigerRecetteV2Etat = { sku: r.sku.toString(), typesPlats: (r.typesPlats || []).slice(), ingredients: (r.ingredients || []).slice() };
  PASTILLES_V2.corrigerRecetteV2 = { valeurs: corrigerRecetteV2Etat, connues: valeursConnuesRecettesV2, champs: ['typesPlats', 'ingredients'] };
  document.getElementById('corrigerRecetteV2-nom').value = decodeHTML(r.nom || '');
  ['typesPlats', 'ingredients'].forEach(function(champ) {
    var menu = document.getElementById('corrigerRecetteV2-' + champ + '-menu');
    menu.classList.remove('ouvert'); menu.innerHTML = '';
    rendrePastillesV2('corrigerRecetteV2', champ);
  });
  montrerPageV2('corrigerRecetteV2Overlay');
}

function fermerCorrigerRecetteV2() {
  document.getElementById('corrigerRecetteV2Overlay').style.display = 'none';
  corrigerRecetteV2Etat = null;
}

// ==================== Pastilles à choisir (réutilisable) ====================
// Des valeurs en pastilles (toucher = retirer, ✗) + « + Ajouter… » : un menu des valeurs connues et une case
// « Nouveau… ». Sert au correcteur de recettes SAQ et aux notes d'accord. PASTILLES_V2[prefixe] =
// { valeurs: { champ: [] }, connues: function(champ) → [], champs: [] } ; ids : <prefixe>-<champ>-chips / -menu / -nouveau.
var PASTILLES_V2 = {};

function rendrePastillesV2(prefixe, champ) {
  var div = document.getElementById(prefixe + '-' + champ + '-chips');
  var p = PASTILLES_V2[prefixe];
  var vals = p ? p.valeurs[champ] : [];
  if (!vals.length) { div.innerHTML = '<div class="texte-secondaire">Aucun</div>'; return; }
  div.innerHTML = vals.map(function(v) {
    var esc = v.replace(/'/g, "\\'");
    return '<div class="item-liste" onclick="retirerPastilleV2(\'' + prefixe + '\', \'' + champ + '\', \'' + esc + '\')">' + decodeHTML(v) + '<span class="fav-x">✗</span></div>';
  }).join('');
}

function retirerPastilleV2(prefixe, champ, valeur) {
  var p = PASTILLES_V2[prefixe];
  if (!p) return;
  p.valeurs[champ] = p.valeurs[champ].filter(function(v) { return v !== valeur; });
  rendrePastillesV2(prefixe, champ);
}

function basculerAjoutPastilleV2(prefixe, champ) {
  var p = PASTILLES_V2[prefixe];
  if (!p) return;
  var menu = document.getElementById(prefixe + '-' + champ + '-menu');
  var etaitOuvert = menu.classList.contains('ouvert');
  p.champs.forEach(function(k) {
    var m = document.getElementById(prefixe + '-' + k + '-menu');
    m.classList.remove('ouvert'); m.innerHTML = '';
  });
  if (etaitOuvert) return;
  var deja = {};
  p.valeurs[champ].forEach(function(v) { deja[normaliserRechercheV2(v)] = true; });
  var html = '<input type="text" id="' + prefixe + '-' + champ + '-nouveau" class="champ-saisie" placeholder="Nouveau…" onkeydown="if(event.key===\'Enter\'){event.preventDefault();ajouterNouvellePastilleV2(\'' + prefixe + '\', \'' + champ + '\');}">';
  html += p.connues(champ).filter(function(v) { return !deja[normaliserRechercheV2(v)]; }).map(function(v) {
    var esc = v.replace(/'/g, "\\'");
    return '<div class="item-liste" onclick="ajouterPastilleV2(\'' + prefixe + '\', \'' + champ + '\', \'' + esc + '\')">' + decodeHTML(v) + '</div>';
  }).join('');
  menu.innerHTML = html;
  menu.classList.add('ouvert');
}

function ajouterPastilleV2(prefixe, champ, valeur) {
  var p = PASTILLES_V2[prefixe];
  if (!p) return;
  var k = normaliserRechercheV2(valeur);
  if (!p.valeurs[champ].some(function(v) { return normaliserRechercheV2(v) === k; })) p.valeurs[champ].push(valeur);
  var menu = document.getElementById(prefixe + '-' + champ + '-menu');
  menu.classList.remove('ouvert'); menu.innerHTML = '';
  rendrePastillesV2(prefixe, champ);
}

function ajouterNouvellePastilleV2(prefixe, champ) {
  var inp = document.getElementById(prefixe + '-' + champ + '-nouveau');
  if (!inp) return;
  var v = (inp.value || '').trim();
  if (v) ajouterPastilleV2(prefixe, champ, v);
}

function sauverCorrigerRecetteV2() {
  if (!corrigerRecetteV2Etat) return;
  var etat = corrigerRecetteV2Etat;
  var nom = (document.getElementById('corrigerRecetteV2-nom').value || '').trim();
  appelBackend('corrigerRecetteSAQ', {
    sku: etat.sku, nom: nom,
    typesPlats: etat.typesPlats.join(';;'),
    ingredients: etat.ingredients.join(';;')
  }, { spinner: 'Enregistrement' }).then(function(res) {
    if (!res || res.success === false || res.error) { messageErreurV2((res && (res.message || res.error)) ? (res.message || res.error) : 'Correction refusée'); return undefined; }
    return appelBackend('getRecettes', {}, { spinner: 'Enregistrement' });
  }).then(function(data) {
    if (data === undefined) return; // échec déjà signalé
    ALL_RECETTES = data || [];
    fermerCorrigerRecetteV2();
    if (CURRENT_WINE_DATA) chargerRecettesFicheV2(CURRENT_WINE_DATA.Famille);
    afficherMessage('Recette corrigée');
  }).catch(signalerErreurV2);
}

// ==================== Selon Chartier — bloc de la fiche (9a) ====================
var CHARTIER_FICHE_V2 = {};

// aliments (+ nuance) d'un cépage, depuis ALL_ACCORDS → map (aliment normalisé → {aliment, nuance})
function alimentsCepageChartierV2(cepage) {
  var out = {};
  (ALL_ACCORDS || []).forEach(function(a) {
    if (a.aliment && memeCepageV2(a.cepage, cepage)) {
      var k = normaliserRechercheV2(a.aliment);
      if (!out[k]) out[k] = { aliment: a.aliment, nuance: a.nuance || '' };
    }
  });
  return out;
}

// catégorie d'un aliment (recherche inverse dans CATEGORIES_CHARTIER_V2), défaut 'autres'
function categorieAlimentChartierV2(aliment) {
  var k = normaliserRechercheV2(aliment);
  var trouve = 'autres';
  Object.keys(CATEGORIES_CHARTIER_V2).forEach(function(cle) {
    if (CATEGORIES_CHARTIER_V2[cle].some(function(a) { return normaliserRechercheV2(a) === k; })) trouve = cle;
  });
  return trouve;
}

// Accordéon des catégories d'aliments — une seule ouverte
function basculerChartierCatFicheV2(cle) {
  var conteneur = document.getElementById('ficheV2-selon-chartier');
  if (!conteneur) return;
  var cible = document.getElementById('ficheV2-chapan-' + cle);
  var ouvrir = cible && cible.style.display === 'none';
  Array.prototype.forEach.call(conteneur.querySelectorAll('[id^="ficheV2-chapan-"]'), function(v) { v.style.display = 'none'; });
  Array.prototype.forEach.call(conteneur.querySelectorAll('[id^="ficheV2-chatit-"]'), function(t) { t.classList.remove('actif'); });
  if (!ouvrir) return;
  cible.innerHTML = (CHARTIER_FICHE_V2[cle] || []).slice().sort(function(a, b) { return a.aliment.localeCompare(b.aliment); }).map(function(x) {
    return '<div class="item-liste accordeon-2">' + x.aliment + (x.nuance ? ' <span class="texte-secondaire">— ' + x.nuance + '</span>' : '') + '</div>';
  }).join('');
  cible.style.display = '';
  var titre = document.getElementById('ficheV2-chatit-' + cle);
  if (titre) titre.classList.add('actif');
}

// Remplit « Accords selon… → Chartier » : aliments du/des cépage(s), en rubriques repliables
function chargerChartierFicheV2(wine) {
  var conteneur = document.getElementById('ficheV2-selon-chartier');
  if (!conteneur) return;
  CHARTIER_FICHE_V2 = {};
  var cepages = (wine['Cépage'] || wine.Cepage || '').toString().split(',').map(function(c) { return c.trim(); }).filter(Boolean);
  if (!cepages.length) { conteneur.innerHTML = '<div class="texte-secondaire">Aucun cépage</div>'; return; }

  function rendre() {
    var parCepage = cepages.map(function(c) { return alimentsCepageChartierV2(c); });
    var base, entete;
    if (cepages.length === 1) {
      base = parCepage[0];
      entete = annoterCepagesV2(cepages[0]);
    } else {
      var inter = {};
      Object.keys(parCepage[0]).forEach(function(k) {
        if (parCepage.every(function(m) { return m[k]; })) inter[k] = parCepage[0][k];
      });
      if (Object.keys(inter).length) {
        base = inter;
        entete = 'Communs à ' + annoterCepagesV2(cepages.join(', '));
      } else {
        base = parCepage[0];
        entete = 'Cépage dominant : ' + annoterCepagesV2(cepages[0]);
      }
    }
    var alims = Object.keys(base).map(function(k) { return base[k]; });
    if (!alims.length) { conteneur.innerHTML = '<div class="texte-secondaire">Aucun accord Chartier pour ce cépage</div>'; return; }
    CHARTIER_FICHE_V2 = {};
    alims.forEach(function(x) {
      var cat = categorieAlimentChartierV2(x.aliment);
      if (!CHARTIER_FICHE_V2[cat]) CHARTIER_FICHE_V2[cat] = [];
      CHARTIER_FICHE_V2[cat].push(x);
    });
    var html = '<div class="texte-secondaire">' + entete + '</div>';
    html += Object.keys(LIBELLES_CATEGORIES_CHARTIER_V2).filter(function(cle) {
      return CHARTIER_FICHE_V2[cle] && CHARTIER_FICHE_V2[cle].length;
    }).map(function(cle) {
      return '<div class="item-liste accordeon-1" id="ficheV2-chatit-' + cle + '" onclick="basculerChartierCatFicheV2(\'' + cle + '\')">' + LIBELLES_CATEGORIES_CHARTIER_V2[cle] + ' (' + CHARTIER_FICHE_V2[cle].length + ')</div>' +
             '<div id="ficheV2-chapan-' + cle + '" style="display:none;"></div>';
    }).join('');
    conteneur.innerHTML = html;
  }

  if (ALL_ACCORDS) { rendre(); return; }
  appelBackend('getChartier', {}, { spinner: '' }).then(function(data) {
    ALL_ACCORDS = data || [];
    rendre();
  }).catch(journaliserV2('Chartier de la fiche'));
}

// « Accords selon… → Curieux Bégin » : plats où ce vin a été proposé sur l'émission (match par Code SAQ)
function chargerCurieuxBeginFicheV2(wine) {
  var conteneur = document.getElementById('ficheV2-selon-cb');
  if (!conteneur) return;
  var codeSAQ = (wine['Code SAQ'] || wine.codeSAQ || '').toString().trim();
  function rendre() {
    if (!codeSAQ) { conteneur.innerHTML = '<div class="texte-secondaire">Aucun code SAQ</div>'; return; }
    var accords = (ALL_CURIEUXBEGIN || []).filter(function(a) { return (a.codeSAQ || '').toString().trim() === codeSAQ; });
    if (!accords.length) { conteneur.innerHTML = '<div class="texte-secondaire">Aucun accord Curieux Bégin</div>'; return; }
    conteneur.innerHTML = accords.map(function(a) { return cartePlatCurieuxBeginV2(a, 'Curieux Bégin'); }).join('');
  }
  if (ALL_CURIEUXBEGIN) { rendre(); return; }
  appelBackend('getCurieuxBegin', {}, { spinner: '' }).then(function(data) { ALL_CURIEUXBEGIN = data || []; rendre(); }).catch(journaliserV2('Curieux Bégin de la fiche'));
}

function chargerSuggestionsFicheV2(codeSAQ) {
  var conteneur = document.getElementById('ficheV2-suggestions');
  if (!conteneur) return;
  var saq = (codeSAQ || '').toString().trim();
  var items = (ALL_SUGGESTIONS || []).filter(function(s) { return s.codeSAQ === saq; });
  if (!items.length) { conteneur.innerHTML = '<div class="texte-secondaire">Aucune proposition</div>'; return; }
  var nom = decodeHTML((CURRENT_WINE_DATA && CURRENT_WINE_DATA.Nom) || '');
  conteneur.innerHTML = items.map(function(s) { return carteSuggestionV2(s, saq, nom, 'fiche'); }).join('');
}

function ouvrirActionDepuisFicheV2() {
  var code = CURRENT_WINE_CODEBARRE;
  if (!code) return;
  var result = wineResultDepuisMemoireV2(code);
  if (!result) { afficherMessage('Vin introuvable'); return; }
  FICHE_V2_ORIGINE = FICHE_V2_PROVENANCE;
  FICHE_V2_PROVENANCE = 'menuScan';
  naviguerV2(function() { ouvrirMenuActionV2(code, result); });
}

function toggleAccordV2(element) {
  element.classList.toggle('actif');
  var selectionnes = accordsChoisisV2('ficheV2-accord');
  var display = document.getElementById('ficheV2-accords-display');
  if (display) display.textContent = selectionnes.length ? selectionnes.join(', ') : 'Aucun';
  enregistrerChampFicheV2('Accords', selectionnes.join(', ')).catch(signalerErreurV2);
}

// Un champ du vin de la fiche : au serveur, puis dans la mémoire et la fiche en cours (rend la promesse)
// autres : d'autres champs du même vin, écrits dans le même appel ({ Racheter: 'Oui' })
function enregistrerChampFicheV2(champ, valeur, spinner, autres) {
  var maj = Object.assign({}, autres);
  maj[champ] = valeur;
  var data = { codebarre: CURRENT_WINE_CODEBARRE, field: champ, value: valeur };
  if (autres) data.autres = autres;
  return appelBackend('updateWineField', data, { spinner: spinner === undefined ? 'Sauvegarde' : spinner }).then(function() {
    majMemoireVinV2(CURRENT_WINE_CODEBARRE, maj);
    if (CURRENT_WINE_DATA) Object.assign(CURRENT_WINE_DATA, maj);
  });
}

// Un rond ✓ de la fiche (Panier, Favori) : il bascule et s'enregistre ; rend sa nouvelle valeur ('Oui' ou ''), null s'il manque.
// lies(valeur) : les autres champs qui suivent ce choix, écrits avec lui (null : aucun)
function basculerRondFicheV2(id, champ, lies) {
  var btn = document.getElementById(id);
  if (!btn) return null;
  var valeur = btn.classList.contains('actif') ? '' : 'Oui';
  btn.classList.toggle('actif', valeur === 'Oui');
  btn.textContent = valeur === 'Oui' ? '✓' : '';
  enregistrerChampFicheV2(champ, valeur, undefined, lies ? lies(valeur) : null).catch(signalerErreurV2);
  return valeur;
}

// « Essentiel ? » (champ Panier ; 20 déc. 2026) : un essentiel est à racheter — le cocher coche aussi « Racheter ✓ »
function basculerEssentielV2() {
  basculerRondFicheV2('ficheV2-panier', 'Panier', function(valeur) {
    var oui = document.getElementById('ficheV2-aime-oui');
    if (valeur !== 'Oui' || (oui && oui.classList.contains('actif'))) return null;
    montrerRachatFicheV2('Oui');
    return { Racheter: 'Oui' };
  });
}

function majMemoireVinV2(codebarre, champs) {
  var cb = (codebarre || '').toString().trim();
  (ALL_DATA || []).forEach(function(i) {
    if (memeCodeV2(i['Code-barres'], cb)) {
      Object.keys(champs).forEach(function(k) { i[k] = champs[k]; });
    }
  });
}
 
function montrerRachatFicheV2(value) {
  var oui = document.getElementById('ficheV2-aime-oui');
  var non = document.getElementById('ficheV2-aime-non');
  if (oui) oui.classList.toggle('actif', value === 'Oui');
  if (non) non.classList.toggle('actif', value === 'Non');
}

// « Racheter ✗ » décoche « Essentiel ? » (un essentiel est à racheter), dans le même appel
function setAimeV2(value) {
  montrerRachatFicheV2(value);
  var essentiel = document.getElementById('ficheV2-panier');
  var autres = null;
  if (value !== 'Oui' && essentiel && essentiel.classList.contains('actif')) {
    essentiel.classList.remove('actif');
    essentiel.textContent = '';
    autres = { Panier: '' };
  }
  enregistrerChampFicheV2('Racheter', value, undefined, autres).catch(signalerErreurV2);
}

// Le rond « Favori » de la fiche : même champ que « Vin pour cépage favori »
// du crayon ; l'étoile ★ des cépages suit sans recharger la fiche.
function toggleFavoriV2() {
  var newValue = basculerRondFicheV2('ficheV2-favori', 'Favori');
  if (newValue === null) return;
  var cep = document.getElementById('ficheV2-cepages');
  var etoile = document.getElementById('ficheV2-etoile-favori');
  if (newValue === 'Oui') {
    if (cep && !etoile) cep.insertAdjacentHTML('afterend', ' <span id="ficheV2-etoile-favori" class="etoile-favori actif">★</span>');
  } else if (etoile) {
    etoile.remove();
  }
}

// Garde TOUS les cépages affichés et ajoute le % de la SAQ là où il est disponible
// (ex. « Merlot, Cabernet » + bruts « Merlot 60 %... » → « Merlot 60 %, Cabernet »)
function fusionnerCepagesPourcentV2(actuel, bruts) {
  var liste = (actuel || '').split(',').map(function(c) { return c.trim(); }).filter(Boolean);
  if (!liste.length) return (bruts || '').toString();
  return liste.map(function(cep) {
    var re = new RegExp(cep.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*(\\d+)\\s*%');
    var m = (bruts || '').toString().match(re);
    return m ? (cep + ' ' + m[1] + ' %') : cep;
  }).join(', ');
}

// Section « Dégustation » : même rendu sur la fiche et en bas de la page du vin inconnu (portrait SAQ, même sans réseau).
// d : { 'Arômes', 'Acidité', 'Sucrosité', Corps, Bouche, Sucre, Alcool, Temperature, Bois }
function sectionDegustationV2(d) {
  function carte(libelle, valeur) {
    if (!valeur) return '';
    return '<div class="carte-info"><span class="libelle">' + libelle + '</span><span class="valeur">' + decodeHTML(valeur.toString()) + '</span></div>';
  }
  var html = '<div class="section">';
  html += '<h3 class="titre-2">Dégustation</h3>';
  if (d['Arômes']) html += '<div class="ligne-info"><span class="libelle">Arômes : </span>' + decodeHTML(d['Arômes'].toString()) + '</div>';
  var cartes = '';
  cartes += carte('Acidité', d['Acidité']);
  cartes += carte('Sucrosité', d['Sucrosité']);
  cartes += carte('Corps', d.Corps);
  cartes += carte('Bouche', d.Bouche);
  cartes += carte('Sucre', d.Sucre);
  cartes += carte('Alcool', d.Alcool);
  cartes += carte('Servir', (d.Temperature || '').toString().replace(/^De\s+/i, ''));
  cartes += carte('Bois', d.Bois);
  if (cartes) html += '<div class="grille-cartes">' + cartes + '</div>';
  return html + '</div>';
}

function verifierPrixV2(codebarre, codeSAQ) {
  if (!codebarre || !codeSAQ) return;
  appelBackend('verifierEtMettreAJourPrixSAQ', { codebarre: codebarre, codeSAQ: codeSAQ }, { spinner: '' }).then(function(res) {
    // la fiche montre encore ce vin ? (fermée, ou un autre vin ouvert entre-temps : seule la mémoire se met à jour)
    var memeFiche = memeCodeV2(CURRENT_WINE_CODEBARRE, codebarre);
    if (res && res.updated) {   // le prix régulier de la SAQ : affiché, et en mémoire (la Valeur de la cave le compte)
      majMemoireVinV2(codebarre, { Prix: res.nouveauPrix });
      if (res.historiquePrix && CONFIG) (CONFIG.historiquePrix = CONFIG.historiquePrix || {})[codeSAQ.toString().trim()] = res.historiquePrix;   // la flèche de la Liste d'achat
      if (memeFiche) {
        if (CURRENT_WINE_DATA) CURRENT_WINE_DATA.Prix = res.nouveauPrix;
        var el = document.getElementById('ficheV2-prix');
        if (el) el.textContent = montantV2(res.nouveauPrix);
        var av = document.getElementById('ficheV2-prix-avant');   // ses prix d'avant, à jour
        if (av) av.innerHTML = lignesPrixAvantV2({ 'Code SAQ': codeSAQ });
      }
    }
    if (res && res.cepages && memeFiche) {
      var elCep = document.getElementById('ficheV2-cepages');
      if (elCep) {
        elCep.dataset.cepages = fusionnerCepagesPourcentV2(elCep.dataset.cepages || elCep.textContent, res.cepages);
        elCep.textContent = annoterCepagesV2(elCep.dataset.cepages);
      }
    }
  }).catch(journaliserV2('Prix SAQ de la fiche'));
}

function chargerPlatsV2(codebarre) {
  var conteneur = document.getElementById('ficheV2-plats');
  if (!conteneur) return;

  function rendrePlats(historique) {
    var mets = histoVinFicheV2(historique);
    rendreRetraitsEditV2();   // le crayon ouvert : « Supprimer ce vin » attendait l'Historique
    if (mets.length === 0) { conteneur.innerHTML = ''; return; }
    mets.sort(platPlusRecentV2);
    var nom = decodeHTML((CURRENT_WINE_DATA && CURRENT_WINE_DATA.Nom) || '');
    var cartes = mets.map(function(m) { return carteMetHistoV2(m, nom, 'fiche'); }).join('');
    conteneur.innerHTML = cartes;
  }

  if (ALL_HISTORIQUE && ALL_HISTORIQUE.length) {
    rendrePlats(ALL_HISTORIQUE);
    return;
  }
  appelBackend('getHistorique', {}, { spinner: '' }).then(function(data) {
    ALL_HISTORIQUE = data || [];
    rendrePlats(ALL_HISTORIQUE);
  }).catch(journaliserV2('Plats de la fiche'));
}

// Le vin de la fiche : ses codes-barres (tous, plus celui qui a ouvert la fiche), ses bouteilles en cave (l'inventaire),
// ses lignes de l'Historique (n'importe lequel de ses codes : une vieille ligne garde toute la liste), ses achats (son code
// SAQ ou l'un de ses codes-barres) et le nombre de bouteilles achetées (une par jour quand la quantité n'est pas connue)
function codesVinFicheV2() { return codesBarresDuVinV2(CURRENT_WINE_DATA || {}).concat([CURRENT_WINE_CODEBARRE]); }
function bouteillesVinFicheV2() {
  var codes = codesVinFicheV2();
  return bouteillesEnCaveV2().filter(function(i) { return codes.some(function(k) { return memeCodeV2(i['Code-barres'], k); }); });
}
function histoVinFicheV2(historique) {
  var codes = codesVinFicheV2();
  return (historique || []).filter(function(h) {
    return (h.codebarre || '').toString().split(',').some(function(c) { return codes.some(function(k) { return memeCodeV2(c, k); }); });
  });
}
function achatsVinFicheV2(achats) {
  var saq = ((CURRENT_WINE_DATA || {})['Code SAQ'] || '').toString().trim(), codes = codesVinFicheV2();
  return achats.filter(function(a) { return (saq && memeCodeV2(a.codeSAQ, saq)) || codes.some(function(k) { return memeCodeV2(a.codebarre, k); }); });
}
function bouteillesAchatV2(a) { return parseInt(a.quantite, 10) || 1; }
function bouteillesAcheteesV2(achats) { return achats.reduce(function(s, a) { return s + bouteillesAchatV2(a); }, 0); }

// Jamais bu ni donné (« Supprimer ce vin ») : aucune ligne à l'Historique, et pas plus de bouteilles achetées que de bouteilles
// en cave (une bouteille retirée, ou donnée avant le 21 nov. 2026, n'y est plus). Sans l'Historique ou les achats en mémoire, on ne peut pas le dire : non.
function vinJamaisBuFicheV2() {
  if (!ALL_HISTORIQUE.length || !ALL_ACHATS) return false;
  return !histoVinFicheV2(ALL_HISTORIQUE).length && bouteillesAcheteesV2(achatsVinFicheV2(ALL_ACHATS)) <= bouteillesVinFicheV2().length;
}

// Les achats en mémoire (onglet Achats), lus au besoin — la fiche, le Profil. Un serveur sans la route répond { error } : une panne.
function achatsV2(spinner) {
  if (ALL_ACHATS) return Promise.resolve(ALL_ACHATS);
  return appelBackend('getAchats', {}, { spinner: spinner }).then(function(data) {
    if (!Array.isArray(data)) throw new Error((data && data.error) || 'Achats illisibles');
    return (ALL_ACHATS = data);
  });
}

var PHOTO_V2_MODE = 'fiche';
var PHOTO_V2_CB = null;

function ouvrirPhotoV2(url) {
  PHOTO_V2_MODE = 'fiche';
  var overlay = document.getElementById('photoV2Overlay');
  overlay.classList.remove('photo-ronde');
  var img = document.getElementById('photoV2-img');
  img.onerror = null;
  img.style.display = '';
  img.src = url;
  document.getElementById('photoV2-nom').style.display = 'none';
  var enteteFiche = document.getElementById('photoV2-entete');
  if (enteteFiche) enteteFiche.style.display = 'none';
  var empFiche = document.getElementById('photoV2-emplacement');
  if (empFiche) empFiche.style.display = 'none';
  var pg = document.querySelector('#photoV2Overlay .photo-grande');
  if (pg) pg.className = 'photo-grande';
  overlay.style.display = 'flex';
}

var PHOTO_V2_LISTE = null;
var PHOTO_V2_INDEX = -1;
var PHOTO_V2_TX = 0, PHOTO_V2_TY = 0, PHOTO_V2_GLISSE = false;

// La bouteille touchée se retrouve par sa clé (ligne et numéro) : par la ligne seule, deux bouteilles du même vin se
// confondaient et le glissement repartait de l'autre (28 nov. 2026, l'utilisateur)
function ouvrirPhotoEmpV2(cb, liste, cleBouteille) {
  var cible = (cb || '').toString().trim();
  var w = (ALL_DATA || []).filter(function(i) { return memeCodeV2(i['Code-barres'], cible); })[0];
  if (!w) return;
  PHOTO_V2_MODE = 'rond';
  PHOTO_V2_CB = cible;
  PHOTO_V2_LISTE = liste || null;
  PHOTO_V2_INDEX = -1;
  if (PHOTO_V2_LISTE) {
    PHOTO_V2_LISTE.forEach(function(b, i){ if (cleBouteilleV2(b) === String(cleBouteille)) PHOTO_V2_INDEX = i; });
  }
  var overlay = document.getElementById('photoV2Overlay');
  overlay.classList.add('photo-ronde');
  var img = document.getElementById('photoV2-img');
  var nom = document.getElementById('photoV2-nom');
  nom.textContent = decodeHTML((w.Nom || '—').toString());
  var entete = document.getElementById('photoV2-entete');
  if (entete) {
    var origine = [w.Pays, w.Region, w.Appellation].filter(Boolean).join(' · ');
    var lignes = [];
    if (origine) lignes.push(decodeHTML(origine.toString()));
    if (w.Cepage) lignes.push(annoterCepagesV2(w.Cepage));
    entete.innerHTML = '<h2 class="titre-1">' + decodeHTML((w.Nom || '—').toString()) + '</h2>' +
                       (lignes.length ? '<div class="texte-secondaire">' + lignes.join('<br>') + '</div>' : '');
    entete.style.display = '';
  }
  var photo = w['Photo URL'] || '';
  if (photo) {
    img.style.display = '';
    nom.style.display = 'none';
    img.onerror = function() { img.style.display = 'none'; nom.style.display = ''; };
    img.src = photo;
  } else {
    img.onerror = null;
    img.removeAttribute('src');
    img.style.display = 'none';
    nom.style.display = '';
  }
  var pg = document.querySelector('#photoV2Overlay .photo-grande');
  if (pg) pg.className = 'photo-grande ' + couleurClasseV2(w.Couleur);   // contour à la couleur du vin
  var emp = document.getElementById('photoV2-emplacement');
  if (emp) {
    var bc = (PHOTO_V2_LISTE && PHOTO_V2_INDEX >= 0) ? PHOTO_V2_LISTE[PHOTO_V2_INDEX] : null;
    if (bc) {
      emp.textContent = emplacementV2(bc.Meuble, bc.Rangee, bc.Espace);
      emp.style.display = '';
    } else {
      emp.style.display = 'none';
    }
  }
  overlay.style.display = 'flex';
}

function clicPhotoV2(event) {
  if (PHOTO_V2_MODE !== 'rond') return;
  event.stopPropagation();
  if (PHOTO_V2_GLISSE) { PHOTO_V2_GLISSE = false; return; }
  var cb = PHOTO_V2_CB;
  fermerPhotoV2();
  ouvrirApresTap(function() { ouvrirFicheV2(cb, 'emplacements'); });
}

// Glissement : gauche = suivante, droite = précédente, bute aux deux bouts
function glisserPhotoV2(sens) {
  if (PHOTO_V2_MODE !== 'rond' || !PHOTO_V2_LISTE || PHOTO_V2_INDEX < 0) return;
  var i = PHOTO_V2_INDEX + sens;
  if (i < 0 || i >= PHOTO_V2_LISTE.length) return;
  var b = PHOTO_V2_LISTE[i];
  ouvrirPhotoEmpV2((b['Code-barres'] || '').toString().trim(), PHOTO_V2_LISTE, cleBouteilleV2(b));
}

function brancherGlissementPhotoV2() {
  var zone = document.querySelector('#photoV2Overlay .photo-grande');
  if (!zone) return;
  zone.addEventListener('touchstart', function(ev){
    PHOTO_V2_GLISSE = false;
    if (!ev.touches || !ev.touches.length) return;
    PHOTO_V2_TX = ev.touches[0].clientX;
    PHOTO_V2_TY = ev.touches[0].clientY;
  }, { passive: true });
  zone.addEventListener('touchend', function(ev){
    if (PHOTO_V2_MODE !== 'rond') return;
    var t = ev.changedTouches && ev.changedTouches[0];
    if (!t) return;
    var dx = t.clientX - PHOTO_V2_TX;
    var dy = t.clientY - PHOTO_V2_TY;
    if (Math.abs(dx) < 50 || Math.abs(dx) <= Math.abs(dy)) return;
    PHOTO_V2_GLISSE = true;
    ev.preventDefault();
    ev.stopPropagation();
    glisserPhotoV2(dx < 0 ? 1 : -1);
  });
}
document.addEventListener('DOMContentLoaded', brancherGlissementPhotoV2);

function clicFondPhotoV2() {
  if (PHOTO_V2_MODE !== 'rond') return;
  fermerPhotoV2();
}

function fermerPhotoV2() {
  var overlay = document.getElementById('photoV2Overlay');
  overlay.style.display = 'none';
  overlay.classList.remove('photo-ronde');
  PHOTO_V2_MODE = 'fiche';
  PHOTO_V2_CB = null;
}

function fermerFicheV2() {
  document.getElementById('ficheV2Overlay').style.display = 'none';
  var panneauV2 = document.querySelector('#ficheV2Overlay .modal-v2-content');
  if (panneauV2) panneauV2.classList.remove('vin-rouge', 'vin-blanc', 'vin-rose', 'vin-bulles', 'vin-spiritueux');
  // Fiche ouverte depuis une page, puis son menu d'action : on revient à cette page
  if (FICHE_V2_PROVENANCE === 'menuScan' && FICHE_V2_ORIGINE) {
    FICHE_V2_PROVENANCE = FICHE_V2_ORIGINE;
    FICHE_V2_ORIGINE = null;
  }
  // La page d'où vient la fiche revient là où on était rendu dans sa liste (revenirPageV2), filtres gardés
  if (FICHE_V2_PROVENANCE === 'menuScan' && menuActionV2Context) {
    ouvrirMenuActionV2(menuActionV2Context.code, menuActionV2Context.wineResult);
  } else if (FICHE_V2_PROVENANCE === 'comparable') {
    // fiche d'un vin de Comparables : retour au menu d'action du vin scanné
    if (menuActionV2Context) ouvrirMenuActionV2(menuActionV2Context.code, menuActionV2Context.wineResult);
  } else if (FICHE_V2_PROVENANCE === 'cave') {
    revenirPageV2('caveV2Container', appliquerFiltresCaveV2);
  } else if (FICHE_V2_PROVENANCE === 'achat') {
    revenirPageV2('achatV2Container', appliquerFiltresAchatV2);
  } else if (FICHE_V2_PROVENANCE === 'histo') {
    // historique vidé entre-temps (bouton Données) : il se recharge, depuis le haut
    if (ALL_HISTORIQUE && ALL_HISTORIQUE.length) revenirPageV2('histoV2Container', PANNEAUX_V2.histo.rafraichir);
    else ouvrirHistoV2();
  } else if (FICHE_V2_PROVENANCE === 'histoachats') {
    // achats vidés entre-temps (une bouteille entrée en trop retirée, « Supprimer ce vin ») : ils se relisent, à la même place
    achatsV2(' ').then(function() { revenirPageV2('histoAchatsV2Container', afficherHistoAchatsV2); })
      .catch(function(err) { retourAccueilV2('Achats : ' + causeV2(err)); });
  } else if (FICHE_V2_PROVENANCE === 'recherche') {
    revenirPageV2('rechercheV2Container', lancerRechercheV2);
  } else if (FICHE_V2_PROVENANCE === 'empliste' || FICHE_V2_PROVENANCE === 'emplacements') {
    revenirPageV2('empV2Container', rendreEmpV2);
  } else if (FICHE_V2_PROVENANCE === 'sanscepage') {
    revenirPageV2('sansCepageV2Container', afficherCartesSansCepageV2);
  } else if (FICHE_V2_PROVENANCE === 'valeur') {
    revenirPageV2('valeurV2Container', afficherValeurV2);
  } else if (FICHE_V2_PROVENANCE === 'suggestions') {
    revenirPageV2('suggestionsV2Container', afficherSuggestionsV2);
  } else if (FICHE_V2_PROVENANCE === 'accords') {
    revenirPageV2('chartierV2Container', PANNEAUX_V2.chartier.rafraichir);
  } else if (FICHE_V2_PROVENANCE === 'selonsaq') {
    revenirPageV2('selonSaqV2Container', calculerSelonSaqV2);
  } else if (FICHE_V2_PROVENANCE === 'curieuxbegin') {
    revenirPageV2('curieuxBeginV2Container', chargerCurieuxBeginV2);
  } else if (FICHE_V2_PROVENANCE === 'notes') {
    revenirPageV2('notesV2Container', afficherNotesV2);
  } else if (FICHE_V2_PROVENANCE === 'remplacant') {
    revenirPageV2('remplacantV2Container', redessinerRemplacantV2);
  }

  FICHE_V2_PROVENANCE = null;
}

function trouverCeVinV2() {
  var codeSAQ = CURRENT_WINE_DATA ? CURRENT_WINE_DATA['Code SAQ'] : '';
  var div = document.getElementById('ficheV2-succursales');
  if (!codeSAQ || !div) return;
  div.innerHTML = '<div class="texte-secondaire">Localisation en cours…</div>';

  function chercher(lat, lng) {
    appelBackend('getSuccursalesDisponibles', { codeSAQ: codeSAQ, lat: lat, lng: lng }, { spinner: 'Recherche succursales' }).then(function(succursales) {
      var dispo = (succursales || []).filter(function(s) { return s.quantite > 0; });
      if (dispo.length === 0) { div.innerHTML = '<div class="texte-secondaire">Aucune succursale avec stock</div>'; return; }
      div.innerHTML = dispo.slice(0, 10).map(function(s) {
        var sousInfo = [s.adresse, s.ville].filter(Boolean).join(', ');
        var droite = [s.quantite + ' btl', s.distance].filter(Boolean).join('<br>');
        var adresseMaps = encodeURIComponent([s.adresse, s.ville, 'QC'].filter(Boolean).join(', '));
        return carteV2({ onclick: 'window.open(\'https://maps.apple.com/?daddr=' + adresseMaps + '\', \'_blank\')', titre: s.nom, sous: sousInfo, droite: droite });
      }).join('');
    }).catch(function(err) { div.innerHTML = '<div class="texte-secondaire">Erreur : ' + err + '</div>'; });
  }

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      function(pos) { chercher(pos.coords.latitude, pos.coords.longitude); },
      function() { chercher(null, null); }
    );
  } else {
    chercher(null, null);
  }
}

// ==================== NOTES DU SOMMELIER ====================
function editerNotesSommelierV2() {
  var disp = document.getElementById('ficheV2-notes-display');
  if (!disp) return;
  var valeur = (CURRENT_WINE_DATA && CURRENT_WINE_DATA['Notes temporaires']) ? decodeHTML(CURRENT_WINE_DATA['Notes temporaires'].toString()) : '';
  disp.outerHTML = '<textarea id="ficheV2-notes-champ" class="champ-saisie"></textarea>';
  var champ = document.getElementById('ficheV2-notes-champ');
  champ.value = valeur;
  champ.onblur = sauverNotesSommelierV2;
  champ.focus();
}

function remettreNotesDisplayV2() {
  var champ = document.getElementById('ficheV2-notes-champ');
  if (!champ) return;
  var valeur = (CURRENT_WINE_DATA && CURRENT_WINE_DATA['Notes temporaires']) ? decodeHTML(CURRENT_WINE_DATA['Notes temporaires'].toString()) : '';
  champ.onblur = null;   // retirer le champ le ferait « quitter » : pas de 2e sauvegarde
  champ.outerHTML = '<div id="ficheV2-notes-display" class="champ-cliquable" onclick="editerNotesSommelierV2()">' + (valeur || 'Aucune') + '</div>';
}

function sauverNotesSommelierV2() {
  var champ = document.getElementById('ficheV2-notes-champ');
  if (!champ) return;
  var valeur = champ.value.trim();
  var avant = ((CURRENT_WINE_DATA && CURRENT_WINE_DATA['Notes temporaires']) ? decodeHTML(CURRENT_WINE_DATA['Notes temporaires'].toString()) : '').trim();
  if (valeur === avant) { remettreNotesDisplayV2(); return; }
  enregistrerChampFicheV2('Notes temporaires', valeur, '').then(function() {
    remettreNotesDisplayV2();
    afficherMessage('Note sauvegardée');
  }).catch(signalerErreurV2);
}

// ==================== ÉDITION FICHE V2 ====================
var EDIT_FICHE_V2_CHAMPS = [
  ['Nom', 'nom', 'Nom'],
  ['Code SAQ', 'codesaq', 'Code SAQ'],
  ['Couleur', 'couleur', 'Couleur'],
  ['Prix', 'prix', 'Prix'],
  ['Pays', 'pays', 'Pays'],
  ['Région', 'region', 'Region'],
  ['Appellation', 'appellation', 'Appellation'],
  ['Cépages', 'cepage', 'Cepage'],
  ['Désignation', 'designation', 'Designation'],
  ['Classification', 'classification', 'Classification'],
  ['Particularité', 'particularite', 'Particularité'],
  ['Producteur', 'producteur', 'Producteur'],
  ['Agent promo', 'agent', 'Agent promo'],
  ['Arômes', 'aromes', 'Arômes'],
  ['Acidité', 'acidite', 'Acidité'],
  ['Sucrosité', 'sucrosite', 'Sucrosité'],
  ['Corps', 'corps', 'Corps'],
  ['Bouche', 'bouche', 'Bouche'],
  ['Sucre', 'sucre', 'Sucre'],
  ['Alcool', 'alcool', 'Alcool'],
  ['Servir', 'temperature', 'Temperature'],
  ['Pastille', 'pastille', 'Pastille gout'],
  ['Bois', 'bois', 'Bois'],
  ['Description', 'description', 'Description'],

  ['Notes du sommelier', 'notestemp', 'Notes temporaires'],
  ['Divers', 'divers', 'Divers'],
  ['Photo', 'photo', 'Photo URL']
];

// Les champs du crayon qui se choisissent dans une liste (3 nov. 2026, l'utilisateur) : une faute de frappe y créerait un
// faux « nouveau » (Tri, filtres, Profil). fermee : cette liste seulement ; sinon les valeurs de la cave, puis « + Nouveau… ».
// parPays : les valeurs des vins du pays choisi plus haut. vide : le choix « sans valeur » (son libellé).
// coches : une liste à cocher (les Cépages, 3 nov. : ceux de la cave de la couleur choisie plus haut, sans les %).
var LISTES_EDIT_V2 = {
  couleur: { fermee: function() { return COULEURS_V2; } },
  cepage: { coches: true, vide: 'Aucun' },
  pastille: { fermee: function() { return PASTILLES_SAQ_V2.slice().sort(function(a, b) { return a.localeCompare(b); }); }, vide: 'Aucune' },
  pays: { vide: 'Aucun' }, region: { parPays: true, vide: 'Aucune' }, appellation: { parPays: true, vide: 'Aucune' },
  acidite: { vide: 'Aucune' }, sucrosite: { vide: 'Aucune' }, corps: { vide: 'Aucun' }, bouche: { vide: 'Aucune' }, bois: { vide: 'Aucun' },
  designation: { vide: 'Aucune' }, classification: { vide: 'Aucune' }, particularite: { vide: 'Aucune' }
};
// La valeur d'un champ du crayon : la liste (data-valeur) ou la case
function valeurEditV2(champ) {
  var d = document.getElementById('editV2-' + champ + '-display');
  if (d) return d.getAttribute('data-valeur') || '';
  var el = document.getElementById('editV2-' + champ);
  return el ? el.value : '';
}
// Les choix d'une liste du crayon : la liste fermée, ou les valeurs de la cave (du pays choisi, pour parPays)
function valeursEditV2(champ) {
  var l = LISTES_EDIT_V2[champ];
  if (l.fermee) return l.fermee();
  if (l.coches) {   // les cépages : ceux des vins de la couleur choisie (toutes si elle est inconnue), le nom commun une fois
    var coul = valeurEditV2('couleur'), noms = [];
    (ALL_DATA || []).forEach(function(i) {
      if (!couleurConnueV2(coul) || couleurClasseV2(i.Couleur) === couleurClasseV2(coul)) noms = noms.concat(cepagesDuTexteV2(i.Cepage));
    });
    return menuCepagesV2(noms);
  }
  var cle = EDIT_FICHE_V2_CHAMPS.filter(function(c) { return c[1] === champ; })[0][2];
  var pays = l.parPays ? valeurEditV2('pays') : '';
  var base = (ALL_DATA || []).filter(function(i) { return !pays || memeTexteV2(decodeHTML(i.Pays || ''), pays); });
  return valeursUniquesV2(base.map(function(i) { return { v: decodeHTML((i[cle] || '').toString()) }; }), 'v');
}
function majListeEditV2(champ, valeur) {
  var d = document.getElementById('editV2-' + champ + '-display');
  d.setAttribute('data-valeur', valeur);
  d.textContent = (LISTES_EDIT_V2[champ].coches ? cepagesDuTexteV2(valeur).join(', ') : valeur) || LISTES_EDIT_V2[champ].vide || '';
}
// « + Nouveau… » au bas d'une liste qui n'est pas fermée
function nouveauListeEditV2Html(champ) {
  return '<div class="item-liste" id="editV2-' + champ + '-ajouter" onclick="ouvrirChampAjoutV2(\'editV2-' + champ + '\', \'Nouvelle valeur\', function() { confirmerAjoutListeEditV2(\'' + champ + '\'); })">+ Nouveau…</div>';
}
// La liste à cocher : les cochés en tête, dans leur ordre (le premier = le principal), puis les autres
function remplirCochesEditV2(champ) {
  var choisis = cepagesDuTexteV2(valeurEditV2(champ));
  var ligne = function(v, coche) { return ligneChoixPlacementV2(v, 'cocherListeEditV2(\'' + champ + '\', \'' + String(v).replace(/'/g, "\\'").replace(/"/g, '&quot;') + '\')', coche); };
  document.getElementById('editV2-' + champ + '-menu').innerHTML = (choisis.length ? '' : choixVivinoHtmlV2()) + choisis.map(function(v) { return ligne(v, true); }).join('') +
    valeursEditV2(champ).filter(function(v) { return !choisis.some(function(c) { return memeCepageV2(c, v); }); }).map(function(v) { return ligne(v, false); }).join('') +
    nouveauListeEditV2Html(champ);
}
// Cocher ajoute à la fin, décocher enlève (seulement : ne fait qu'ajouter) ; le champ est alors réécrit sans les %
function cocherListeEditV2(champ, nom, seulement) {
  var noms = cepagesDuTexteV2(valeurEditV2(champ));
  var i = noms.map(function(n) { return memeCepageV2(n, nom); }).indexOf(true);
  if (i === -1) noms.push(nom); else if (!seulement) noms.splice(i, 1);
  majListeEditV2(champ, noms.join(', '));
  remplirCochesEditV2(champ);
}
// ===== Un vin sans cépage : Vivino, puis la capture (24 déc. 2026, l'utilisateur ; sur aperçu : « 3 », dans la liste) =====
// Vivino refuse les robots : c'est lui qui y va et qui prend la capture d'écran ; Dionysos la lit (la lecture de la facture)
// et coche. Les deux choix sont en tête de la liste tant qu'aucun cépage n'est coché ; rien ne s'écrit avant « Enregistrer ».
function choixVivinoHtmlV2() {
  return '<div class="item-liste" onclick="chercherVivinoV2()">Chercher sur Vivino</div>' +
    '<div class="item-liste" onclick="document.getElementById(\'editV2-capture\').click()">Lire la capture</div>' +
    '<input type="file" id="editV2-capture" accept="image/*" style="display:none;" onchange="lireCaptureCepagesV2(this)">';
}
// Une recherche internet (Qwant, son navigateur) du nom complet et de « vivino » : la recherche de Vivino même donnait « page
// inexistante » (24 déc. 2026, l'utilisateur). Le nom est aussi copié
function chercherVivinoV2() {
  var nom = valeurEditV2('nom').trim();
  if (navigator.clipboard) navigator.clipboard.writeText(nom).catch(journaliserV2('Copier le nom du vin'));
  window.open('https://www.qwant.com/?q=' + encodeURIComponent(nom + ' vivino'), '_blank');
}
function lireCaptureCepagesV2(input) {
  var fichier = input.files && input.files[0], cb = CURRENT_WINE_CODEBARRE;
  if (!fichier) return;
  input.value = '';   // la même capture peut être rechoisie
  imageJpegV2(fichier).then(function(base64) {
    return appelBackend('extraireRecuSAQ', { image: base64 }, { spinner: 'Lecture de la capture', timeout: 60000 });
  }).then(function(res) {
    verifierReponseV2(res);
    if (cb !== CURRENT_WINE_CODEBARRE || document.getElementById('editFicheV2Overlay').style.display === 'none') return;
    var noms = cepagesDeCaptureV2(res && res.texte);
    if (!noms.length) { afficherMessage('Aucun cépage lu sur la capture'); return; }
    noms.forEach(function(n) { cocherListeEditV2('cepage', n, true); });
  }).catch(function(err) { messageErreurV2('Lecture de la capture : ' + causeV2(err)); });
}
// Une image choisie → un JPEG en base64 (le serveur lit des JPEG, une capture d'écran est un PNG), 2000 points au plus
function imageJpegV2(fichier) {
  return new Promise(function(ok, ko) {
    var img = new Image(), url = URL.createObjectURL(fichier);
    img.onload = function() {
      var r = Math.min(1, 2000 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      ok(c.toDataURL('image/jpeg', 0.9).split(',')[1]);
    };
    img.onerror = function() { URL.revokeObjectURL(url); ko(new Error('image illisible')); };
    img.src = url;
  });
}
// Le texte lu d'une page de Vivino → ses cépages, dans l'ordre. La ligne « Cépages » : la suite de la ligne, sinon la première ligne
// dessous qui nomme un cépage connu (un nom inconnu à côté est gardé). Pas trouvé (le texte lu en colonnes) : une ligne qui ne
// nomme que des cépages connus. Connu : ceux de la cave et les synonymes, sous leur nom commun.
function cepagesDeCaptureV2(texte) {
  var connus = [];
  (ALL_DATA || []).forEach(function(i) { connus = connus.concat(cepagesDuTexteV2(i.Cepage)); });
  Object.keys(SYNONYMES_CEPAGES_V2).forEach(function(c) { connus = connus.concat(c, SYNONYMES_CEPAGES_V2[c]); });
  connus = menuCepagesV2(connus);
  var connu = function(nom) {   // « Shiraz/Syrah » : l'un ou l'autre
    return [nom].concat(nom.split('/')).map(function(n) { return connus.filter(function(c) { return memeCepageV2(c, n); })[0]; }).filter(Boolean)[0] || '';
  };
  var noms = function(ligne) { return cepagesDuTexteV2(ligne.replace(/[•·;]/g, ',')).map(function(n) { return n.replace(/^[\s.:]+|[\s.:]+$/g, ''); }).filter(Boolean); };
  var estNom = function(n) { return /^[a-zà-ÿœ'’\/ -]{3,30}$/i.test(n); };
  var garder = function(liste) { return liste.map(function(n) { return connu(n) || n; }); };
  // (sur la ligne du titre, chaque nom commence par une majuscule : « Cépages populaires » n'en est pas un)
  // une liste coupée au bout de la ligne (virgule) continue sur la suivante
  var lignes = (texte || '').replace(/,\s*\n\s*/g, ', ').split('\n').map(function(l) { return l.trim(); }).filter(Boolean);
  var titre = /^.{0,4}?(?:c[ée]pages?|grapes?)(?:\s*:\s*|\s+|$)/i;
  var i = lignes.map(function(l) { return titre.test(l); }).indexOf(true);
  if (i !== -1) {
    var suite = noms(lignes[i].replace(titre, ''));
    if (suite.length && suite.every(function(n) { return estNom(n) && /^[A-ZÀ-Ý]/.test(n); })) return garder(suite);
    var dessous = lignes.slice(i + 1).map(noms).filter(function(l) { return l.every(estNom) && l.some(connu); })[0];
    if (dessous) return garder(dessous);
  }
  return garder(lignes.map(noms).filter(function(l) { return l.length && l.every(connu); })[0] || []);
}

// Une liste à la fois : l'ouvrir referme les autres ; ses choix sont calculés à l'ouverture (le pays a pu changer)
function basculerListeEditV2(champ) {
  var menu = document.getElementById('editV2-' + champ + '-menu');
  var ouvert = menu.classList.contains('ouvert');
  Array.prototype.forEach.call(document.querySelectorAll('#editFicheV2-corps .menu-liste.ouvert'), function(m) { m.classList.remove('ouvert'); });
  if (ouvert) return;
  var l = LISTES_EDIT_V2[champ], cur = valeurEditV2(champ);
  if (l.coches) { remplirCochesEditV2(champ); menu.classList.add('ouvert'); return; }
  var ligne = function(v, texte) {
    return '<div class="item-liste' + (memeTexteV2(v, cur) ? ' actif' : '') + '" onclick="choisirListeEditV2(\'' + champ + '\', \'' + String(v).replace(/'/g, "\\'").replace(/"/g, '&quot;') + '\')">' + texte + '</div>';
  };
  menu.innerHTML = (l.vide ? ligne('', l.vide) : '') + valeursEditV2(champ).map(function(v) { return ligne(v, v); }).join('') +
    (l.fermee ? '' : nouveauListeEditV2Html(champ));
  menu.classList.add('ouvert');
}
function choisirListeEditV2(champ, valeur) {
  document.getElementById('editV2-' + champ + '-menu').classList.remove('ouvert');
  majListeEditV2(champ, valeur);
}
// « + Nouveau… » : une valeur déjà connue (aux majuscules et accents près ; un cépage : synonymes compris) est reprise
// telle quelle, sinon la nouvelle — choisie, ou cochée dans une liste à cocher
function confirmerAjoutListeEditV2(champ) {
  var champTexte = document.getElementById('editV2-' + champ + '-champ');
  var v = champTexte ? champTexte.value.trim() : '';
  if (!v) { afficherMessage('Écris une valeur'); return; }
  var coches = LISTES_EDIT_V2[champ].coches;
  var valeur = valeursEditV2(champ).filter(function(x) { return coches ? memeCepageV2(x, v) : memeTexteV2(x, v); })[0] || v;
  if (coches) cocherListeEditV2(champ, valeur, true); else choisirListeEditV2(champ, valeur);
}

function ouvrirEditFicheV2() {
  var wine = CURRENT_WINE_DATA;
  if (!wine) return;
  var html = EDIT_FICHE_V2_CHAMPS.map(function(c) {
    if (LISTES_EDIT_V2[c[1]]) return '<div class="titre-3">' + c[0] + '</div><div class="champ-cliquable" id="editV2-' + c[1] + '-display" onclick="basculerListeEditV2(\'' + c[1] + '\')"></div>' +
      '<div id="editV2-' + c[1] + '-menu" class="menu-liste"></div>';
    var valeur = (c[1] === 'prix' ? montantV2(wine.Prix || '', true) : decodeHTML((wine[c[2]] || '').toString())).replace(/"/g, '&quot;');
    return '<div class="titre-3">' + c[0] + '</div><input type="text" id="editV2-' + c[1] + '" class="champ-saisie" value="' + valeur + '">';
  }).join('');
  html += '<div class="titre-3">Vin pour cépage favori</div>' +
          '<div class="bloc-favori"><div class="cercle' + (wine.Favori === 'Oui' ? ' actif' : '') + '" id="editV2-favori" onclick="this.classList.toggle(\'actif\');this.textContent=this.classList.contains(\'actif\')?\'✓\':\'\';">' + (wine.Favori === 'Oui' ? '✓' : '') + '</div></div>';
  html += '<div id="editFicheV2-bouteilles"></div>';
  html += '<div class="roundel" onclick="photoSAQDepuisEditV2()"><span class="roundel-anneau"></span><span class="roundel-barre">Photo SAQ</span></div>';
  document.getElementById('editFicheV2-corps').innerHTML = html;
  majRetraitsEditV2();
  EDIT_FICHE_V2_CHAMPS.forEach(function(c) { if (LISTES_EDIT_V2[c[1]]) majListeEditV2(c[1], decodeHTML((wine[c[2]] || '').toString())); });
  montrerPageV2('editFicheV2Overlay');
}

function fermerEditFicheV2() {
  document.getElementById('editFicheV2Overlay').style.display = 'none';
}

// ==================== RETIRER UNE BOUTEILLE, SUPPRIMER LE VIN (21 nov. 2026, l'utilisateur) ====================
// Dans le crayon seulement (l'utilisateur : « pas facilement accessible » : corriger l'inventaire n'est pas un geste de tous
// les jours), et toujours une confirmation. Retirer : la bouteille sort de la cave, rien à l'historique ; « Entrée en trop »
// (une facture entrée deux fois) fait aussi baisser l'achat du jour de son entrée. Supprimer : seulement un vin jamais bu ni
// donné (le rond n'apparaît qu'alors ; le serveur revérifie) ; ses achats et ses notes de sommelier disparaissent.
var RETRAIT_V2 = null;   // la confirmation ouverte : { row, bottle, entree, enTrop } (une bouteille) ou { vin: true }

// La date d'entrée d'une bouteille de l'inventaire, « jj-mm-aaaa » (vide si on ne la connaît pas)
function entreeBouteilleV2(i) {
  var d = Date.parse(i['Date d\'ajout'] || '');
  return d ? dateIsoV2(new Date(d)).split('-').reverse().join('-') : '';
}
// « À ranger, entrée le 20-11-2026 »
function texteBouteilleRetraitV2(i) {
  var entree = entreeBouteilleV2(i);
  return emplacementV2(i.Meuble, i.Rangee, i.Espace) + (entree ? ', entrée le ' + entree : '');
}

// La section « Bouteilles » du crayon et le rond « Supprimer ce vin » : à l'ouverture du crayon, après un retrait, et quand
// l'Historique de la fiche (chargerPlatsV2) ou les achats (majRetraitsEditV2) arrivent
function rendreRetraitsEditV2() {
  var div = document.getElementById('editFicheV2-bouteilles');
  if (div) div.innerHTML = bouteillesVinFicheV2().map(function(i, k) {
    return (k ? '' : '<div class="titre-3">Bouteilles</div>') +
      '<div class="item-liste" onclick="ouvrirRetraitV2(' + i.row + ', ' + i.bottle + ')">' + texteBouteilleRetraitV2(i) + '</div>';
  }).join('');
  document.getElementById('editFicheV2-supprimer').innerHTML = vinJamaisBuFicheV2() ?
    '<div class="roundel" onclick="ouvrirRetraitV2()"><span class="roundel-anneau"></span><span class="roundel-barre">Supprimer ce vin</span></div>' : '';
}

// Les achats, lus au besoin (seul « Supprimer ce vin » s'en sert, depuis que la fiche ne montre plus « Acheté N fois »),
// puis la section et le rond ; une panne : pas de rond, une trace au journal
function majRetraitsEditV2() {
  rendreRetraitsEditV2();
  achatsV2('').then(rendreRetraitsEditV2).catch(journaliserV2('Achats du crayon'));
}

// La confirmation, par-dessus le crayon : une bouteille (row, bottle) ou, sans argument, le vin entier
function ouvrirRetraitV2(row, bottle) {
  var bouteilles = bouteillesVinFicheV2();
  var b = bouteilles.filter(function(i) { return i.row === row && i.bottle === bottle; })[0];
  if (row && !b) return;
  var n = bouteilles.length, saq = ((CURRENT_WINE_DATA || {})['Code SAQ'] || '').toString().trim();
  var notes = saq ? (ALL_SUGGESTIONS || []).filter(function(s) { return memeCodeV2(s.codeSAQ, saq); }).length : 0;   // ses notes de sommelier
  var achats = achatsVinFicheV2(ALL_ACHATS || []).length;
  // ce qui part avec lui, seulement ce qui existe (30 nov. 2026 : une proposition disait « Ses achats… » sans en avoir)
  var partent = [achats ? 'ses achats' : '', notes > 1 ? 'ses ' + notes + ' notes de sommelier' : notes ? 'sa note de sommelier' : ''].filter(Boolean);
  var suite = partent.length ? ' ' + partent.join(' et ').replace(/^s/, 'S') + (achats || notes > 1 ? ' disparaissent aussi.' : ' disparaît aussi.') : '';
  RETRAIT_V2 = b ? { row: row, bottle: bottle, entree: entreeBouteilleV2(b), enTrop: false } : { vin: true };
  montrerConfirmationV2(document.getElementById('ficheV2-nom').textContent, document.getElementById('ficheV2-origine').textContent, b ? 'Retirer' : 'Supprimer', b
    ? 'Retirer la bouteille ' + texteBouteilleRetraitV2(b) + ' ? Elle sort de la cave, sans rien à l\'historique.'
    : 'Supprimer ce vin' + (n > 1 ? ' et ses ' + n + ' bouteilles' : n ? ' et sa bouteille' : '') + ' ?' + suite);
}
// La confirmation, par-dessus la page qui la demande (le gabarit des pages vin) : retirer une bouteille, supprimer un vin,
// une note de sommelier ou une note d'accord (30 nov. 2026). RETRAIT_V2 est posé avant ; RETRAIT_V2.confirmer : ce que fait
// « Supprimer » ailleurs que dans la fiche (il remet enCours à faux s'il échoue).
function montrerConfirmationV2(nom, origine, action, texte) {
  document.getElementById('retraitV2-nom').textContent = nom;
  document.getElementById('retraitV2-origine').textContent = origine;
  document.getElementById('retraitV2-action').textContent = action;
  document.getElementById('retraitV2-barre').textContent = action;
  document.getElementById('retraitV2-texte').textContent = texte;
  rendreEnTropRetraitV2();
  montrerPageV2('retraitV2Overlay');
}
// « Supprimer » confirmé, ailleurs que dans la fiche (une note d'accord, une entrée de l'Historique) : l'écriture au serveur,
// la liste relue (avec son message), puis la confirmation se ferme ; une panne le dit et « Supprimer » peut réessayer
function confirmerSuppressionV2(r, route, params, relire) {
  appelBackend(route, params, { spinner: 'Suppression' }).then(function(res) {
    verifierReponseV2(res);
    if (!res || res.success === false) throw new Error((res && res.message) || 'refusé');
    return relire();
  }).then(fermerRetraitV2).catch(function(err) {
    r.enCours = false;
    messageErreurV2('Erreur : ' + causeServeurV2(err));
  });
}
// « Entrée en trop » : seulement pour une bouteille dont on connaît le jour d'entrée (c'est ce jour-là que l'achat baisse)
function rendreEnTropRetraitV2() {
  var r = RETRAIT_V2;
  document.getElementById('retraitV2-entrop').innerHTML = (r.vin || !r.entree) ? '' :
    ligneChoixPlacementV2('Entrée en trop', 'basculerEnTropRetraitV2()', r.enTrop) +
    '<div class="texte-secondaire texte-gauche">Une facture entrée deux fois : l\'achat du ' + r.entree + ' baisse aussi d\'une bouteille.</div>';
}
function basculerEnTropRetraitV2() {
  RETRAIT_V2.enTrop = !RETRAIT_V2.enTrop;
  rendreEnTropRetraitV2();
}
function fermerRetraitV2() {
  cacherPageV2('retraitV2Overlay');
  RETRAIT_V2 = null;
}

// Confirmer : écrit au serveur, relit l'inventaire, puis — une bouteille : la fiche et le crayon redessinés, le crayon reste
// ouvert (une facture en double, c'est souvent plusieurs bouteilles) ; le vin : la fiche se ferme (finSuppressionVinV2).
// Un serveur pas redéployé ne connaît ni « retirer » (il répond oui sans rien faire : pas de « retire ») ni supprimerVin.
function confirmerRetraitV2() {
  var r = RETRAIT_V2;
  if (!r || r.enCours) return;
  r.enCours = true;
  if (r.confirmer) { r.confirmer(r); return; }
  var appel = r.vin
    ? appelBackend('supprimerVin', { codebarre: CURRENT_WINE_CODEBARRE }, { spinner: 'Suppression' })
    : appelBackend('actionBouteille', { row: r.row, action: 'retirer', bottle: r.bottle, enTrop: r.enTrop }, { spinner: 'Retrait' });
  appel.then(function(res) {
    verifierReponseV2(res);
    if (!res || res.success === false) throw new Error((res && res.message) || 'refusé');
    if (!r.vin && !res.retire && !res.dejaFait) throw new Error('Action inconnue : retirer');
    if (r.vin || r.enTrop) ALL_ACHATS = null;   // le serveur a retiré des achats
    return rechargerInventaireV2(r.vin ? 'Suppression' : 'Retrait').then(function() {
      // ses notes de sommelier sont parties avec lui (21 nov. 2026) : les Propositions relues
      if (r.vin && res.notes) return appelBackend('getSuggestions', {}, { spinner: 'Suppression' }).then(function(d) { ALL_SUGGESTIONS = d || []; });
    }).then(function() {
      fermerRetraitV2();
      if (r.vin) { finSuppressionVinV2(); return; }
      afficherFicheV2(ficheDepuisMemoireV2(CURRENT_WINE_CODEBARRE));
      majRetraitsEditV2();
      afficherMessage(r.enTrop && res.achat === false ? 'Bouteille retirée — aucun achat ce jour-là' : 'Bouteille retirée');
    });
  }).catch(function(err) {
    r.enCours = false;
    messageErreurV2('Erreur : ' + causeServeurV2(err));
  });
}

// Le vin supprimé : le crayon et la fiche se ferment ; retour à la page d'où venait la fiche, redessinée sans lui — jamais
// au menu d'action de ce vin-là
function finSuppressionVinV2() {
  var codes = codesVinFicheV2();
  if (menuActionV2Context && codes.some(function(k) { return memeCodeV2(menuActionV2Context.code, k); })) menuActionV2Context = null;
  fermerEditFicheV2();
  fermerFicheV2();
  afficherMessage('Vin supprimé');
}

function photoSAQDepuisEditV2() {
  var champSaq = document.getElementById('editV2-codesaq');
  var codeSAQ = (champSaq && champSaq.value.trim()) || (CURRENT_WINE_DATA && CURRENT_WINE_DATA['Code SAQ']) || '';
  if (!codeSAQ) { afficherMessage('Aucun code SAQ'); return; }
  var cb = CURRENT_WINE_CODEBARRE;
  var ancien = (CURRENT_WINE_DATA && CURRENT_WINE_DATA['Photo URL']) || '';
  // Le backend ne va chercher la photo que si la case est vide : on la vide d'abord
  function remettreAncien() {
    if (ancien) appelBackend('updateWineField', { codebarre: cb, field: 'Photo URL', value: ancien }).catch(function() {});
  }
  var vider = ancien ? appelBackend('updateWineField', { codebarre: cb, field: 'Photo URL', value: '' }, { spinner: 'Photo SAQ' }) : Promise.resolve();
  vider.then(function() {
    return appelBackend('majPhotoSAQ', { codebarre: cb, codeSAQ: codeSAQ }, { spinner: 'Photo SAQ' });
  }).then(function(res) {
    if (res && res.success && res.photoURL) {
      var champPhoto = document.getElementById('editV2-photo');
      if (champPhoto) champPhoto.value = res.photoURL;
      majMemoireVinV2(cb, { 'Photo URL': res.photoURL });
      if (CURRENT_WINE_DATA) {
        CURRENT_WINE_DATA['Photo URL'] = res.photoURL;
        afficherFicheV2({ wine: CURRENT_WINE_DATA, bottles: CURRENT_WINE_BOTTLES });
      }
      afficherMessage('Photo mise à jour');
    } else {
      remettreAncien();
      afficherMessage((res && res.message) || 'Photo introuvable');
    }
  }).catch(function(err) { remettreAncien(); signalerErreurV2(err); });
}

function sauverEditFicheV2() {
  var favoriEl = document.getElementById('editV2-favori');
  var favoriVal = (favoriEl && favoriEl.classList.contains('actif')) ? 'Oui' : '';
  var prix = lireMontantV2(valeurEditV2('prix'));
  if (prix === null) { afficherMessage('Prix pas clair — écris-le comme 24,95'); return; }
  var data = { codebarre: CURRENT_WINE_CODEBARRE, aime: (CURRENT_WINE_DATA && CURRENT_WINE_DATA.Racheter) || 'Oui', favori: favoriVal };
  var champsMemoire = { 'Favori': favoriVal };
  EDIT_FICHE_V2_CHAMPS.forEach(function(c) {
    var valeur = c[1] === 'prix' ? prix : valeurEditV2(c[1]);
    data[c[1]] = valeur;
    var cle = c[2];
    if (cle === 'Designation') cle = 'Désignation';
    if (cle === 'Temperature') cle = 'Température';
    champsMemoire[cle] = valeur;
  });
  appelBackend('saveWineEdits', data, { spinner: 'Sauvegarde' }).then(function(res) {
    if (!res || res.success === false) throw new Error((res && res.message) || 'refusé');
    majMemoireVinV2(CURRENT_WINE_CODEBARRE, champsMemoire);
    document.getElementById('editFicheV2Overlay').style.display = 'none';
    afficherMessage('Modifications enregistrées');
    ouvrirFicheV2(CURRENT_WINE_CODEBARRE, FICHE_V2_PROVENANCE);
  }).catch(signalerErreurV2);
}
