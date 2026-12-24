// Les gestes rejoués par le banc d'essai de l'app : chaque scénario part de l'app fraîchement ouverte (un faux classeur neuf).
// Une étape = du JS joué dans la page (les fonctions de l'app, comme un tap), ou { saisir: [sélecteur, texte] },
// { fichier: [sélecteur, chemin] }. Après chaque étape : une photo de l'écran, les appels au serveur, les erreurs.
// Les vins du faux classeur (dionysos-serveur/outils/banc/monde.js) : Château Un 0061872600004 (2 bouteilles), Blanc Deux
// 0778810000012 (à ranger, « ne pas racheter »), Plein Cinq 0099999999993 (5 bouteilles), Huit 0777777777774, Proposé Six (proposition)…
const UN = '0061872600004', DEUX = '0778810000012', CINQ = '0099999999993';
const HISTORIQUE_SAQ = ['1 octobre 2026', 'SAQ Laval', 'Château Un', 'Vin rouge | 750 ml | France', 'Nouveau Vin', 'Vin rosé | 750 ml | France',
  '15 septembre 2026', 'SAQ Joliette', 'Blanc Deux', 'Vin blanc | 750 ml | France', 'Whisky Sept', 'Whisky | 700 ml | Écosse'].join('\n');
// L'historique d'achat de l'app SAQ (29 nov. 2026) : « Qté achetée » sous chaque produit, une caissette qui n'est pas du vin
const HISTORIQUE_APP_SAQ = ['1 septembre 2026', 'SAQ Laval', 'Château Un', 'Vin rouge | 750 | France', 'Aromatique et souple', '(34)', 'Qté achetée: 3',
  'En ligne', 'En succursale', 'Caissette de 12 réutilisable', 'Caissette réutilisable | false | false', 'false', 'Qté achetée: 1',
  '15 août 2026', 'SAQ Joliette', 'Blanc Deux', 'Vin blanc | 750 | France', 'Qté achetée: 2'].join('\n');

module.exports = [
  ['accueil et menu', ["toggleMenuV2()", "toggleMenuV2()"]],
  // Une page gardée d'avant une publication, ouverte avec les scripts d'après (24 déc. 2026, sur l'iPad : une erreur au menu)
  ['menu d\'une page d\'avant', ["document.getElementById('burgerV2-historique').remove(); toggleMenuV2()", "burgerV2Click('historique')"]],
  ['cave et filtres', ["burgerV2Click('cave')", "ouvrirFiltresV2('caveV2')", "basculerFiltreV2('caveV2', 'couleur')", "choisirFiltreV2('caveV2', 'couleur', 'Rouge')",
    "choisirFiltreV2('caveV2', 'couleur', 'Rouge')", "choisirFiltreV2('caveV2', 'couleur', 'Rouge')", "basculerFiltreV2('caveV2', 'pays')",
    "choisirFiltreV2('caveV2', 'pays', 'France')", "fermerFiltresV2('caveV2')", "basculerInterrupteurV2('caveV2', 'dispo')", "fermerCaveV2()"]],
  // Le Meuble de la Cave (18 déc. 2026, l'utilisateur : « voir ce qui est disponible au frais, donc cellier ») : en tête de Filtrer,
  // Cellier · Pigeonnier · Réserve · À ranger ; Château Un (Cellier 1-1 et Pigeonnier 2-3) ne garde que sa bouteille du Cellier, le
  // compte suit ; retaper Cellier ne fait pas « sauf » ; les autres menus suivent le meuble ; le partage le dit en tête ; « Tous »
  ['cave : le meuble', ["burgerV2Click('cave')", "ouvrirFiltresV2('caveV2')", "basculerFiltreV2('caveV2', 'meuble')",
    "choisirFiltreV2('caveV2', 'meuble', 'Cellier')",
    "var t = document.getElementById('caveV2-cartes').textContent; if (t.indexOf('P-2-3') !== -1 || t.indexOf('C-1-1') === -1) throw new Error(t)",
    "choisirFiltreV2('caveV2', 'meuble', 'Cellier'); if (filtresCaveV2.meuble !== 'Cellier') throw new Error(filtresCaveV2.meuble)",
    "basculerFiltreV2('caveV2', 'couleur')",
    "var t = texteCaveV2(groupesCaveV2()); if (t.indexOf('Cellier — ') !== 0) throw new Error(t)",
    "basculerFiltreV2('caveV2', 'meuble')", "choisirFiltreV2('caveV2', 'meuble', 'À ranger')", "choisirFiltreV2('caveV2', 'meuble', '')",
    "fermerFiltresV2('caveV2')", "fermerCaveV2()"]],
  // Un vin sans cépage (24 déc. 2026, l'utilisateur, sur aperçu : « 3 ») : en tête de la liste du crayon, « Chercher sur Vivino » (une
  // recherche internet de son nom), puis « Lire la capture » coche ce qui est lu (un cépage inconnu de la cave aussi) ; tout décoché, les deux
  // choix reviennent ; enregistré, le vin quitte « Sans cépage ». Le texte lu sous ses formes : sur la ligne, coupé, en colonnes, rien.
  ['cépages : Vivino et la capture', ["burgerV2Click('sanscepage')", "ouvrirFicheV2('0123456789012', 'sanscepage')", "ouvrirEditFicheV2()", "basculerListeEditV2('cepage')",
    "window.open = function(u) { window.__ouvert = u; }; document.querySelector('#editV2-cepage-menu .item-liste').click(); if (window.__ouvert !== 'https://www.qwant.com/?q=Sans%20SAQ%20vivino') throw new Error(window.__ouvert)",
    { fichier: ['#editV2-capture', 'recu.png'] },
    "var v = valeurEditV2('cepage'); if (v !== 'Cabernet-Sauvignon, Cabernet Franc, Négrette') throw new Error(v)",
    "if (document.getElementById('editV2-capture')) throw new Error('les deux choix sont restés')",
    "['Cabernet-Sauvignon', 'Cabernet Franc', 'Négrette'].forEach(function(c) { cocherListeEditV2('cepage', c); }); if (!document.getElementById('editV2-capture')) throw new Error('les deux choix ne reviennent pas')",
    "[['E Cépages Cabernet Sauvignon, Cabernet Franc, Merlot\\n\\nÀ Région France / Bordeaux', 'Cabernet-Sauvignon, Cabernet Franc, Merlot'], ['Cépages : Shiraz/Syrah,\\nGarnacha 40 %', 'Syrah, Grenache'], " +
      "['Domaine viticole\\nCépages\\nRégion\\nLouis Eschenauer\\nSyrah, Grenache\\nFrance / Bordeaux', 'Syrah, Grenache'], ['Grapes Touriga Nacional', 'Touriga Nacional'], ['Cépages populaires\\nRégion', ''], ['SAQ\\nTotal 70,40', ''], ['', '']]" +
      ".forEach(function(t) { var r = cepagesDeCaptureV2(t[0]).join(', '); if (r !== t[1]) throw new Error(t[0] + ' → ' + r); })",
    { fichier: ['#editV2-capture', 'recu.png'] }, "sauverEditFicheV2()", "fermerFicheV2()", "if (vinsSansCepageV2().some(function(w) { return w.Nom === 'Sans SAQ'; })) throw new Error('toujours sans cépage')", "fermerSansCepageV2()"]],
  ['à ranger et sans cépage',["burgerV2Click('emplacements')", "fermerEmpV2()", "burgerV2Click('sanscepage')", "fermerSansCepageV2()"]],
  ['fiche', ["burgerV2Click('cave')", "ouvrirFicheV2('" + UN + "', 'cave')", "basculerVoletsV2('ficheV2-selon-', 'som')", "basculerVoletsV2('ficheV2-selon-', 'cb')",
    "basculerVoletsV2('ficheV2-selon-', 'chartier')", "basculerVoletsV2('ficheV2-selon-', 'saq')", "toggleFavoriV2()", "ouvrirEditFicheV2()", "fermerEditFicheV2()",
    "fermerFicheV2()", "ouvrirFicheV2('" + DEUX + "', 'cave')", "fermerFicheV2()"]],
  // Les montants et les messages (27 nov. 2026, règles communes) : un prix tapé « 1.234,56 » est refusé (rien d'écrit), « 27,5 »
  // s'écrit 27,50 $ (avant : tronqué à 27) ; le rond du message se ferme quand on le touche (un vrai toucher au centre de
  // l'écran, le crayon ouvert : il n'y était pas sensible) ; un message d'erreur est gardé au journal des erreurs.
  ['prix et messages', ["burgerV2Click('cave')", "ouvrirFicheV2('" + UN + "', 'cave')", "ouvrirEditFicheV2()",
    { saisir: ['#editV2-prix', '1.234,56'] }, "sauverEditFicheV2()",
    "afficherMessage('Touchez-moi'); var t = document.getElementById('toast'), r = t.getBoundingClientRect(); document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2).click(); if (t.classList.contains('show')) throw new Error('le message ne se ferme pas au toucher')",
    { saisir: ['#editV2-prix', '27,5'] }, "sauverEditFicheV2()", "signalerErreurV2(new Error('panne simulée'))", "fermerFicheV2()", "fermerCaveV2()"]],
  // Restauration des données (27 nov. 2026) : Outils, la liste déroulante des copies, une copie choisie, la confirmation (le ✕ y
  // revient), puis « Restaurer » touché deux fois (une seule restauration) ; l'app se recharge, la copie d'avant est dans la liste
  ['restauration des données', ["toggleMenuV2()", "basculerSousMenuV2('burgerV2-outils')", "burgerV2Click('restauration')", "basculerListeRestaurationV2()",
    "choisirCopieRestaurationV2(1)", "ouvrirConfirmationRestaurationV2()", "fermerConfirmationRestaurationV2()", "ouvrirConfirmationRestaurationV2()",
    "confirmerRestaurationV2(); confirmerRestaurationV2()", "burgerV2Click('restauration')", "basculerListeRestaurationV2()"]],
  // Le rechargement après une restauration (ou « Données ») arrive même si la mise à jour de la copie hors ligne reste prise
  // (27 nov. 2026, sur l'iPad : l'app restait sur les anciennes données) : la page se recharge et relit le serveur (à l'étape « 0 »)
  ['rechargement qui ne reste jamais pris', ["navigator.serviceWorker.getRegistration = function() { return new Promise(function() {}); }; mettreAJourAppV2()", "0"]],
  // Retirer une bouteille, supprimer un vin (21 nov. 2026) : dans le crayon de la fiche, toujours une confirmation. Château Un
  // (bu : pas de « Supprimer ce vin ») : une bouteille retirée, entrée en trop (l'achat du 1er sept. baisse) ; Proposé Six
  // (jamais bu ni donné) : supprimé depuis la Cave, retour à la Cave sans lui.
  ['retirer une bouteille, supprimer un vin', ["burgerV2Click('cave')", "ouvrirFicheV2('" + UN + "', 'cave')", "ouvrirEditFicheV2()",
    "document.querySelector('#editFicheV2-bouteilles .item-liste').click()", "basculerEnTropRetraitV2()", "fermerRetraitV2()",
    "document.querySelector('#editFicheV2-bouteilles .item-liste').click()", "basculerEnTropRetraitV2()", "confirmerRetraitV2()",
    "fermerEditFicheV2()", "fermerFicheV2()", "basculerInterrupteurV2('caveV2', 'dispo')", "ouvrirFicheV2('0555555555555', 'cave')", "ouvrirEditFicheV2()",
    "ouvrirRetraitV2()", "confirmerRetraitV2()"]],
  // Donner (21 nov. 2026) : la bouteille sort et l'Historique l'inscrit « Donné » ; le filtre « Bu ou donné », puis la fiche
  ['donner, puis l\'historique', ["traiterResultatScanV2('" + CINQ + "')", "menuV2Click('donner')", "choisirBouteilleActionV2('donner', 1)", "confirmerDonnerV2()",
    "burgerV2Click('historique')", "ouvrirFiltresV2('histoV2')", "basculerFiltreV2('histoV2', 'sortie')", "choisirFiltreV2('histoV2', 'sortie', 'Donné')",
    "fermerFiltresV2('histoV2')", "ouvrirFicheV2('" + CINQ + "', 'histo')"]],
  ['recherche', ["ouvrirRechercheV2()", { saisir: ['#rechercheV2-champ', 'ch'] }, "lancerRechercheV2()", "basculerSectionRechercheV2(1)",
    { saisir: ['#rechercheV2-champ', 'syrah'] }, "lancerRechercheV2()", "fermerRechercheV2()"]],
  // Ce qui s'écrit en buvant (le plat) ressort dans la Recherche (4 déc. 2026, l'utilisateur : « ce que j'écris quand je bois une
  // bouteille ne ressort pas dans la recherche » ; sur aperçu : « 2 ») : l'Historique en tête, ouvert, le vin et son plat ; le plat
  // corrigé, on revient à la Recherche redessinée ; la fiche du vin, puis retour ; « pates » trouve « Pâtes » (un vin sans fiche),
  // supprimé depuis la Recherche : la confirmation par-dessus, puis la Recherche redessinée sans lui
  ['recherche d\'un plat de l\'Historique', ["ouvrirRechercheV2()", { saisir: ['#rechercheV2-champ', 'agneau'] }, "lancerRechercheV2()",
    "document.querySelector('#rechercheV2-cartes .entree-histo').click()", "choisirNoteHistoEditV2(4)", "sauverHistoEditV2()",
    "document.querySelector('#rechercheV2-cartes .histo-vin').click()", "fermerFicheV2()",
    { saisir: ['#rechercheV2-champ', 'pates'] }, "lancerRechercheV2()", "document.querySelector('#rechercheV2-cartes .entree-histo').click()",
    "supprimerHistoEditV2()", "confirmerRetraitV2()", "fermerRechercheV2()"]],
  // L'historique d'achat, visite par visite (24 déc. 2026, l'utilisateur, sur aperçu : « 1 ») : Historique du menu s'ouvre sur
  // Dégustations et Achats ; la dernière visite ouverte (2 btl), une autre dépliée, la fiche puis le retour (elle reste dépliée) ;
  // le filtre Vin ouvre les visites de ce vin ; vidé entre-temps, il se relit au retour de la fiche ; vide : « Aucun achat »
  ['achats, visite par visite', ["toggleMenuV2()", "basculerSousMenuV2('burgerV2-historique')", "burgerV2Click('histoachats')",
    "var t = document.getElementById('histoAchatsV2-compte').innerText.toLowerCase(); if (!/4 visites\\s+3 vins\\s+5 bouteilles achetées/.test(t)) throw new Error(t)",
    "document.querySelectorAll('#histoAchatsV2-cartes .item-liste')[2].click()",
    "document.querySelectorAll('#histoAchatsV2-cartes .carte')[2].click()", "ALL_ACHATS = null; fermerFicheV2()",
    "if (document.getElementById('histoAchatsV2-2026-08-15').style.display !== 'block') throw new Error('la visite dépliée s\\'est repliée')",
    // le filtre Vin s'écrit (24 déc. 2026) : un bout du nom, puis le toucher
    "ouvrirFiltresV2('histoAchatsV2')", { saisir: ['#histoAchatsV2-f-vin', 'chateau'] }, "ecrireVinFiltreV2('histoAchatsV2')", "document.querySelector('#histoAchatsV2-f-vin-menu .item-liste').click()",
    "var c = [].filter.call(document.querySelectorAll('#histoAchatsV2-cartes .carte'), function(e) { return e.offsetParent; }); if (c.length !== 2) throw new Error(c.length + ' cartes')",
    "ouvrirFiltresV2('histoAchatsV2')", "ALL_ACHATS = []; afficherHistoAchatsV2()", "fermerHistoAchatsV2()"]],
  // Le filtre Vin s'écrit (24 déc. 2026, l'utilisateur, sur aperçu : « 1 ») : le nom, deux mots, une faute, rien ; seulement → sauf → tous ;
  // la case vidée rend tous les vins ; un autre filtre réduit les vins proposés. La Cave et la Recherche pardonnent aussi une faute
  ['chercher un vin en l\'écrivant', ["burgerV2Click('historique')", "ouvrirFiltresV2('histoV2')",
    "window.sortis = function(p, t) { var c = document.getElementById(p + '-f-vin'); c.value = t; ecrireVinFiltreV2(p); return [].map.call(document.querySelectorAll('#' + p + '-f-vin-menu .item-liste'), function(e) { return e.firstChild.textContent; }).join(', '); }; " +
      "[['un', 'Château Un'], ['france rouge', 'Château Un'], ['chataeu', 'Château Un'], ['zzzz', ''], ['b', '']].forEach(function(t) { var r = sortis('histoV2', t[0]); if (r !== t[1]) throw new Error(t[0] + ' → ' + r); })",
    { saisir: ['#histoV2-f-vin', 'zzzz'] }, "ecrireVinFiltreV2('histoV2')", { saisir: ['#histoV2-f-vin', 'chat'] }, "ecrireVinFiltreV2('histoV2')",
    "document.querySelector('#histoV2-f-vin-menu .item-liste').click(); if (filtresHistoV2.vin !== 'Château Un') throw new Error(filtresHistoV2.vin)",
    "rendreVinsFiltreV2('histoV2'); document.querySelector('#histoV2-f-vin-menu .item-liste').click(); if (document.getElementById('histoV2-f-vin').value !== 'Sauf Château Un') throw new Error(document.getElementById('histoV2-f-vin').value)",
    { saisir: ['#histoV2-f-vin', ''] }, "ecrireVinFiltreV2('histoV2'); if (filtresHistoV2.vin) throw new Error('le choix reste')",
    "choisirFiltreV2('histoV2', 'couleur', 'Blanc'); if (sortis('histoV2', 'chateau')) throw new Error('un rouge parmi les blancs')", "reinitialiserFiltresV2('histoV2')", "fermerHistoV2()",
    "burgerV2Click('cave')", { saisir: ['#caveV2-f-nom', 'chataeu'] }, "appliquerFiltresCaveV2(); if (groupesCaveV2().length !== 1) throw new Error('Cave : ' + groupesCaveV2().length)", "reinitialiserFiltresV2('caveV2')",
    "ouvrirRechercheV2()", { saisir: ['#rechercheV2-champ', 'chataeu'] }, "lancerRechercheV2(); if (document.getElementById('rechercheV2-cartes').textContent.indexOf('Château Un') === -1) throw new Error('Recherche')", "fermerRechercheV2()"]],
  ['historique', ["burgerV2Click('historique')", "ouvrirFiltresV2('histoV2')", "basculerFiltreV2('histoV2', 'note')", "choisirFiltreV2('histoV2', 'note', '5 verres')",
    "reinitialiserFiltresV2('histoV2')", "fermerFiltresV2('histoV2')", "document.querySelector('#histoV2-cartes .histo-mets').click()", "choisirNoteHistoEditV2(4)",
    "sauverHistoEditV2()", "document.querySelector('#histoV2-cartes .histo-mets').click()",
    // Supprimer une entrée (4 déc. 2026 : le rond « Annuler » partait sans rien demander) : la confirmation, le ✕ ramène à
    // l'entrée sans rien écrire ; puis confirmé deux fois de suite : une seule écriture
    "supprimerHistoEditV2()", "fermerRetraitV2()", "supprimerHistoEditV2()", "confirmerRetraitV2(); confirmerRetraitV2()",
    "ouvrirHistoAjoutV2()", "fermerHistoAjoutV2()", "fermerHistoV2()"]],
  ['profil', ["burgerV2Click('profil')", "toucherPartProfilV2('pays', 0)", "fermerCaveV2()", "fermerProfilV2()"]],
  // La tarte des Pays (27 nov. 2026) : une part a au moins 2 % de sa tarte, le reste va dans « Autres » (ici la Grèce et la
  // Hongrie : chacune sa bouteille en cave, 1 % de 78) ; trois nuances d'or qui alternent, deux voisines jamais pareilles ; « Autres » touché, puis « Tout »
  ['profil : la règle des 2 % et les nuances', ["burgerV2Click('profil')",
    "ALL_DATA.push(...['France', 'Espagne', 'Chili', 'Liban', 'Grèce', 'Hongrie'].map((p, k) => ({ 'Code-barres': '990' + k, 'Code SAQ': '990' + k, Nom: 'Essai ' + p, Pays: p, Couleur: 'Rouge' }))); " +
      "ALL_HISTORIQUE = ALL_HISTORIQUE.concat([[0, 30], [1, 20], [2, 6], [3, 3]].flatMap(([k, n]) => Array.from({ length: n }, () => ({ codebarre: '990' + k })))); rendreProfilV2();",
    "toucherPartProfilV2('pays', PARTS_PROFIL_V2.pays.findIndex(p => p.membres))", "toutProfilV2('pays')", "fermerProfilV2()"]],
  // À découvrir (30 nov. 2026, l'ancienne page Propositions ; sur aperçu : « A, mais avec les filtres habituels ») : les vins
  // jamais eus — la fiche de Proposé Six et sa note, un vin de Curieux Bégin sans fiche (ajouté en mémoire) —, le plus récent
  // en haut ; « Seulement » puis « Sauf » Curieux Bégin ; une note touchée s'ouvre pour être corrigée
  ['propositions', ["burgerV2Click('suggestions')",
    "ALL_CURIEUXBEGIN.push({ codeSAQ: '77777', vin: 'Vin Télé 2024', type: 'Vin blanc', prix: '19.95', plat: 'Frites sauce', recetteId: '8182', slug: 'frites-sauce', saison: '19', episode: '7', date: '2026-10-23', cepage: 'Chardonnay', photo: '', pays: 'France', appellation: 'Chablis' }); afficherSuggestionsV2()",
    "ouvrirFiltresV2('suggestionsV2')", "basculerFiltreV2('suggestionsV2', 'sommelier')", "choisirFiltreV2('suggestionsV2', 'sommelier', 'Curieux Bégin')",
    "choisirFiltreV2('suggestionsV2', 'sommelier', 'Curieux Bégin')", "reinitialiserFiltresV2('suggestionsV2')", "fermerFiltresV2('suggestionsV2')",
    "document.querySelector('#suggestionsV2Container .histo-mets[onclick*=ouvrirSuggestionV2]').click()", "fermerSuggestionEditV2()", "fermerSuggestionsV2()"]],
  ['liste d\'achat', ["burgerV2Click('racheter')", "choisirModeAchatV2('favoris')", "choisirModeAchatV2('suggestions')", "choisirModeAchatV2('nepasracheter')",
    "choisirModeAchatV2('achat')", "toggleAchatPromoSeulV2()", "toggleAchatPromoSeulV2()", "choisirModeAchatV2('decouvertes')", "fermerAchatV2()"]],
  // « En promo » allumé avant la fin de la recherche des promotions (8 déc. 2026, l'utilisateur : « au début c'était 0 vins en
  // solde et up, c'est apparu ») : la recherche retenue, l'attente de « Liste promos SAQ » (jamais « 0 vin ») ; éteint et
  // rallumé pendant la recherche : une seule recherche ; la SAQ en panne : la panne dite ; éteint et rallumé : relancée, puis la liste
  ['liste d\'achat : « En promo » avant les promotions', [
    "var vrai = appelBackend; window.__promosAppels = 0; appelBackend = function(a, p, o) { if (a !== 'getPromotionsSAQ') return vrai(a, p, o); window.__promosAppels++; return new Promise(function(ok, ko) { window.__promosLacher = function(panne) { if (panne) ko(new Error(panne)); else vrai(a, p, o).then(ok, ko); }; }); }; burgerV2Click('racheter')",
    "toggleAchatPromoSeulV2()",
    "toggleAchatPromoSeulV2(); toggleAchatPromoSeulV2(); if (window.__promosAppels !== 1) throw new Error('recherches des promotions : ' + window.__promosAppels)",
    "window.__promosLacher('La SAQ ne répond pas')", "toggleAchatPromoSeulV2()", "toggleAchatPromoSeulV2()", "window.__promosLacher()", "fermerAchatV2()"]],
  // Le rond « Cépage absent » (28 nov. 2026, l'utilisateur, sur aperçu : « 1 ») : seulement les vins dont le cépage principal n'a
  // plus aucune bouteille en cave ; il reste allumé d'une liste à l'autre et au choix d'une couleur ; l'entonnoir doré le remet à zéro
  // L'historique des prix (8 déc. 2026) : la fiche ouverte relit le prix régulier (Blanc Deux 18,50 → 20,00 $ ; Château Un
  // 24,95 → 20,00 $) et montre le prix d'avant ; la Liste d'achat, la flèche, l'écart et le jour (Château Un en promotion, dans
  // les favoris) ; rouvrir la fiche ne note rien de plus
  ['historique des prix', ["burgerV2Click('cave')", "ouvrirFicheV2('" + DEUX + "', 'cave')", "fermerFicheV2()", "ouvrirFicheV2('" + UN + "', 'cave')",
    "fermerFicheV2()", "ouvrirFicheV2('" + DEUX + "', 'cave')", "fermerFicheV2()", "fermerCaveV2()", "burgerV2Click('racheter')",
    "choisirModeAchatV2('favoris')", "fermerAchatV2()"]],
  ['liste d\'achat : cépage absent', ["burgerV2Click('racheter')", "ouvrirFiltresV2('achatV2')", "basculerInterrupteurV2('achatV2', 'absent')",
    "choisirModeAchatV2('suggestions')", "choisirModeAchatV2('favoris')", "choisirFiltreV2('achatV2', 'couleur', 'Rouge')", "choisirModeAchatV2('decouvertes')",
    "ouvrirFiltresV2('achatV2')", "ouvrirFiltresV2('achatV2')", "fermerAchatV2()"]],
  // Les essentiels (20 déc. 2026) : Sans SAQ (à racheter, plus de bouteille) devient essentiel → le point doré du menu, sa liste ;
  // Blanc Deux (« ne pas racheter », coché essentiel dans le faux classeur) : décoché, recoché (Racheter ✓ suit, un seul appel),
  // puis Racheter ✗ le décoche
  ['liste d\'achat : les essentiels', ["ouvrirFicheV2('0123456789012', 'achat')", "basculerEssentielV2()", "cacherPageV2('ficheV2Overlay'); toggleMenuV2()",
    "toggleMenuV2(); burgerV2Click('racheter')", "ouvrirFiltresV2('achatV2')", "choisirModeAchatV2('essentiels')", "fermerAchatV2()",
    "ouvrirFicheV2('" + DEUX + "', 'achat')", "basculerEssentielV2()", "basculerEssentielV2()", "setAimeV2('Non')", "cacherPageV2('ficheV2Overlay'); toggleMenuV2()",
    "toggleMenuV2(); burgerV2Click('racheter')", "choisirModeAchatV2('essentiels')", "fermerAchatV2()"]],
  // Les succursales proches (Liste d'achat, « Toutes » ; 4 déc. 2026) : le serveur en panne, la recherche s'efface et la panne
  // est gardée au journal des erreurs (avant : avalée en silence)
  ['liste d\'achat : succursales proches en panne', ["burgerV2Click('racheter')",
    "var el = document.querySelector('[id^=\"achatV2-proches-\"]'); if (!el) throw new Error('aucun vin avec un code SAQ'); var vrai = appelBackend; appelBackend = function(a, p, o) { return a === 'getSuccursalesDisponibles' ? Promise.reject(new Error('panne simulée')) : vrai(a, p, o); }; navigator.geolocation.getCurrentPosition = function(ok, ko) { ko(); }; dispoProchesAchatV2(el.id.replace('achatV2-proches-', ''))",
    "0", "fermerAchatV2()"]],
  ['emplacements', ["burgerV2Click('emplacements')"].concat(['fammanquante', 'menage', 'plan'].map(m => "choisirModeEmpV2('" + m + "')"),
    ["ouvrirFiltresV2('empV2')", "basculerFiltreV2('empV2', 'meuble')", "choisirFiltreV2('empV2', 'meuble', 'Cellier')", "choisirModeEmpV2('fammanquante')",
     "choisirModeEmpV2('listemeuble')", "reinitialiserFiltresV2('empV2')", "fermerEmpV2()"])],
  // Deux aliments et le meuble (6 nov. 2026) : le faux classeur n'a que Syrah-Agneau et Chardonnay-Crabe — on en pose d'autres, en mémoire seulement
  ['chartier, selon SAQ, Curieux Bégin, notes', ["burgerV2Click('accords')", "choisirAlimentChartierV2('Agneau')",
    "ALL_ACCORDS.push({ cepage: 'Syrah', aliment: 'Romarin', nuance: 'du Rhône' }, { cepage: 'Grenache', aliment: 'Romarin', nuance: '' }, { cepage: 'Grenache', aliment: 'Ail', nuance: '' }); choisirAlimentChartierV2('Romarin')",
    "basculerAutresChartierV2(1)", "choisirAlimentChartierV2('Ail', 'Romarin')", "ouvrirFiltresV2('chartierV2')", "basculerFiltreV2('chartierV2', 'meuble')",
    "choisirFiltreV2('chartierV2', 'meuble', 'Cellier')", "choisirAlimentChartierV2('Romarin')", "reinitialiserFiltresV2('chartierV2')", "fermerChartierV2()",
    "burgerV2Click('selonsaq')", "fermerSelonSaqV2()", "burgerV2Click('curieuxbegin')", "choisirModeCurieuxBeginV2('horscave')", "fermerCurieuxBeginV2()",
    "burgerV2Click('notes')", "ouvrirNoteEditV2(2)", "fermerNoteEditV2()", "fermerNotesV2()"]],
  // Un accord nouveau ajouté en buvant (27 nov. 2026, l'utilisateur : « J'ai besoin de porc, je ne peux pas l'ajouter ») :
  // la même liste des accords partout, avec « + Ajouter » ; il entre dans config, choisi, puis écrit sur le vin avec Boire
  ['scan d\'un vin connu, boire', ["traiterResultatScanV2('" + UN + "')", "menuV2Click('boire')", "choisirBouteilleActionV2('boire', 1)",
    "basculerMenuAccordsListeV2('boireV2-accord')", "document.getElementById('boireV2-accord-ajouter').click()", { saisir: ['#boireV2-accord-champ', 'Porc'] },
    "confirmerAjoutAccordV2('boireV2-accord')", { saisir: ['#boireV2-plat', 'Agneau grillé'] }, "choisirNoteBoireV2(5)", "confirmerBoireV2()"]],
  // L'écran des doublons au cellier, sans bla-bla (27 nov. 2026, l'utilisateur, sur aperçu : « 3 ») : une ligne, chaque cépage en
  // petit titre, ses bouteilles (le nom en haut, l'emplacement dessous ; à droite le rond, puis le prix, comme la Liste d'achat :
  // 20 déc. 2026 ; un vin sans prix n'en montre pas) ; deux Chardonnay posés au cellier, en mémoire seulement
  ['Tri : les doublons au cellier', ["burgerV2Click('emplacements')", "choisirModeEmpV2('menage')",
    "ALL_DATA.push({ row: 91, bottle: 1, 'Code-barres': '0910000000001', Nom: 'Chardonnay Un', Couleur: 'Blanc', Cepage: 'Chardonnay', Appellation: 'Chablis', Meuble: 'Cellier', Rangee: '1', Espace: '4', Statut: 'En stock', Racheter: 'Oui', Prix: 21.8 }, { row: 92, bottle: 1, 'Code-barres': '0920000000002', Nom: 'Chardonnay Deux', Couleur: 'Blanc', Cepage: 'Chardonnay', Appellation: 'Navarra', Meuble: 'Cellier', Rangee: '3', Espace: '5', Statut: 'En stock', Racheter: 'Oui' }); var t = bouteillesMenageV2(); afficherDoublonsMenageV2('Cellier', groupesDoublonsMenageV2(t).filter(function(g) { return g.meuble === 'Cellier'; }), t)",
    "document.querySelector('#empV2-cartes .coche-panier').click()", "fermerEmpV2()"]],
  // Le remplaçant (3 nov. 2026) : le faux classeur n'a pas de rouge au cellier ni au Pigeonnier rouge — on en pose un, en mémoire seulement
  ['remplaçant après Boire', ["ALL_DATA.push({ row: 90, bottle: 1, 'Code-barres': '0900000000002', Nom: 'Malbec du Pigeonnier', Couleur: 'Rouge', Cepage: 'Malbec', Appellation: 'Cahors', Meuble: 'Pigeonnier', Rangee: '5', Espace: '2', Statut: 'En stock', Racheter: 'Oui' }); proposerRemplacantV2({ meuble: 'Cellier', rangee: '4', espace: '2' })",
    "document.querySelector('#remplacantV2-carte .carte').click()", "fermerFicheV2()", "fermerRemplacantV2()"]],
  // Seulement un cépage que le cellier n'a pas (20 déc. 2026, l'utilisateur : « le premier titre est cépage ») : une Syrah du
  // Pigeonnier d'une appellation nouvelle (le cellier a déjà la Syrah de Château Un) n'est pas proposée, la place reste libre ;
  // un Malbec, oui
  ['remplaçant : seulement un cépage nouveau', ["ALL_DATA.push({ row: 91, bottle: 1, 'Code-barres': '0900000000019', Nom: 'Syrah du Pigeonnier', Couleur: 'Rouge', Cepage: 'Syrah', Appellation: 'Cornas', Meuble: 'Pigeonnier', Rangee: '5', Espace: '3', Statut: 'En stock', Racheter: 'Oui' }); proposerRemplacantV2({ meuble: 'Cellier', rangee: '4', espace: '2' }); if (document.getElementById('remplacantV2Container').style.display === 'flex') throw new Error('une Syrah proposée')",
    "ALL_DATA.push({ row: 90, bottle: 1, 'Code-barres': '0900000000002', Nom: 'Malbec du Pigeonnier', Couleur: 'Rouge', Cepage: 'Malbec', Appellation: 'Cahors', Meuble: 'Pigeonnier', Rangee: '5', Espace: '2', Statut: 'En stock', Racheter: 'Oui' }); proposerRemplacantV2({ meuble: 'Cellier', rangee: '4', espace: '2' }); if (document.getElementById('remplacantV2-carte').textContent.indexOf('Malbec du Pigeonnier') === -1) throw new Error('le Malbec manque')",
    "fermerRemplacantV2()"]],
  ['scan, donner et déplacer', ["traiterResultatScanV2('" + CINQ + "')", "menuV2Click('donner')", "fermerActionBouteilleV2('donner')",
    "menuV2Click('deplacer')", "fermerDeplacerV2()", "fermerMenuActionV2()"]],
  ['scan, arrivée', ["traiterResultatScanV2('" + UN + "')", "menuV2Click('arrivee')", "basculerListePlacementV2('arriveeV2', 'meuble')",
    "choisirPlacementV2('arriveeV2', 'meuble', 'Réserve')", "fermerArriveeV2()"]],
  ['scan d\'un vin inconnu', ["traiterResultatScanV2('0036000291452')", "fermerVinInconnuV2()"]],
  // Une photo qui rate après avoir quitté l'écran (30 nov. 2026, sur l'iPad : « null is not an object (evaluating
  // 'this.parentNode.style') ») : le menu d'action redessiné pendant que sa photo charge, puis l'ancienne qui échoue — rien ne
  // plante, la nouvelle reste ; puis la photo du menu qui rate (son cadre caché) et celle d'une carte de la Cave (sa place gardée)
  ['photo qui rate', ["traiterResultatScanV2('" + UN + "')",
    "window.__vieille = document.querySelector('#menuActionV2-photo img'); ouvrirMenuActionV2(menuActionV2Context.code, menuActionV2Context.wineResult); window.__vieille.dispatchEvent(new Event('error'))",
    "document.querySelector('#menuActionV2-photo img').dispatchEvent(new Event('error'))", "fermerMenuActionV2()",
    "burgerV2Click('cave')", "document.querySelector('#caveV2Container .carte-photo img').dispatchEvent(new Event('error'))", "fermerCaveV2()"]],
  // Supprimer une note (30 nov. 2026, l'utilisateur, sur aperçu : « A ») : la note d'un sommelier, depuis Propositions — la
  // confirmation (le ✕ y renonce ; Curieux Bégin le recommande aussi : « le vin reste dans À découvrir »), puis, sa seule
  // recommandation, « Supprimer » touché deux fois (une seule suppression : il quitte À découvrir) ; une note d'accord, la même
  // confirmation (avant : effacée sans rien demander)
  ['supprimer une note', ["burgerV2Click('suggestions')", "document.querySelector('#suggestionsV2Container .histo-mets[onclick*=ouvrirSuggestionV2]').click()",
    "ALL_CURIEUXBEGIN.push({ codeSAQ: '10006', vin: 'Proposé Six', plat: 'Frites sauce', saison: '19', episode: '7', date: '2026-10-23' }); ouvrirSuppressionSuggestionV2()",
    "fermerRetraitV2(); ALL_CURIEUXBEGIN.pop()", "ouvrirSuppressionSuggestionV2()", "confirmerRetraitV2(); confirmerRetraitV2()",
    "fermerSuggestionsV2()", "burgerV2Click('notes')", "ouvrirNoteEditV2(2)", "supprimerNoteEditV2()", "confirmerRetraitV2()", "fermerNotesV2()"]],
  // Curieux Bégin, « Afficher » (30 nov. 2026, l'utilisateur : « Quand j'entre sur curieux, j'ai toutes les émissions et leurs
  // suggestions ») : en entrant, tout, rien de coché ; « Mes vins » = ceux que j'ai eus (Château Un, acheté) — une proposition
  // jamais achetée (Proposé Six, un accord ajouté en mémoire) va avec les « Vins à découvrir » ; le choix retouché se décoche
  ['Curieux Bégin : tout, mes vins, à découvrir', ["burgerV2Click('curieuxbegin')",
    "ALL_CURIEUXBEGIN.push({ codeSAQ: '10006', vin: 'Proposé Six', type: 'Vin rouge', prix: '22', plat: 'Frites sauce', recetteId: '8182', slug: 'frites-sauce', saison: '19', episode: '7', cepage: 'Merlot', photo: '', pays: 'France', appellation: 'Bordeaux' }); chargerCurieuxBeginV2()",
    "ouvrirFiltresV2('curieuxBeginV2')", "choisirModeCurieuxBeginV2('mesvins')", "choisirModeCurieuxBeginV2('horscave')",
    "choisirModeCurieuxBeginV2('horscave')", "fermerFiltresV2('curieuxBeginV2')", "fermerCurieuxBeginV2()"]],
  // La connexion qui coupe pendant la mise à jour de Curieux Bégin (30 nov. 2026, sur l'iPad : « Load failed ») : le serveur a
  // pu écrire, la page relit donc la liste en la rouvrant (avant : l'ancienne, gardée en mémoire) ; le message en français
  ['Curieux Bégin : la connexion coupe pendant la mise à jour', ["burgerV2Click('curieuxbegin')", "fermerCurieuxBeginV2()",
    "var f = window.fetch; window.fetch = function() { window.fetch = f; return Promise.reject(new TypeError('Load failed')); }; majCurieuxBeginBoucleV2(0)",
    "burgerV2Click('curieuxbegin')", "fermerCurieuxBeginV2()"]],
  ['Tri : doublons puis tournée', ["burgerV2Click('emplacements')", "choisirModeEmpV2('menage')", "document.querySelectorAll('#empV2-cartes .histo-groupe').forEach(function(g) { g.querySelector('.coche-panier').click(); })",
    "document.querySelector('#empV2-cartes .roundel').click()"].concat(new Array(8).fill("document.querySelector('#empV2-cartes .roundel') && document.querySelector('#empV2-cartes .roundel').click()"))],
  // Les doublons : on coche ceux qu'on garde (20 déc. 2026) ; « Confirmer » sans bouteille cochée d'un cépage s'arrête et le dit.
  // Le même vin en double au Tri (28 nov. 2026, l'utilisateur, sur sa tournée du matin) : un doublon sorti du cellier n'y fait
  // plus remonter une autre bouteille du même vin, le même vin deux fois à la Réserve passe après tout le
  // reste. Un faux aménagement, en mémoire seulement ; chaque écran de la tournée est montré sans l'écrire.
  ['Tri : le même vin en double', ["CONFIG.meubles = { Cellier: { '1': ['1', '2', '3', '4', '5'] }, Pigeonnier: { '1': ['1', '2', '3'] }, 'Réserve': { '1': ['1', '2'] } }; ALL_DATA = [{ row: 101, bottle: 1, 'Code-barres': '0900000000101', 'Code SAQ': '30101', Nom: 'Chenin Un', Couleur: 'Blanc', Cepage: 'Chenin blanc', Appellation: 'Western Cape', Meuble: 'Cellier', Rangee: '1', Espace: '1', Statut: 'En stock', Racheter: 'Oui', 'Date d\\'ajout': '2026-01-01' }, { row: 101, bottle: 2, 'Code-barres': '0900000000101', 'Code SAQ': '30101', Nom: 'Chenin Un', Couleur: 'Blanc', Cepage: 'Chenin blanc', Appellation: 'Western Cape', Meuble: 'Pigeonnier', Rangee: '1', Espace: '1', Statut: 'En stock', Racheter: 'Oui', 'Date d\\'ajout': '2026-01-02' }, { row: 102, bottle: 1, 'Code-barres': '0900000000102', 'Code SAQ': '30102', Nom: 'Chenin Deux', Couleur: 'Blanc', Cepage: 'Chenin blanc', Appellation: 'Swartland', Meuble: 'Cellier', Rangee: '1', Espace: '2', Statut: 'En stock', Racheter: 'Oui', 'Date d\\'ajout': '2026-03-01' }, { row: 103, bottle: 1, 'Code-barres': '0900000000103', 'Code SAQ': '30103', Nom: 'Chardonnay Un', Couleur: 'Blanc', Cepage: 'Chardonnay', Appellation: 'Languedoc', Meuble: 'Cellier', Rangee: '1', Espace: '3', Statut: 'En stock', Racheter: 'Oui', 'Date d\\'ajout': '2026-03-01' }, { row: 104, bottle: 1, 'Code-barres': '0900000000104', 'Code SAQ': '30104', Nom: 'Chardonnay Deux', Couleur: 'Blanc', Cepage: 'Chardonnay', Appellation: 'Navarra', Meuble: 'Cellier', Rangee: '1', Espace: '4', Statut: 'En stock', Racheter: 'Oui', 'Date d\\'ajout': '2026-03-01' }, { row: 105, bottle: 1, 'Code-barres': '0900000000105', 'Code SAQ': '30105', Nom: 'Grüner Un', Couleur: 'Blanc', Cepage: 'Grüner veltliner', Appellation: 'Burgenland', Meuble: '', Rangee: '', Espace: '', Statut: 'A ranger', Racheter: 'Oui', 'Date d\\'ajout': '2026-04-01' }, { row: 106, bottle: 1, 'Code-barres': '0900000000106', 'Code SAQ': '30106', Nom: 'Xarel-lo Un', Couleur: 'Blanc', Cepage: 'Xarel-lo', Appellation: 'Penedès', Meuble: '', Rangee: '', Espace: '', Statut: 'A ranger', Racheter: 'Oui', 'Date d\\'ajout': '2026-04-01' }, { row: 107, bottle: 1, 'Code-barres': '0900000000107', 'Code SAQ': '30107', Nom: 'Chablis Un', Couleur: 'Blanc', Cepage: 'Chardonnay', Appellation: 'Chablis', Meuble: '', Rangee: '', Espace: '', Statut: 'A ranger', Racheter: 'Oui', 'Date d\\'ajout': '2026-06-01' }, { row: 108, bottle: 1, 'Code-barres': '0900000000108', 'Code SAQ': '30108', Nom: 'Bordeaux Un', Couleur: 'Rouge', Cepage: 'Cabernet-Sauvignon', Appellation: 'Bordeaux Supérieur', Meuble: 'Réserve', Rangee: '1', Espace: '1', Statut: 'En stock', Racheter: 'Oui', 'Date d\\'ajout': '2026-02-01' }, { row: 108, bottle: 2, 'Code-barres': '0900000000108', 'Code SAQ': '30108', Nom: 'Bordeaux Un', Couleur: 'Rouge', Cepage: 'Cabernet-Sauvignon', Appellation: 'Bordeaux Supérieur', Meuble: 'Réserve', Rangee: '1', Espace: '2', Statut: 'En stock', Racheter: 'Oui', 'Date d\\'ajout': '2026-02-02' }, { row: 109, bottle: 1, 'Code-barres': '0900000000109', 'Code SAQ': '30109', Nom: 'Bordeaux Deux', Couleur: 'Rouge', Cepage: 'Cabernet-Sauvignon', Appellation: 'Bordeaux', Meuble: '', Rangee: '', Espace: '', Statut: 'A ranger', Racheter: 'Oui', 'Date d\\'ajout': '2026-05-01' }]",
    "burgerV2Click('emplacements')", "choisirModeEmpV2('menage')", "document.querySelector('#empV2-cartes .roundel').click()", "[...document.querySelectorAll('#empV2-cartes .carte')].filter(function(c) { return c.innerText.indexOf('Chenin Deux') === 0 && c.innerText.indexOf('C-1-') !== -1; }).forEach(function(c) { c.querySelector('.coche-panier').click(); })", "document.querySelector('#empV2-cartes .roundel').click()", "[...document.querySelectorAll('#empV2-cartes .carte')].filter(function(c) { return c.innerText.indexOf('Chardonnay Un') === 0 && c.innerText.indexOf('C-1-') !== -1; }).forEach(function(c) { c.querySelector('.coche-panier').click(); })", "document.querySelector('#empV2-cartes .roundel').click()", "MENAGE_V2.tournee && (MENAGE_V2.tournee.etape = 1, afficherEtapeMenageV2())", "MENAGE_V2.tournee && (MENAGE_V2.tournee.etape = 2, afficherEtapeMenageV2())", "MENAGE_V2.tournee && (MENAGE_V2.tournee.etape = 3, afficherEtapeMenageV2())", "MENAGE_V2.tournee && (MENAGE_V2.tournee.etape = 4, afficherEtapeMenageV2())", "MENAGE_V2.tournee && (MENAGE_V2.tournee.etape = 5, afficherEtapeMenageV2())", "MENAGE_V2.tournee && (MENAGE_V2.tournee.etape = 6, afficherEtapeMenageV2())", "MENAGE_V2.tournee && (MENAGE_V2.tournee.etape = 7, afficherEtapeMenageV2())", "MENAGE_V2.tournee && (MENAGE_V2.tournee.etape = 8, afficherEtapeMenageV2())", "MENAGE_V2.tournee && (MENAGE_V2.tournee.etape = 9, afficherEtapeMenageV2())", "MENAGE_V2.tournee && (MENAGE_V2.tournee.etape = 10, afficherEtapeMenageV2())", "MENAGE_V2.tournee && (MENAGE_V2.tournee.etape = 11, afficherEtapeMenageV2())"]],
  // Deux bouteilles du même vin ne s'échangent jamais : celle d'« À ranger » monte au Pigeonnier, celle de la Réserve garde sa place
  ['Tri : deux bouteilles du même vin', ["CONFIG.meubles = { Cellier: { '4': ['1'] }, Pigeonnier: { '4': ['1'] }, 'Réserve': { '1': ['1', '2'] } }; ALL_DATA = [{ row: 201, bottle: 1, 'Code-barres': '0900000000201', 'Code SAQ': '30201', Nom: 'Merlot Un', Couleur: 'Rouge', Cepage: 'Merlot', Appellation: 'Bordeaux', Meuble: 'Cellier', Rangee: '4', Espace: '1', Statut: 'En stock', Racheter: 'Oui', 'Date d\\'ajout': '2026-01-01' }, { row: 202, bottle: 1, 'Code-barres': '0900000000202', 'Code SAQ': '30202', Nom: 'Gamay Un', Couleur: 'Rouge', Cepage: 'Gamay', Appellation: 'Beaujolais', Meuble: 'Réserve', Rangee: '1', Espace: '1', Statut: 'En stock', Racheter: 'Oui', 'Date d\\'ajout': '2026-01-01' }, { row: 202, bottle: 2, 'Code-barres': '0900000000202', 'Code SAQ': '30202', Nom: 'Gamay Un', Couleur: 'Rouge', Cepage: 'Gamay', Appellation: 'Beaujolais', Meuble: '', Rangee: '', Espace: '', Statut: 'A ranger', Racheter: 'Oui', 'Date d\\'ajout': '2026-05-01' }, { row: 203, bottle: 1, 'Code-barres': '0900000000203', 'Code SAQ': '30203', Nom: 'Gamay Deux', Couleur: 'Rouge', Cepage: 'Gamay', Appellation: 'Brouilly', Meuble: 'Réserve', Rangee: '1', Espace: '2', Statut: 'En stock', Racheter: 'Oui', 'Date d\\'ajout': '2026-08-01' }]",
    "burgerV2Click('emplacements')", "choisirModeEmpV2('menage')", "MENAGE_V2.tournee && (MENAGE_V2.tournee.etape = 1, afficherEtapeMenageV2())", "MENAGE_V2.tournee && (MENAGE_V2.tournee.etape = 2, afficherEtapeMenageV2())", "MENAGE_V2.tournee && (MENAGE_V2.tournee.etape = 3, afficherEtapeMenageV2())", "MENAGE_V2.tournee && (MENAGE_V2.tournee.etape = 4, afficherEtapeMenageV2())", "MENAGE_V2.tournee && (MENAGE_V2.tournee.etape = 5, afficherEtapeMenageV2())", "MENAGE_V2.tournee && (MENAGE_V2.tournee.etape = 6, afficherEtapeMenageV2())", "MENAGE_V2.tournee && (MENAGE_V2.tournee.etape = 7, afficherEtapeMenageV2())", "MENAGE_V2.tournee && (MENAGE_V2.tournee.etape = 8, afficherEtapeMenageV2())", "MENAGE_V2.tournee && (MENAGE_V2.tournee.etape = 9, afficherEtapeMenageV2())", "MENAGE_V2.tournee && (MENAGE_V2.tournee.etape = 10, afficherEtapeMenageV2())", "MENAGE_V2.tournee && (MENAGE_V2.tournee.etape = 11, afficherEtapeMenageV2())"]],
  // L'étiquette d'une bouteille du plan, puis la suivante en glissant (28 nov. 2026, l'utilisateur : sur la 2e de deux bouteilles
  // du même vin, glisser repartait de la 1re) : les cinq Plein Cinq de la Réserve, on touche le 3e
  ['plan : glisser d\'une étiquette à l\'autre', ["CONFIG.meubles['Réserve'] = { '1': ['1', '2', '3', '4', '5'] }", "burgerV2Click('emplacements')",
    "document.querySelector(\".emp-rangee[data-meuble='Réserve'][data-rangee='1']\").click()",
    "document.querySelectorAll(\".emp-rangee[data-meuble='Réserve'][data-rangee='1'] .cercle\")[2].click()", "glisserPhotoV2(1)", "glisserPhotoV2(-1)", "glisserPhotoV2(-1)", "fermerPhotoV2()"]],
  // La fin du Tri (28 nov. 2026, l'utilisateur, sur aperçu : « 3 ») : la liste des bouteilles déplacées, par meuble, la place
  // à droite ; toucher un vin ouvre sa fiche, le ✕ ramène à la liste
  ['Tri : la liste de la fin', ["burgerV2Click('emplacements')", "choisirModeEmpV2('menage')"].concat(new Array(10).fill("document.getElementById('empV2-cartes').innerText.indexOf('Tournée terminée') === -1 && document.querySelector('#empV2-cartes .roundel') && document.querySelector('#empV2-cartes .roundel').click()")).concat([
    "document.querySelector('#empV2-cartes .emp-bloc + .emp-bloc .carte').click()", "fermerFicheV2()"])],
  // Le Pigeonnier poursuit le cellier, la Réserve poursuit les deux (28 nov. 2026, l'utilisateur) : la Syrah, que ni le cellier
  // ni le Pigeonnier n'ont, monte à la place du 2e Merlot ; la 2e bouteille d'un vin du cellier quitte la Réserve (un double)
  ['Tri : chaque meuble poursuit ceux du dessus', ["CONFIG.meubles = { Cellier: { '4': ['1', '2'] }, Pigeonnier: { '4': ['1'] }, 'Réserve': { '1': ['1'] } }; ALL_DATA = [{ row: 301, bottle: 1, 'Code-barres': '0900000000301', 'Code SAQ': '30301', Nom: 'Merlot Un', Couleur: 'Rouge', Cepage: 'Merlot', Appellation: 'Bordeaux', Meuble: 'Cellier', Rangee: '4', Espace: '1', Statut: 'En stock', Racheter: 'Oui', 'Date d\\'ajout': '2026-01-01' }, { row: 302, bottle: 1, 'Code-barres': '0900000000302', 'Code SAQ': '30302', Nom: 'Tempranillo Un', Couleur: 'Rouge', Cepage: 'Tempranillo', Appellation: 'Ribera del Duero', Meuble: 'Cellier', Rangee: '4', Espace: '2', Statut: 'En stock', Racheter: 'Oui', 'Date d\\'ajout': '2026-01-01' }, { row: 302, bottle: 2, 'Code-barres': '0900000000302', 'Code SAQ': '30302', Nom: 'Tempranillo Un', Couleur: 'Rouge', Cepage: 'Tempranillo', Appellation: 'Ribera del Duero', Meuble: 'Réserve', Rangee: '1', Espace: '1', Statut: 'En stock', Racheter: 'Oui', 'Date d\\'ajout': '2026-01-01' }, { row: 303, bottle: 1, 'Code-barres': '0900000000303', 'Code SAQ': '30303', Nom: 'Merlot Deux', Couleur: 'Rouge', Cepage: 'Merlot', Appellation: 'Saint-Émilion', Meuble: 'Pigeonnier', Rangee: '4', Espace: '1', Statut: 'En stock', Racheter: 'Oui', 'Date d\\'ajout': '2026-02-01' }, { row: 304, bottle: 1, 'Code-barres': '0900000000304', 'Code SAQ': '30304', Nom: 'Syrah Un', Couleur: 'Rouge', Cepage: 'Syrah', Appellation: 'Côtes du Rhône', Meuble: '', Rangee: '', Espace: '', Statut: 'A ranger', Racheter: 'Oui', 'Date d\\'ajout': '2026-04-01' }, { row: 305, bottle: 1, 'Code-barres': '0900000000305', 'Code SAQ': '30305', Nom: 'Tempranillo Deux', Couleur: 'Rouge', Cepage: 'Tempranillo', Appellation: 'Rioja', Meuble: '', Rangee: '', Espace: '', Statut: 'A ranger', Racheter: 'Oui', 'Date d\\'ajout': '2026-03-01' }]",
    "burgerV2Click('emplacements')", "choisirModeEmpV2('menage')", "MENAGE_V2.tournee && (MENAGE_V2.tournee.etape = 1, afficherEtapeMenageV2())", "MENAGE_V2.tournee && (MENAGE_V2.tournee.etape = 2, afficherEtapeMenageV2())", "MENAGE_V2.tournee && (MENAGE_V2.tournee.etape = 3, afficherEtapeMenageV2())", "MENAGE_V2.tournee && (MENAGE_V2.tournee.etape = 4, afficherEtapeMenageV2())", "MENAGE_V2.tournee && (MENAGE_V2.tournee.etape = 5, afficherEtapeMenageV2())"]],
  // « Partager la liste » de la Cave (28 nov. 2026, l'utilisateur, sur aperçu : « 2 ») : le texte qui part (montré dans la
  // page pour la photo), la copie quand l'appareil ne partage pas, la liste vide. Le partage et la copie sont imités.
  ['cave : partager la liste', ["burgerV2Click('cave')", "choisirFiltreV2('caveV2', 'couleur', 'Rouge')", "ouvrirFiltresV2('caveV2')",
    "window.__msg = []; var __am = afficherMessage; afficherMessage = function(m) { window.__msg.push(m); __am(m); }; navigator.share = function(d) { window.__partage = d.text; return Promise.resolve(); }; document.querySelector('#caveV2-filtres .roundel').click()",
    "document.getElementById('caveV2-cartes').innerHTML = window.__partage.split('\\n').map(function(l) { return '<div>' + l + '</div>'; }).join('')",
    "navigator.share = undefined; navigator.clipboard.writeText = function(t) { window.__copie = t; return Promise.resolve(); }; document.querySelector('#caveV2-filtres .roundel').click()",
    { saisir: ['#caveV2-f-nom', 'zzzz'] }, "document.querySelector('#caveV2-filtres .roundel').click()",
    "document.getElementById('caveV2-compte').textContent = window.__msg.join(' | ') + (window.__copie === window.__partage ? ' | copie identique' : ' | copie différente')",
    "fermerFiltresV2('caveV2')", "fermerCaveV2()"]],
  ['hors tri : arrivée et déplacer', ["traiterResultatScanV2('" + UN + "')", "menuV2Click('arrivee')", "arriveeARangerV2(true)", "burgerV2Click('emplacements')", "fermerEmpV2()",
    "traiterResultatScanV2('" + CINQ + "')", "menuV2Click('deplacer')", "document.querySelector('#deplacerV2-bouteille-menu .item-liste').click()", "deplacerARangerV2(true)"]],
  ['importer des achats', ["burgerV2Click('importachats')", { saisir: ['#importAchatsV2-texte', HISTORIQUE_SAQ] }, "lireImportAchatsV2()", "importerAchatsV2()",
    "fermerImportAchatsV2()", "ouvrirFicheV2('" + UN + "', 'cave')"]],
  // Les quantités (29 nov. 2026, l'utilisateur : « Si je veux un portrait exact, les qte sont nécessaires ») : elles complètent les
  // achats déjà importés, puis les bouteilles achetées jamais vues entrent à l'Historique (« Import SAQ ») ; recommencé : rien.
  // L'import fini, le rond « Importer » disparaît (28 nov. 2026 : il restait affiché sans plus rien à faire)
  ['importer des achats : les quantités', ["burgerV2Click('importachats')", { saisir: ['#importAchatsV2-texte', HISTORIQUE_APP_SAQ] }, "lireImportAchatsV2()",
    "importerAchatsV2()", "fermerImportAchatsV2()", "burgerV2Click('importachats')", { saisir: ['#importAchatsV2-texte', HISTORIQUE_APP_SAQ] }, "lireImportAchatsV2()",
    "importerAchatsV2()", "fermerImportAchatsV2()", "burgerV2Click('historique')"]],
  // Un plat écrit sur une ligne « Import SAQ » (5 déc. 2026, l'utilisateur y pose ses notes personnelles : le plat restait caché
  // derrière « Import SAQ », dans l'Historique comme dans la Recherche) : le plat paraît ; sans appréciation, le rond blanc reste
  // (« faudrait garder au moins le point blanc ») ; une appréciation choisie, le rond prend sa couleur
  ['un plat sur une ligne « Import SAQ »', ["burgerV2Click('importachats')", { saisir: ['#importAchatsV2-texte', HISTORIQUE_APP_SAQ] }, "lireImportAchatsV2()",
    "importerAchatsV2()", "fermerImportAchatsV2()", "burgerV2Click('historique')", "document.querySelector('#histoV2-cartes .entree-import').click()",
    { saisir: ['#histoEditV2-plat', 'Côtes levées BBQ à la mijoteuse'] }, "sauverHistoEditV2()",
    "var c = [].find.call(document.querySelectorAll('#histoV2-cartes .entree-histo'), function(e) { return e.textContent.indexOf('Côtes levées BBQ') !== -1; }); if (!c) throw new Error('le plat reste caché dans l\\'Historique'); if (!c.classList.contains('entree-import')) throw new Error('le rond blanc a disparu')",
    "var c = [].find.call(document.querySelectorAll('#histoV2-cartes .entree-histo'), function(e) { return e.textContent.indexOf('Côtes levées BBQ') !== -1; }); c.click()", "choisirNoteHistoEditV2(4)", "sauverHistoEditV2()",
    "var c = [].find.call(document.querySelectorAll('#histoV2-cartes .entree-histo'), function(e) { return e.textContent.indexOf('Côtes levées BBQ') !== -1; }); if (!c.classList.contains('note-4') || c.classList.contains('entree-import')) throw new Error('le rond ne prend pas la couleur de l\\'appréciation')",
    "fermerHistoV2()", "ouvrirRechercheV2()", { saisir: ['#rechercheV2-champ', 'cotes levees'] }, "lancerRechercheV2()",
    "if (document.getElementById('rechercheV2-cartes').textContent.indexOf('Côtes levées BBQ') === -1) throw new Error('le plat reste caché dans la Recherche')",
    "fermerRechercheV2()"]],
  // 27 nov. 2026 (trois vins d'une Facture « introuvables ») : le 1er, déjà dans la cave, entre sans demander à la SAQ ; un vin
  // sans code-barres nulle part : « Pas de code-barres à la SAQ pour ce vin » ; un vin dont la SAQ refuse la page : le
  // catalogue donne sa fiche et son code-barres, il entre
  // 24 déc. 2026 (l'utilisateur, sur aperçu : « 1 ») : la succursale et la date de la facture sous le titre ; corrigées au toucher, figées
  // au premier vin entré ; l'achat s'inscrit à sa visite ; pas lues : la liste s'ouvre, la date du jour
  ['facture : succursale et date', ["burgerV2Click('facture')", { fichier: ['#recuV2-fichier', 'recu.png'] },
    "if (JSON.stringify(RECU_V2_VISITE) !== JSON.stringify({ jour: '2026-10-23', succursale: 'SAQ Laval' })) throw new Error(JSON.stringify(RECU_V2_VISITE))",
    "ouvrirDateRecuV2()", "choisirDateRecuV2('2999-01-01'); if (RECU_V2_VISITE.jour !== '2026-10-23') throw new Error('une date à venir')", "choisirDateRecuV2('2026-10-22')",
    "ouvrirSuccursaleRecuV2()", "choisirSuccursaleRecuV2('')", "ouvrirSuccursaleRecuV2()", "toutesSuccursalesRecuV2()", { saisir: ['#recuValidationV2-succ-filtre', 'joli'] },
    "document.querySelector('#recuValidationV2-succ-liste .item-liste').click()", "if (RECU_V2_VISITE.succursale !== 'SAQ Joliette - Centre-ville') throw new Error(RECU_V2_VISITE.succursale)",
    "confirmerRecuVinV2()", "ouvrirSuccursaleRecuV2(); if (document.querySelector('#recuValidationV2-succ-menu.ouvert')) throw new Error('la visite a changé après un vin')",
    "fermerRecuV2()", "burgerV2Click('histoachats')", "if (document.getElementById('histoAchatsV2Container').textContent.indexOf('SAQ Joliette - Centre-ville') === -1) throw new Error('la succursale manque aux Achats')", "fermerHistoAchatsV2()",
    "var vrai = appelBackend; window.appelBackend = function(a, d, o) { return a === 'extraireRecuSAQ' ? Promise.resolve({ success: true, items: [{ codeSAQ: '10002', nom: 'Blanc Deux', qte: 1 }], date: '', succursale: null }) : vrai(a, d, o); }; ouvrirRecuV2()",
    { fichier: ['#recuV2-fichier', 'recu.png'] }, "if (!document.querySelector('#recuValidationV2-succ-menu.ouvert') || RECU_V2_VISITE.jour !== dateIsoV2()) throw new Error('la liste devait s\\'ouvrir')", "fermerRecuV2()"]],
  ['facture SAQ', ["burgerV2Click('facture')", { fichier: ['#recuV2-fichier', 'recu.png'] }, "confirmerRecuVinV2()",
    { saisir: ['#recuValidationV2-codesaq', '15528880'] }, "confirmerRecuVinV2()", { saisir: ['#recuValidationV2-codesaq', '15528870'] }, "confirmerRecuVinV2()",
    "passerRecuVinV2()", "fermerRecuV2()"]],
  // Le Mode d'emploi (5 déc. 2026 : les visites page par page, dans l'ordre de la vie d'une bouteille) : tout le tour, une étape
  // à la fois (55 « › » au dernier bout : au-delà de la dernière, la visite est finie et « › » ne fait plus rien), le « ‹ » d'une page à
  // l'autre, une page seule jusqu'au bout, une question, et la sortie au milieu d'une visite. Rien ne doit partir au serveur
  // en écriture ; le Tri montré ne garde pas sa tournée.
  // Le tour est joué en quatre bouts qui se chevauchent (24 déc. 2026 : le banc va plus vite) : [la page de départ, le nombre de « › »].
  ...[[0, 67], [7, 58], [13, 39]].map(([page, n]) => ['visites, à partir de la page ' + page, ["burgerV2Click('modeemploi')", "lancerVisiteV2(" + page + ", 0, true)"]
    .concat(new Array(n).fill("avancerVisiteV2(1)"), ["quitterVisiteV2()"])]),
  ['mode d\'emploi et visites', ["burgerV2Click('modeemploi')", "basculerVoletsV2('modeEmploiV2-', 'visites')",
    "document.querySelector('#modeEmploiV2-visites .item-liste').click()", "lancerVisiteV2(18, 0, true)"].concat(new Array(55).fill("avancerVisiteV2(1)"),
    ["lancerVisiteV2(2, 0, true)", "avancerVisiteV2(-1)", "quitterVisiteV2()",
     "document.querySelectorAll('#modeEmploiV2-visites .item-liste.accordeon-1')[4].click()", "avancerVisiteV2(1)", "avancerVisiteV2(1)", "avancerVisiteV2(1)",
     "basculerVoletsV2('modeEmploiV2-', 'questions')", "document.querySelectorAll('#modeEmploiV2-questions .item-liste')[3].click()",
     "avancerVisiteV2(-1)", "quitterVisiteV2()",
     "if (localStorage.getItem(CLE_STOCKAGE_MENAGE_V2)) throw new Error('le Tri de la visite a gardé sa tournée')", "fermerModeEmploiV2()"])],
  // La valeur de la cave (5 déc. 2026, pour l'assureur ; sur aperçu : « 2 », l'anneau) : par Outils, rien de déclaré (l'anneau
  // vide, pas de point doré) ; Déclarer, ✕ (rien d'inscrit) ; « Autre montant » pas clair (refusé, rien d'écrit), puis 50 $ touché
  // deux fois (une seule déclaration) : la cave vaut plus, le point doré s'allume à côté d'Outils et de la page ; la déclaration
  // touchée se corrige au premier millier rond (le point s'éteint) ; un vin sans prix ouvre sa fiche, le ✕ ramène à la page ;
  // la liste à partager ; sans réseau, rien ne part ; « Données » reprend les déclarations
  ['valeur de la cave', ["toggleMenuV2(); basculerSousMenuV2('burgerV2-outils')", "burgerV2Click('valeur')", "ouvrirDeclarerV2()", "fermerDeclarerV2()",
    "ouvrirDeclarerV2()", "choisirMontantDeclarerV2(-1)", { saisir: ['#declarerV2-autre', '1.234,56'] }, "confirmerDeclarerV2()",
    { saisir: ['#declarerV2-autre', '50'] }, "confirmerDeclarerV2(); confirmerDeclarerV2()",
    "toggleMenuV2(); basculerSousMenuV2('burgerV2-outils')", "toggleMenuV2(); burgerV2Click('valeur')",
    "document.querySelector('#valeurV2-blocs .entree-histo').click()", "choisirMontantDeclarerV2(1)", "confirmerDeclarerV2()",
    "toggleMenuV2(); basculerSousMenuV2('burgerV2-outils')", "toggleMenuV2(); burgerV2Click('valeur')",
    "document.querySelector('#valeurV2-blocs .carte[onclick*=ouvrirFicheV2]').click()", "fermerFicheV2()",
    "var t = texteValeurV2(); if (!/^Valeur de la cave — /.test(t) || t.indexOf('CELLIER — ') === -1 || t.indexOf('Sans prix') === -1) throw new Error(t)",
    "afficherHorsLigneV2(Date.now()); ouvrirDeclarerV2(); confirmerDeclarerV2()", "fermerDeclarerV2(); document.getElementById('accueilV2-horsligne').style.display = 'none'",
    "burgerV2Click('refresh')"]],
  // Hors ligne (12 nov. 2026) : le cadre de l'accueil, la bande du bas sur une page et sur le menu, puis le retour du réseau ;
  // ensuite (15 nov. 2026) un seul raté — le réseau revient avant le 2e essai, 5 s plus tard : pas de bande ; puis la vraie perte
  // du réseau en cours de route (le téléphone l'annonce, le 2e essai rate : la bande) et son retour (resynchronisation tout de suite)
  ['hors ligne', ["afficherHorsLigneV2(Date.now() - 600000)", "burgerV2Click('cave')", "cacherToutesPagesV2(); toggleMenuV2()",
    "toggleMenuV2(); document.getElementById('accueilV2-horsligne').style.display = 'none'; burgerV2Click('cave')",
    "cacherToutesPagesV2(); window.fetchVrai = window.fetch; window.fetch = function() { return Promise.reject(new TypeError('Load failed')); }; verifierReseauV2()",
    "window.fetch = window.fetchVrai", "burgerV2Click('cave')",
    "cacherToutesPagesV2(); window.fetch = function() { return Promise.reject(new TypeError('Load failed')); }; window.dispatchEvent(new Event('offline'))",
    "burgerV2Click('cave')", "window.fetch = window.fetchVrai; window.dispatchEvent(new Event('online'))"]]
];
