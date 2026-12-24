/* ============================================================
   © 2026 Dionysos — Tous droits réservés
   SCRIPTS-MODE-EMPLOI-V2.JS
   Le Mode d'emploi (menu, 5 nov. 2026, l'utilisateur) : la présentation (« un sommelier dans ta poche » : Dionysos se
   présente lui-même, au « je », 4 déc. 2026),
   les visites guidées (page par page, dans l'ordre de la vie d'une bouteille : de la SAQ à la table, 5 déc. 2026), les
   questions (« Je veux… » → la visite part de l'étape qui y répond).
   Une visite montre les VRAIS écrans de l'app, avec les vrais vins : ce dont on parle s'allume en or (.visite-cible),
   une bulle l'explique (une carte ivoire, la page assombrie autour de ce qu'elle montre). Rien ne s'enregistre pendant une
   visite : un voile (.visite) couvre l'app, seule la bulle répond au doigt ; la caméra ne s'allume jamais.
============================================================ */

// ==================== LA PRÉSENTATION ====================
// Dionysos parle, au « je » ; la cave d'abord, puis la SAQ, ses listes, quoi servir, le rangement, sa mémoire. Des meubles
// en exemple (le cellier, l'armoire, le sous-sol), jamais les nôtres.
var PRESENTATION_V2 = {
  titre: "Un sommelier dans ta poche",
  accroche: [
    "Je suis Dionysos. Oui, le dieu du vin ! J'ai quitté l'Olympe pour ta poche.",
    "Je tiens la cave et je te parle d'elle. Je te dis ce que tu as, ce qui te manque et quoi servir ce soir."
  ],
  blocs: [
    ["🍾 La cave, je la connais par cœur", "Chaque bouteille, je sais où elle dort, dans le cellier, l'armoire ou au sous-sol.<br>Chaque vin, je garde sa photo, ses cépages, son appellation, son producteur, son prix à jour à la SAQ et son portrait de dégustation (arômes, acidité, corps, sucre).<br>Je retiens aussi la note de dégustation, avec quoi il se marie et si tu veux le racheter.<br>Tu reviens de la SAQ ? Prends la facture en photo. Je lis les vins, tu valides, et les voilà dans la cave, prêts à ranger.<br>Et pour l'assureur, je te dis combien vaut la cave, bouteille par bouteille."],
    ["📷 À la SAQ, je suis avec toi", "Une bouteille à la main, tu te demandes « Est-ce que j'en ai déjà ? » Scanne-la. Je te dis combien tu en as et où elle dort, ce qu'en disent les autres sommeliers et si Curieux Bégin l'a proposée. Il fait sombre ? J'ai une lampe. Pas de réseau entre les murs de béton ? J'ai la succursale en mémoire."],
    ["🛒 Je te prépare six listes", "Les essentiels qui manquent.<br>Ce qu'il faut racheter.<br>Les favoris de chaque cépage.<br>Les vins qu'on t'a recommandés.<br>Les vins en promo que tu n'as jamais eus.<br>Ceux à ne plus racheter.<br>J'y mets les prix de la SAQ, leurs hausses et leurs baisses, les rabais, les points bonis et ce que la succursale a en stock. Je te montre même le chemin vers celle qui l'a."],
    ["🍽️ Ce soir, je te dis quoi servir", "C'est saumon ? Je sors les bouteilles qui vont avec. Je connais les accords de Chartier, de la SAQ et de Curieux Bégin. Et les phrases entendues ici et là (« asperge et crabe appellent un chablis »), je les retiens pour toi."],
    ["🧹 Je range la cave", "Les meubles ont un rang. Au premier, je donne la plus belle sélection, avec le plus de cépages possible, puis le plus d'appellations. Je calcule la tournée et je te dis quoi sortir, quoi ranger. Toi, tu portes. Tu viens de boire une bouteille du cellier ? Je te dis laquelle prendre dans l'armoire pour la remplacer."],
    ["🥂 Je me souviens de tout", "Avec quel plat tu l'as bue, et combien de verres elle méritait. Je dessine les goûts de la maison en tartes dorées (les pays, les couleurs, les pastilles, les cépages). Touche une part et je t'ouvre ses vins."],
    ["🔒 La cave reste à la maison", "Je ne travaille que pour la maison. Pas d'abonnement, pas de pub. Les vins vivent dans le classeur Google de la maison, protégé par un mot de passe."],
    ["Confidentialité de l'app", "Je ne collecte aucune donnée."]
  ],
  avis: "★★★★★<br>« Modestement, je me donne cinq étoiles. »<br>— Dionysos"
};

// ==================== LES ÉCRANS D'UNE VISITE ====================
// Chaque écran s'ouvre par les fonctions de l'app, comme un tap — jamais la caméra, jamais une écriture.
// Le vin montré (fiche, écran d'un vin, ses formulaires) : vinDeLaVisiteV2, toujours le même.
var ECRANS_VISITE_V2 = {
  accueil: function() {},
  menu: function() { toggleMenuV2(); },
  menuAccord: function() { toggleMenuV2(); basculerSousMenuV2('burgerV2-accord'); },
  menuHistorique: function() { toggleMenuV2(); basculerSousMenuV2('burgerV2-historique'); },
  menuOutils: function() { toggleMenuV2(); basculerSousMenuV2('burgerV2-outils'); },
  achat: ouvrirAchatV2,
  achatFiltres: function() { ouvrirAchatV2(); ouvrirFiltresV2('achatV2'); },
  action: function() { ecranVinVisiteV2(function(code) { ouvrirMenuActionV2(code, wineResultDepuisMemoireV2(code)); }); },
  inconnu: function() { afficherVinInconnuV2('', '', null); },
  facture: ouvrirRecuV2,
  arrivee: function() { formulaireVinVisiteV2(ouvrirArriveeV2, 4); },   // cinq bouteilles au plus : « + » refuserait
  emp: ouvrirEmpV2,
  empFiltres: function() { ouvrirEmpV2(); ouvrirFiltresV2('empV2'); },
  empTri: function() { garderTriVisiteV2(); ouvrirEmpV2(); choisirModeEmpV2('menage'); },
  deplacer: function() { formulaireVinVisiteV2(ouvrirDeplacerV2); },
  deplacerPlace: function() {
    formulaireVinVisiteV2(function() {
      ouvrirDeplacerV2();
      var b = bottlesActivesV2()[0];
      if (b) choisirBouteilleDeplacer(b.row || menuActionV2Context.wineResult.row, b.bottle);
    });
  },
  cave: ouvrirCaveV2,
  caveFiltres: function() { ouvrirCaveV2(); ouvrirFiltresV2('caveV2'); },
  fiche: function() { ecranVinVisiteV2(function(code) { ouvrirFicheV2(code, null); }); },
  editFiche: function() { ecranVinVisiteV2(function(code) { ouvrirFicheV2(code, null); ouvrirEditFicheV2(); }); },
  boire: function() { formulaireVinVisiteV2(function() { ouvrirBoireV2(); bouteilleVisiteV2('boire'); }); },
  donner: function() { formulaireVinVisiteV2(function() { ouvrirDonnerV2(); bouteilleVisiteV2('donner'); }); },
  histo: ouvrirHistoV2,
  histoFiltres: function() { ouvrirHistoV2(); ouvrirFiltresV2('histoV2'); },
  histoachats: ouvrirHistoAchatsV2,
  histoachatsFiltres: function() { ouvrirHistoAchatsV2(); ouvrirFiltresV2('histoAchatsV2'); },
  profil: ouvrirProfilV2,
  recherche: ouvrirRechercheV2,
  rechercheFiltres: function() { ouvrirRechercheV2(); ouvrirFiltresV2('rechercheV2'); },
  chartier: ouvrirChartierV2,
  chartierFiltres: function() { ouvrirChartierV2(); ouvrirFiltresV2('chartierV2'); },
  selonsaq: ouvrirSelonSaqV2,
  selonsaqFiltres: function() { ouvrirSelonSaqV2(); ouvrirFiltresSelonSaqV2(); },
  curieuxbegin: ouvrirCurieuxBeginV2,
  cbFiltres: function() { ouvrirCurieuxBeginV2(); ouvrirFiltresV2('curieuxBeginV2'); },
  notes: ouvrirNotesV2,
  notesFiltres: function() { ouvrirNotesV2(); ouvrirFiltresV2('notesV2'); },
  suggestions: ouvrirSuggestionsV2,
  suggestionsFiltres: function() { ouvrirSuggestionsV2(); ouvrirFiltresV2('suggestionsV2'); },
  sanscepage: ouvrirSansCepageV2,
  importachats: ouvrirImportAchatsV2,
  valeur: ouvrirValeurV2
};

// ==================== LES VISITES ====================
// Le fil : la vie d'une bouteille (4 déc. 2026, l'utilisateur : « Oui »), pas l'ordre du menu. Des moments, chacun ses pages ;
// une page = son écran, ses étapes de haut en bas (un bouton à la fois, l'entonnoir aussi), et le pont vers la suivante
// (suite : montré seulement quand on fait tout le tour). La première étape dit où l'on est et comment y venir.
// Une étape : ce qu'elle allume (cible, un sélecteur), son texte, son écran s'il change, et la question à laquelle elle
// répond (facultative) — la liste « Questions » en est faite. Dionysos parle au « je », sans deux-points.
var VISITES_V2 = [
  { moment: "Pour commencer", pages: [
    { titre: "L'accueil", ecran: 'accueil', suite: "Prêt ? On part à la SAQ.", etapes: [
      { cible: "#accueilV2-titre",
        texte: "Tu es sur l'accueil. Je m'ouvre ici, et j'y reviens quand tu fermes une page. Les quatre boutons du haut te mènent partout." },
      { cible: "#topNavV2 [onclick*='startScanFromHomeV2']", question: "Je veux savoir si j'ai déjà ce vin",
        texte: "Le scanner. Vise le code-barres d'une bouteille. Je te dis si tu l'as, combien il en reste et où elles dorment. Il fait sombre ? Une lampe apparaît sous le ✕. Le code ne passe pas ? Touche « Entrée manuelle »." },
      { cible: "#topNavV2 [onclick*='ouvrirSAQV2']",
        texte: "Le logo de la SAQ ouvre son app, ou son site si tu ne l'as pas." },
      { cible: "#topNavV2 [onclick*='ouvrirRechercheV2']",
        texte: "La loupe cherche un mot partout d'un coup. Je te la montre à table." },
      { cible: "#topNavV2 [onclick*='toggleMenuV2']",
        texte: "Le menu. Chaque page y a sa ligne." },
      { ecran: 'menuHistorique', cible: "#burgerV2-historique",
        texte: "Historique s'ouvre sur les dégustations et les achats." },
      { ecran: 'menuAccord', cible: "#burgerV2-accord",
        texte: "Accord selon… s'ouvre sur cinq façons de trouver le vin d'un plat." },
      { ecran: 'menuOutils', cible: "#burgerV2-outils",
        texte: "Outils, c'est l'entretien. Un point doré à côté d'Outils te dit qu'un travail t'attend." },
      { cible: "#accueilV2-titre", question: "Je veux savoir si l'app marche sans réseau",
        texte: "Sans réseau, je m'ouvre quand même avec la dernière copie. L'accueil dit de quelle heure. Tu consultes tout. Rien ne s'enregistre avant le retour du réseau." }
    ] }
  ] },
  { moment: "À la SAQ", pages: [
    { titre: "La Liste d'achat", ecran: 'achat', suite: "Tu es dans l'allée ? Scanne une bouteille.", etapes: [
      { cible: "#achatV2Container .titre-1",
        texte: "Tu es dans la Liste d'achat. Pour venir ici, le menu, puis Liste d'achat. Je te prépare ce qu'il faut racheter, rangé par pays." },
      { cible: "#achatV2-cartes .carte", question: "Je veux savoir quoi racheter",
        texte: "Chaque vin avec son prix. La SAQ l'a changé ? Une flèche dit de combien et depuis quand, rouge à la hausse, verte à la baisse. En promo, l'ancien prix est barré et les points bonis s'ajoutent. Touche un vin pour ouvrir sa fiche." },
      { cible: "#achatV2-cartes .coche-panier", question: "Je veux cocher ce que je mets dans le panier",
        texte: "Le rond à droite, c'est le panier du jour. Coche ce que tu prends en passant dans l'allée." },
      { cible: "#achatV2-loupe",
        texte: "L'entonnoir ouvre les réglages de la liste. Doré, un filtre est actif." },
      { ecran: 'achatFiltres', cible: "#achatV2-f-succ-display", question: "Je veux savoir ce que la succursale a en stock",
        texte: "Succursale. Je ne garde que les vins qu'elle a, avec les quantités. « Favorites » regarde toutes les succursales préférées d'un coup." },
      { ecran: 'achatFiltres', cible: "#achatV2-mode-essentiels", question: "Je veux savoir quel essentiel manque",
        texte: "Six listes. La première, les essentiels qui n'ont plus de bouteille. Tant qu'il en manque un, un point doré s'allume à côté de Liste d'achat, dans le menu." },
      { ecran: 'achatFiltres', cible: "#achatV2-mode-achat",
        texte: "Liste d'achat. Tous les vins à racheter qui n'ont plus de bouteille." },
      { ecran: 'achatFiltres', cible: "#achatV2-mode-favoris", question: "Je veux voir les vins favoris",
        texte: "Liste favoris. Le vin préféré de chaque cépage, avec ce qu'il en reste." },
      { ecran: 'achatFiltres', cible: "#achatV2-mode-suggestions",
        texte: "Liste à découvrir. Les vins qu'on t'a recommandés et que tu n'as jamais eus. Sous chacun, qui l'a dit." },
      { ecran: 'achatFiltres', cible: "#achatV2-mode-decouvertes", question: "Je veux une promo sur un vin que je n'ai jamais eu",
        texte: "Liste promos SAQ. Les vins en promo à la SAQ que tu n'as jamais eus. 🍇 marque un cépage nouveau pour toi. Elle prend quelques minutes à venir, patience." },
      { ecran: 'achatFiltres', cible: "#achatV2-mode-nepasracheter",
        texte: "Liste ne pas racheter. Les vins que tu as marqués ✗, pour ne pas te tromper devant la tablette." },
      { ecran: 'achatFiltres', cible: "#achatV2-f-sommelier-display",
        texte: "Sommelier. Seulement les vins dont cette personne t'a parlé." },
      { ecran: 'achatFiltres', cible: "#achatV2-f-couleur-display", question: "Je veux tous les vins, sauf une couleur ou un pays",
        texte: "Couleur, Cépage, Pays, Appellation, Pastille de goût. Partout pareil. Un toucher sur une valeur, seulement elle. Deux touchers, tout sauf elle, barrée en rouge. Trois, tout revient." },
      { ecran: 'achatFiltres', cible: "#achatV2-promo", question: "Je veux voir seulement les promos",
        texte: "La bulle de la SAQ. Seulement les vins en promotion. Dorée, elle est allumée." },
      { ecran: 'achatFiltres', cible: "#achatV2-absent", question: "Je veux un cépage que je n'ai plus en cave",
        texte: "La grappe. Seulement les vins d'un cépage que tu n'as plus en cave. Elle reste allumée d'une liste à l'autre." }
    ] },
    { titre: "Un vin que tu as", ecran: 'action', suite: "Et un vin que tu n'as pas ?", etapes: [
      { cible: "#menuActionV2-nom",
        texte: "Tu viens de scanner un vin de la cave. Je t'ouvre son écran, son nom et son origine en haut. Marqué à ne pas racheter ? Je te le dis tout de suite." },
      { cible: "#menuActionV2-nom", question: "Je veux savoir si j'ai ce vin dans un autre millésime",
        texte: "Un autre millésime, avec un autre code-barres ? Je le reconnais à son code SAQ. Je t'ouvre ton vin, je te dis « Même vin, autre code-barres » et je retiens ce code pour la prochaine fois." },
      { cible: "#menuActionV2-emplacements",
        texte: "Où dorment ses bouteilles. Meuble, rangée, espace." },
      { cible: "#menuActionV2-scan", question: "Je veux voir ce que les sommeliers ont dit d'un vin",
        texte: "Ce que les sommeliers en ont dit, si Curieux Bégin l'a proposé, et ses comparables, les vins de la même appellation ou du même cépage. Touche une ligne pour les voir." },
      { cible: "#menuActionV2Overlay .btn-partager", question: "Je veux envoyer un vin par texto",
        texte: "Partager. Le vin part par texto, avec son lien vers la SAQ." },
      { cible: "#menuV2-visualiser",
        texte: "👁 ouvre sa fiche, tout ce qu'on sait de lui." },
      { cible: "#menuActionV2Overlay [onclick*='arrivee']",
        texte: "+ ajoute une bouteille. Je te le montre au retour." },
      { cible: "#menuV2-deplacer",
        texte: "⇄ change une bouteille de place." },
      { cible: "#menuV2-boire",
        texte: "🍷 la bouteille est bue. Je te demande avec quel plat." },
      { cible: "#menuV2-donner",
        texte: "🎁 la bouteille est offerte." },
      { cible: "#menuActionV2Overlay [onclick*='fermerMenuActionV2']",
        texte: "✕ ferme l'écran du vin." }
    ] },
    { titre: "Un vin que tu n'as pas", ecran: 'inconnu', suite: "Le panier est plein ? Rentrons à la maison.", etapes: [
      { cible: "#vinInconnuV2-titre", question: "Je veux voir le portrait d'un vin que je n'ai pas",
        texte: "Tu viens de scanner un vin qui n'est pas dans la cave. La SAQ le connaît ? J'écris ici son nom, son origine et son portrait de dégustation. Ça marche même sans réseau dans la succursale." },
      { cible: "#vinInconnuV2-codebarre-champ",
        texte: "Le code-barres scanné, puis le code SAQ. La SAQ ne connaît pas le vin ? Écris son nom." },
      { cible: "#vinInconnuV2Container [onclick*=\"creerVinManuelV2('achat')\"]", question: "Je veux ajouter un vin que je n'ai pas encore",
        texte: "+ Tu l'achètes. Il entre dans la cave et tu choisis sa place." },
      { cible: "#vinInconnuV2Container [onclick*=\"creerVinManuelV2('suggestion')\"]", question: "Je veux garder un vin que je n'ai pas, pour plus tard",
        texte: "💡 Tu le gardes pour plus tard, sans bouteille. Il t'attend dans À découvrir." },
      { cible: "#vinInconnuV2Container [onclick*='voirSAQVinInconnuV2']",
        texte: "Voir SAQ ouvre sa page à la SAQ." }
    ] }
  ] },
  { moment: "Le retour", pages: [
    { titre: "La Facture SAQ", ecran: 'facture', suite: "Pas de facture ? Scanne les bouteilles, une à une.", etapes: [
      { cible: "#recuV2Container .titre-1",
        texte: "Tu es dans la Facture SAQ. Pour venir ici, le menu, Outils, puis Facture SAQ." },
      { cible: "#recuV2Container .roundel", question: "Je veux entrer la facture de la SAQ",
        texte: "Prends la facture en photo. Je lis les vins, la succursale et la date. Tu valides chacun, et ses bouteilles entrent dans À ranger. « Bingo ! » si Curieux Bégin a proposé le vin." }
    ] },
    { titre: "Ajouter une bouteille", ecran: 'arrivee', suite: "Tout est rentré. Allons voir où dorment les bouteilles.", etapes: [
      { cible: "#arriveeV2-nom", question: "Je veux ajouter des bouteilles à la cave",
        texte: "Tu viens de toucher + sur l'écran d'un vin. Je te demande où va la bouteille. Un vin garde cinq bouteilles au plus." },
      { cible: "#arriveeV2-meuble-barre",
        texte: "Meuble. Je ne t'offre que ceux qui ont une place libre pour la couleur de ce vin." },
      { cible: "#arriveeV2-rangee-barre",
        texte: "Rangée. Celles du meuble choisi qui ont de la place." },
      { cible: "#arriveeV2-espace-barre",
        texte: "Espace. La place exacte. Dès que tu la choisis, je range la bouteille." },
      { cible: "#arriveeV2Container [onclick*='arriveeARangerV2()']",
        texte: "À ranger. Tu la places plus tard. Elle t'attend à la fin des Emplacements." },
      { cible: "#arriveeV2Container [onclick*='arriveeARangerV2(true)']",
        texte: "Hors tri. Une bouteille d'occasion spéciale. Le Tri n'y touchera jamais." }
    ] }
  ] },
  { moment: "Dans la cave", pages: [
    { titre: "Les Emplacements", ecran: 'emp', suite: "La cave a besoin d'un coup de main ? Le Tri s'en occupe.", etapes: [
      { cible: "#empV2Container .titre-1",
        texte: "Tu es dans les Emplacements. Pour venir ici, le menu, puis Emplacements. Le plan des meubles." },
      { cible: "#empV2-cartes .emp-rangee", question: "Je veux voir ce qu'il y a dans un meuble",
        texte: "Chaque meuble, rangée par rangée, un rond par place. À droite, les places prises sur le total. Touche une rangée, ses bouteilles paraissent en photo. Touche une photo pour passer d'une bouteille à l'autre. Une place vide ouvre le scanner." },
      { cible: "#empV2-cartes .emp-rangee.a-ranger", question: "Je veux voir les bouteilles qui attendent leur place",
        texte: "En dernier, À ranger. Les bouteilles qui attendent leur place, celles hors tri aussi. Pour en placer une, scanne-la, puis Déplacer." },
      { cible: "#empV2-loupe",
        texte: "L'entonnoir ouvre l'affichage et les filtres." },
      { ecran: 'empFiltres', cible: "#empV2-mode-plan",
        texte: "Plan des meubles. Ce que tu viens de voir." },
      { ecran: 'empFiltres', cible: "#empV2-mode-fammanquante", question: "Je veux savoir quelles familles d'accords me manquent",
        texte: "Familles manquantes. Les familles d'accords de la SAQ qui n'ont plus de bouteille en cave, ou qui manquent dans un meuble." },
      { ecran: 'empFiltres', cible: "#empV2-mode-menage",
        texte: "Tri Dionysos. Je range la cave pour toi. Il a sa propre visite." },
      { ecran: 'empFiltres', cible: "#empV2-f-meuble-display",
        texte: "Meuble, Rangée, Espace. Seulement ces places." },
      { ecran: 'empFiltres', cible: "#empV2-f-couleur-display",
        texte: "Couleur, Cépage, Pays, Appellation. Les bouteilles qui répondent restent claires, les autres pâlissent." },
      { ecran: 'empFiltres', cible: "#empV2-filtres [onclick*='reinitialiserFiltresV2']",
        texte: "Réinitialiser efface tous les filtres." }
    ] },
    { titre: "Le Tri Dionysos", ecran: 'empTri', suite: "Une seule bouteille à bouger ? Déplacer suffit.", etapes: [
      { cible: "#empV2-compte", question: "Je veux ranger les meubles",
        texte: "Tu es dans le Tri Dionysos. Pour venir ici, Emplacements, l'entonnoir, puis Tri Dionysos. Je calcule la tournée, un écran à la fois. Le haut te dit où tu en es." },
      { cible: "#empV2-cartes .titre-2",
        texte: "Au premier meuble, la plus belle sélection. Le plus de cépages possible, puis le plus d'appellations. Les autres suivent." },
      { cible: "#empV2-cartes .carte",
        texte: "Les bouteilles à bouger. À droite, où les poser. Touche une bouteille pour ouvrir sa fiche." },
      { cible: "#empV2-cartes [onclick*='confirmerEtapeMenageV2']",
        texte: "Confirmer. Les bouteilles ont bougé ? J'écris leurs nouvelles places, puis on passe à l'écran suivant. Tu t'arrêtes en chemin ? Je garde la tournée une semaine." },
      { cible: "#empV2-cartes [onclick*='recommencerMenageV2']",
        texte: "Tout recommencer. Je refais le calcul depuis le début." }
    ] },
    { titre: "Déplacer une bouteille", ecran: 'deplacer', suite: "Allons voir tous les vins.", etapes: [
      { cible: "#deplacerV2-nom", question: "Je veux changer une bouteille de place",
        texte: "Tu viens de toucher ⇄ sur l'écran d'un vin. Je te demande laquelle, puis où." },
      { cible: "#deplacerV2-bouteille-menu .item-liste",
        texte: "Il a plusieurs bouteilles ? Choisis celle qui bouge, par sa place." },
      { ecran: 'deplacerPlace', cible: "#deplacerV2-meuble-barre",
        texte: "Meuble, puis Rangée, puis Espace. Seulement les places libres permises à sa couleur." },
      { ecran: 'deplacerPlace', cible: "#deplacerV2-aranger [onclick*='deplacerARangerV2()']",
        texte: "À ranger. Elle attend sa place à la fin des Emplacements." },
      { ecran: 'deplacerPlace', cible: "#deplacerV2-aranger [onclick*='deplacerARangerV2(true)']",
        texte: "Hors tri. Une bouteille d'occasion spéciale, que le Tri ne touchera jamais." }
    ] },
    { titre: "La Cave à vin", ecran: 'cave', suite: "Ouvrons la fiche d'un vin.", etapes: [
      { cible: "#caveV2Container .titre-1",
        texte: "Tu es dans la cave, « Les vins de Bacchus ». Pour venir ici, le menu, puis Cave à vin." },
      { cible: "#caveV2-compte",
        texte: "Le compte. Les vins de la liste, ceux qui ont encore des bouteilles, et les bouteilles en stock." },
      { cible: "#caveV2-cartes .carte", question: "Je veux voir tous les vins",
        texte: "Chaque vin, son origine, ses cépages, ses bouteilles et leurs places. ★ marque le favori du cépage. Un vin voilé n'a plus de bouteille. Le cercle rouge barré, à ne pas racheter. Touche un vin pour ouvrir sa fiche." },
      { cible: "#caveV2-loupe",
        texte: "L'entonnoir ouvre les filtres. Doré, un filtre est actif. Panneau fermé, il se change en flèche pour le rouvrir." },
      { ecran: 'caveFiltres', cible: "#caveV2-f-meuble-display", question: "Je veux voir ce qu'il y a dans un meuble",
        texte: "Meuble. Seulement les bouteilles de ce meuble, et le compte suit. Le cellier, par exemple, pour voir ce qui est au frais." },
      { ecran: 'caveFiltres', cible: "#caveV2-f-couleur-display",
        texte: "Couleur, Cépage, Pays, Appellation. Partout pareil. Un toucher, seulement cette valeur. Deux, tout sauf elle. Trois, tout revient." },
      { ecran: 'caveFiltres', cible: "#caveV2-f-accords-display", question: "Je veux les vins qui vont avec un plat",
        texte: "Accord. Les vins dont tu as noté qu'ils se marient avec ce plat." },
      { ecran: 'caveFiltres', cible: "#caveV2-f-pastille-display",
        texte: "Pastille de goût. Celles de la SAQ, comme fruité et généreux." },
      { ecran: 'caveFiltres', cible: "#caveV2-f-acidite-display",
        texte: "Acidité. Tirée du portrait de dégustation de la SAQ." },
      { ecran: 'caveFiltres', cible: "#caveV2-f-nom", question: "Je veux trouver un vin par son nom",
        texte: "Rechercher par nom. Quelques lettres suffisent." },
      { ecran: 'caveFiltres', cible: "#caveV2-dispo", question: "Je veux voir seulement les vins qui ont encore des bouteilles",
        texte: "La bouteille couchée. Seulement les vins qui ont encore des bouteilles. Doré, le rond est allumé." },
      { ecran: 'caveFiltres', cible: "#caveV2-filtres .roundel", question: "Je veux envoyer la liste des vins",
        texte: "Partager la liste. Les vins que tu vois partent par texto." }
    ] },
    { titre: "La fiche d'un vin", ecran: 'fiche', suite: "Une bouteille à ouvrir ? Passons à table.", etapes: [
      { cible: "#ficheV2-nom", question: "Je veux tout savoir d'un vin",
        texte: "Tu es dans la fiche d'un vin. Pour venir ici, touche un vin dans une liste, ou 👁 sur son écran. Tout ce qu'on sait de lui, de haut en bas." },
      { cible: "#ficheV2-saq",
        texte: "Le logo de la SAQ ouvre ce vin dans l'app de la SAQ." },
      { cible: "#ficheV2-cepages",
        texte: "Information. Ses cépages, son appellation, son prix (et, dessous, ses prix d'avant) et le reste de sa carte d'identité." },
      { cible: "#ficheV2-corps .grille-cartes",
        texte: "Dégustation. Son portrait de la SAQ, ses arômes, son acidité, son corps, son sucre." },
      { cible: "#ficheV2-notes-display", question: "Je veux écrire une note de dégustation",
        texte: "Notes du sommelier. La note de dégustation de la maison. Touche la case pour l'écrire." },
      { cible: "#ficheV2-accords-display", question: "Je veux noter avec quels plats un vin se marie",
        texte: "Accords. Avec quoi ce vin se marie. Le filtre Accord de la Cave les cherche." },
      { cible: "#ficheV2-aime-oui", question: "Je veux ne plus racheter un vin",
        texte: "Racheter ? ✓, il revient sur la Liste d'achat quand il n'en reste plus. ✗, à ne pas racheter, le cercle rouge barré." },
      { cible: "#ficheV2-panier", question: "Je veux ne jamais manquer d'un vin",
        texte: "Essentiel ? Un vin à toujours avoir à la maison. Quand il n'en reste plus, il paraît dans la Liste essentiels. Un essentiel est à racheter, alors Racheter ? se coche avec lui." },
      { cible: "#ficheV2-favori", question: "Je veux marquer le vin préféré d'un cépage",
        texte: "Vin favori Cépage ? Le préféré pour ce cépage. Une ★ s'allume à côté de ses cépages." },
      { cible: "#ficheV2-plats-section .ligne-ajout .cercle", question: "Je veux savoir quand j'ai bu un vin, et avec quoi",
        texte: "Historique. Chaque fois que tu l'as bu, et avec quel plat. + ajoute un vin bu." },
      { cible: "#ficheV2-selon-som-titre",
        texte: "Accords selon… Les sommeliers, Curieux Bégin, Chartier et la SAQ. Touche une ligne pour la déplier." },
      { cible: "#ficheV2Overlay .roundel[onclick*='ouvrirActionDepuisFicheV2']",
        texte: "Inventaire, où dorment ses bouteilles. Puis Action, qui ouvre l'écran du vin pour boire, donner, déplacer ou ajouter." },
      { cible: "#ficheV2Overlay .roundel[onclick*='trouverCeVinV2']", question: "Je veux savoir quelle succursale a ce vin",
        texte: "Où le trouver. Les succursales qui en ont, et le chemin dans Plans." },
      { cible: "#ficheV2Overlay .cercle.gauche", question: "Je veux corriger une fiche",
        texte: "Le crayon corrige la fiche." },
      { ecran: 'editFiche', cible: "#editV2-couleur-display",
        texte: "La couleur, le pays, l'appellation, la pastille… se choisissent dans des listes. Les cépages se cochent." },
      { ecran: 'editFiche', cible: "#editFicheV2-bouteilles .item-liste", question: "Je veux retirer une bouteille entrée par erreur",
        texte: "Bouteilles. Une bouteille entrée par erreur ? Touche-la pour la retirer. Elle sort sans rien à l'historique." },
      { ecran: 'editFiche', cible: "#editFicheV2-supprimer .roundel", question: "Je veux supprimer un vin entré par erreur",
        texte: "Supprimer ce vin. Ce rond apparaît seulement pour un vin jamais bu ni donné. Tu confirmes, et le vin part avec ses bouteilles." },
      { ecran: 'editFiche', cible: "#editFicheV2Overlay [onclick*='photoSAQDepuisEditV2']",
        texte: "Photo SAQ va chercher sa photo à la SAQ." },
      { ecran: 'editFiche', cible: "#editFicheV2Overlay [onclick*='sauverEditFicheV2']",
        texte: "Enregistrer garde les corrections." }
    ] }
  ] },
  { moment: "À table", pages: [
    { titre: "Boire une bouteille", ecran: 'boire', suite: "Une bouteille à offrir ?", etapes: [
      { cible: "#boireV2-nom",
        texte: "Tu viens de toucher 🍷 sur l'écran d'un vin. Il a plusieurs bouteilles ? Je te demande d'abord laquelle." },
      { cible: "#boireV2-plat", question: "Je veux noter une bouteille que je bois",
        texte: "Le plat. Ce que tu manges avec. Facultatif." },
      { cible: "#boireV2-verres",
        texte: "L'appréciation, de 1 à 5 verres. Elle s'allume quand le plat est écrit." },
      { cible: "#boireV2-accords-display",
        texte: "Accords. Coche les plats avec qui il se marie. Je les garde sur sa fiche." },
      { cible: "#boireV2-notes",
        texte: "Notes du sommelier. La note de dégustation, gardée sur sa fiche." },
      { cible: "#boireV2Container .roundel",
        texte: "Confirmer. La bouteille sort de la cave et entre à l'Historique. Santé !" },
      { cible: "#boireV2Container .roundel", question: "Je veux remplir une place libérée dans le premier meuble",
        texte: "Une place se libère dans le premier meuble ? Je te propose un vin du deuxième pour la remplir. Confirmer quand tu l'as monté, ou Plus tard." }
    ] },
    { titre: "Donner une bouteille", ecran: 'donner', suite: "Allons voir ce que tu as bu.", etapes: [
      { cible: "#donnerV2-nom",
        texte: "Tu viens de toucher 🎁 sur l'écran d'un vin. Il a plusieurs bouteilles ? Je te demande laquelle." },
      { cible: "#donnerV2Container .roundel", question: "Je veux donner une bouteille",
        texte: "Confirmer. La bouteille sort de la cave. Le don est inscrit à l'Historique." }
    ] },
    { titre: "Les Dégustations", ecran: 'histo', suite: "Et ce qui a été acheté ?", etapes: [
      { cible: "#histoV2Container .titre-1",
        texte: "Tu es dans les Dégustations. Pour venir ici, le menu, Historique, puis Dégustations." },
      { cible: "#histoV2-cartes .histo-groupe", question: "Je veux retrouver ce que j'ai bu",
        texte: "Tout ce qui a été bu ou donné, le plus récent en haut. Chaque vin une fois, ses plats dessous." },
      { cible: "#histoV2-cartes .histo-mets",
        texte: "Un plat, sa date et ses verres. Touche-le pour le corriger." },
      { cible: "#histoV2-loupe",
        texte: "L'entonnoir ouvre les filtres." },
      { ecran: 'histoFiltres', cible: "#histoV2-f-vin",
        texte: "Chercher un vin. Écris un bout de son nom, son cépage ou son pays, puis touche le bon. Toutes ses fois, d'un coup." },
      { ecran: 'histoFiltres', cible: "#histoV2-f-sortie-display",
        texte: "Bu ou donné." },
      { ecran: 'histoFiltres', cible: "#histoV2-f-note-display", question: "Je veux retrouver les meilleures bouteilles",
        texte: "Appréciation. Seulement les 5 verres, par exemple." },
      { ecran: 'histoFiltres', cible: "#histoV2-f-couleur-display",
        texte: "Couleur, Cépage, Pays, Appellation, Accord, Pastille de goût, Acidité. Partout pareil." },
      { ecran: 'histoFiltres', cible: "#histoV2-f-mets", question: "Je veux retrouver le vin bu avec un plat",
        texte: "Rechercher un mets. Retrouve le vin bu avec un plat." },
      { ecran: 'histoFiltres', cible: "#histoV2-filtres .roundel", question: "Je veux ajouter un vin bu avant l'app",
        texte: "Ajouter. Un vin bu avant moi, avec sa date. Le plat et l'appréciation sont facultatifs." },
      { ecran: 'histoFiltres', cible: "#histoV2-cave",
        texte: "La bouteille couchée. Seulement les vins qui ont encore des bouteilles." }
    ] },
    { titre: "Les Achats", ecran: 'histoachats', suite: "Et les goûts de la maison, d'un coup d'œil ?", etapes: [
      { cible: "#histoAchatsV2Container .titre-1",
        texte: "Tu es dans les Achats. Pour venir ici, le menu, Historique, puis Achats." },
      { cible: "#histoAchatsV2-cartes .item-liste", question: "Je veux retrouver ce que j'ai acheté, visite par visite",
        texte: "Une ligne par visite, la plus récente en haut. Touche une date pour voir ses vins." },
      { cible: "#histoAchatsV2-cartes .carte",
        texte: "Un vin de cette visite. Touche-le pour ouvrir sa fiche." },
      { cible: "#histoAchatsV2-loupe",
        texte: "L'entonnoir ouvre les filtres." },
      { ecran: 'histoachatsFiltres', cible: "#histoAchatsV2-f-vin", question: "Je veux savoir quand j'ai acheté un vin",
        texte: "Chercher un vin. Écris un bout de son nom, puis touche le bon. Toutes les visites où il a été acheté." },
      { ecran: 'histoachatsFiltres', cible: "#histoAchatsV2-f-couleur-display",
        texte: "Couleur, Cépage, Pays, Appellation, Accord, Pastille de goût, Acidité. Partout pareil." }
    ] },
    { titre: "Le Profil", ecran: 'profil', suite: "Un mot en tête ? Cherche-le partout.", etapes: [
      { cible: "#profilV2Container .titre-1",
        texte: "Tu es dans le Profil. Pour venir ici, le menu, puis Profil. Les achats en tartes." },
      { cible: "#profilV2-pays", question: "Je veux voir les goûts de la maison d'un coup d'œil",
        texte: "Les pays. Touche une part, la Cave s'ouvre sur ses vins." },
      { cible: "#profilV2-couleurs",
        texte: "Les couleurs." },
      { cible: "#profilV2-pastilles",
        texte: "Les pastilles de goût." },
      { cible: "#profilV2-cepages",
        texte: "Les cépages." }
    ] },
    { titre: "La Recherche", ecran: 'recherche', suite: "Quoi servir ce soir ? Voici cinq façons.", etapes: [
      { cible: "#rechercheV2Container .titre-1",
        texte: "Tu es dans la Recherche. Pour venir ici, la loupe en haut de l'accueil." },
      { cible: "#rechercheV2-champ", question: "Je veux chercher un mot partout",
        texte: "Tape un mot. Je cherche partout d'un coup. Les plats, les vins, les notes d'accord, les recommandations, Chartier, les recettes de la SAQ et Curieux Bégin." },
      { cible: "#rechercheV2-loupe",
        texte: "L'entonnoir garde seulement ce qui t'intéresse." },
      { ecran: 'rechercheFiltres', cible: "#rechercheV2-f-sommelier-display",
        texte: "Sommelier, Couleur, Cépage, Pays, Appellation, Accord, Pastille de goût. Partout pareil." }
    ] },
    { titre: "Selon Chartier", ecran: 'chartier', suite: "Plusieurs ingrédients ? La SAQ s'en charge.", etapes: [
      { cible: "#chartierV2Container .titre-1",
        texte: "Tu es dans Selon Chartier. Pour venir ici, le menu, Accord selon…, puis Chartier." },
      { cible: "#chartierV2-selection",
        texte: "Ici, ce que tu choisis. Dessous, les cépages qui l'accompagnent, puis les vins de ces cépages." },
      { ecran: 'chartierFiltres', cible: "#chartierV2-filtres [onclick*=\"'fruits'\"]", question: "Je veux un vin pour un aliment",
        texte: "Aliment. Ouvre une famille et choisis un aliment, ou deux. Les cépages qui vont avec les deux passent en premier." },
      { ecran: 'chartierFiltres', cible: "#chartierV2-f-meuble-display",
        texte: "Meuble. Seulement les vins qui ont une bouteille dans ce meuble." },
      { ecran: 'chartierFiltres', cible: "#chartierV2-f-couleur-display",
        texte: "Couleur et Cépage. Partout pareil." },
      { ecran: 'chartierFiltres', cible: "#chartierV2-dispo",
        texte: "La bouteille couchée. Seulement les vins qui ont encore des bouteilles." }
    ] },
    { titre: "Selon la SAQ", ecran: 'selonsaq', suite: "Envie d'une recette de Curieux Bégin ?", etapes: [
      { cible: "#selonSaqV2Container .titre-1",
        texte: "Tu es dans Selon la SAQ. Pour venir ici, le menu, Accord selon…, puis SAQ." },
      { cible: "#selonSaqV2-cartes .carte",
        texte: "Les vins qui vont avec ces choix. Touche un vin pour ouvrir sa fiche." },
      { cible: "#selonSaqV2-loupe",
        texte: "L'entonnoir ouvre les choix." },
      { ecran: 'selonsaqFiltres', cible: "#selonSaqV2-filtres [onclick*=\"'ingredients'\"]", question: "Je veux un vin qui va avec plusieurs ingrédients",
        texte: "Ingrédients. Coche-en un ou plusieurs, et les vins qui vont avec apparaissent." },
      { ecran: 'selonsaqFiltres', cible: "#selonSaqV2-filtres [onclick*=\"'plats'\"]",
        texte: "Types de plats. Sous chaque choix, les recettes de la SAQ." },
      { ecran: 'selonsaqFiltres', cible: "#selonSaqV2-cave",
        texte: "La bouteille couchée. Seulement les vins qui ont encore des bouteilles." }
    ] },
    { titre: "Selon Curieux Bégin", ecran: 'curieuxbegin', suite: "Une phrase entendue à garder ?", etapes: [
      { cible: "#curieuxBeginV2Container .titre-1",
        texte: "Tu es dans Selon Curieux Bégin. Pour venir ici, le menu, Accord selon…, puis Curieux Bégin." },
      { cible: "#curieuxBeginV2-liste .titre-2", question: "Je veux les vins de Curieux Bégin",
        texte: "Les vins proposés à l'émission, saison par saison." },
      { cible: "#curieuxBeginV2-liste .histo-mets",
        texte: "Sous chaque vin, le plat et son épisode. Touche-le pour ouvrir la recette." },
      { cible: "#curieuxBeginV2-loupe",
        texte: "L'entonnoir ouvre l'affichage et les filtres." },
      { ecran: 'cbFiltres', cible: "#curieuxBeginV2-mode-mesvins",
        texte: "Vins connus. Ceux que tu as déjà eus." },
      { ecran: 'cbFiltres', cible: "#curieuxBeginV2-mode-horscave",
        texte: "Vins à découvrir. Ceux que tu n'as jamais eus." },
      { ecran: 'cbFiltres', cible: "#curieuxBeginV2-f-saison-display",
        texte: "Saison. Une saison de l'émission." },
      { ecran: 'cbFiltres', cible: "#curieuxBeginV2-f-couleur-display",
        texte: "Couleur, Cépage, Pays, Appellation. Partout pareil." },
      { ecran: 'cbFiltres', cible: "#curieuxBeginV2-f-texte",
        texte: "Chercher un plat ou un vin." },
      { ecran: 'cbFiltres', cible: "#curieuxBeginV2-cave",
        texte: "La bouteille couchée. Seulement les vins qui ont encore des bouteilles." }
    ] },
    { titre: "Les Notes d'accord", ecran: 'notes', suite: "Et les vins qu'on t'a recommandés ?", etapes: [
      { cible: "#notesV2Container .titre-1",
        texte: "Tu es dans les Notes d'accord. Pour venir ici, le menu, Accord selon…, puis Notes d'accord." },
      { cible: "#notesV2-cartes .carte",
        texte: "Une phrase entendue, comme « asperge et crabe appellent un chablis ». Dessous, les vins qui y répondent. Touche-la pour la corriger." },
      { cible: "#notesV2-loupe",
        texte: "L'entonnoir ouvre les filtres." },
      { ecran: 'notesFiltres', cible: "#notesV2-f-source-display",
        texte: "Qui l'a dit. Seulement les phrases d'une personne." },
      { ecran: 'notesFiltres', cible: "#notesV2-f-texte",
        texte: "Chercher un aliment." },
      { ecran: 'notesFiltres', cible: "#notesV2-filtres .roundel", question: "Je veux garder un accord entendu quelque part",
        texte: "Ajouter. Une nouvelle phrase, qui l'a dite, et ce qu'elle appelle, des cépages ou des appellations." },
      { ecran: 'notesFiltres', cible: "#notesV2-cave",
        texte: "La bouteille couchée. Seulement les vins qui ont encore des bouteilles." }
    ] },
    { titre: "À découvrir", ecran: 'suggestions', suite: "Il reste l'entretien.", etapes: [
      { cible: "#suggestionsV2Container .titre-1",
        texte: "Tu es dans À découvrir. Pour venir ici, le menu, Accord selon…, puis À découvrir." },
      { cible: "#suggestionsV2-cartes .carte",
        texte: "Les vins qu'on t'a recommandés et que tu n'as jamais eus, le plus récent en haut. Touche un vin, la SAQ s'ouvre. Dessous, qui l'a dit. Touche une note pour la corriger." },
      { cible: "#suggestionsV2-loupe",
        texte: "L'entonnoir ouvre les filtres." },
      { ecran: 'suggestionsFiltres', cible: "#suggestionsV2-f-sommelier-display",
        texte: "Sommelier, Couleur, Cépage, Pays, Appellation. Partout pareil." },
      { ecran: 'suggestionsFiltres', cible: "#suggestionsV2-f-texte",
        texte: "Chercher un vin, une note, un plat." },
      { ecran: 'suggestionsFiltres', cible: "#suggestionsV2-filtres .roundel", question: "Je veux noter le conseil d'un sommelier",
        texte: "Ajouter ouvre le scanner. Vise le vin qu'on t'a recommandé, puis écris ce qu'on t'en a dit." }
    ] }
  ] },
  { moment: "L'entretien", pages: [
    { titre: "Les Outils", ecran: 'menuOutils', etapes: [
      { cible: "#burgerV2 [onclick*=\"basculerSousMenuV2('burgerV2-outils')\"]",
        texte: "Tu es dans les Outils. Pour venir ici, le menu, puis Outils. Facture SAQ, tu l'as vue au retour." },
      { cible: "#burgerV2 [onclick*='sanscepage']", question: "Je veux compléter les vins sans cépage",
        texte: "Sans cépage. Les vins à compléter. Un point doré le rappelle, ici et à côté d'Outils, tant qu'il en reste." },
      { ecran: 'sanscepage', cible: "#sansCepageV2-cartes .carte",
        texte: "Touche un vin, sa fiche s'ouvre. Le crayon, puis Cépages. Tu ne les connais pas ? « Chercher sur Vivino », une capture d'écran, puis « Lire la capture ». Je les coche." },
      { ecran: 'importachats', cible: "#importAchatsV2-texte", question: "Je veux retrouver tout ce que j'ai acheté à la SAQ",
        texte: "Importer des achats. Copie l'historique d'achat sur saq.com et colle-le ici. Les vins que je ne connais pas, je les ajoute. Chaque achat est compté. Les bouteilles ne bougent pas." },
      { ecran: 'valeur', cible: "#valeurV2-anneau", question: "Je veux savoir combien vaut la cave pour l'assureur",
        texte: "Valeur de la cave. Je compte chaque bouteille de la maison au prix régulier de la SAQ, et je le remets à jour chaque nuit. L'anneau se remplit à mesure que la cave approche du montant déclaré à l'assureur." },
      { ecran: 'valeur', cible: "#valeurV2-blocs",
        texte: "Dessous, ce que vaut chaque meuble, les vins à vérifier (sans prix, ou que la SAQ ne vend plus) et tes déclarations. Touche une déclaration pour la corriger." },
      { ecran: 'valeur', cible: "#valeurV2-declarer", question: "Je veux noter le montant donné à mon assureur",
        texte: "Déclarer. Le montant donné à l'assureur et sa date. La cave vaut plus que ce montant ? Un point doré s'allume à côté d'Outils." },
      { ecran: 'valeur', cible: "#valeurV2-partager", question: "Je veux envoyer la liste de mes vins à l'assureur",
        texte: "Partager la liste. Chaque bouteille, son prix et sa date d'entrée, meuble par meuble, avec le total." },
      { cible: "#burgerV2 [onclick*='majaccordssaq']", question: "Je veux les nouvelles recettes et émissions",
        texte: "Accords SAQ et Curieux Bégin vont chercher les nouvelles recettes et les nouvelles émissions. Ça prend quelques minutes. Laisse-moi ouvert." },
      { cible: "#burgerV2 [onclick*='refresh']", question: "Je veux voir ce que l'autre téléphone a ajouté",
        texte: "Données reprend tout ce que l'autre téléphone a écrit. C'est aussi la porte de sortie si je semble coincé." },
      { cible: "#burgerV2 [onclick*='restauration']", question: "Je veux revenir à la copie d'une nuit",
        texte: "Restauration des données. Chaque nuit, je garde une copie de tout. Un malheur ? Choisis une copie, et je remets les données comme elles étaient." },
      { ecran: 'menu', cible: "#burgerV2 [onclick*='modeemploi']",
        texte: "Et moi, je t'attends toujours ici, au bas du menu." }
    ] }
  ] }
];
// Les pages à plat, dans l'ordre du tour
var PAGES_VISITE_V2 = [];
VISITES_V2.forEach(function(m) { m.pages.forEach(function(p) { PAGES_VISITE_V2.push(p); }); });

// ==================== LA PAGE ====================
// La typographie française : une espace insécable devant « : ; ? ! » et dans les guillemets — rien ne commence une ligne seul
function insecablesV2(t) { return t.replace(/ ([:;?!»])/g, ' $1').replace(/(«|n°) /g, '$1 '); }

function ouvrirModeEmploiV2() {
  document.getElementById('modeEmploiV2-corps').innerHTML = rendreModeEmploiV2();
  montrerPageV2('modeEmploiV2Container');
}

function fermerModeEmploiV2() {
  cacherPageV2('modeEmploiV2Container');
}

// Trois volets, un seul ouvert à la fois (basculerVoletsV2, comme « Accords selon… » de la fiche) ; la Présentation d'abord.
// Les visites et les questions : rangées sous les moments de la vie d'une bouteille.
function rendreModeEmploiV2() {
  var p = PRESENTATION_V2;
  var volet = function(cle, titre, ouvert, html) {
    return '<div class="item-liste' + (ouvert ? ' actif' : '') + '" id="modeEmploiV2-' + cle + '-titre" onclick="basculerVoletsV2(\'modeEmploiV2-\', \'' + cle + '\')">' + titre + '</div>' +
      '<div id="modeEmploiV2-' + cle + '"' + (ouvert ? '' : ' style="display:none;"') + '>' + html + '</div>';
  };
  var presentation = '<h3 class="titre-2">' + p.titre + '</h3>' +
    p.accroche.map(function(t) { return '<div class="texte">' + t + '</div>'; }).join('') +
    p.blocs.map(function(b) { return '<div class="titre-3">' + b[0] + '</div><div class="texte">' + b[1] + '</div>'; }).join('') +
    '<div class="texte text-center">' + p.avis + '</div>';
  var visites = '<div class="texte">Je te montre les vrais écrans, avec les vrais vins, dans l\'ordre de la vie d\'une bouteille. De la SAQ à la table. Fais tout le tour, ou une seule page. Rien ne s\'enregistre pendant une visite.</div>' +
    '<div class="item-liste" onclick="lancerVisiteV2(0, 0, true)">Tout le tour</div>' +
    VISITES_V2.map(function(m) {
      return '<div class="titre-3">' + m.moment + '</div>' + m.pages.map(function(page) {
        return '<div class="item-liste accordeon-1" onclick="lancerVisiteV2(' + PAGES_VISITE_V2.indexOf(page) + ', 0)">' + page.titre + '</div>';
      }).join('');
    }).join('');
  var questions = '<div class="texte">Touche une question, la visite part de là.</div>' +
    VISITES_V2.map(function(m) {
      var q = m.pages.map(function(page) {
        var n = PAGES_VISITE_V2.indexOf(page);
        return page.etapes.map(function(e, i) {
          return e.question ? '<div class="item-liste accordeon-1 multiligne" onclick="lancerVisiteV2(' + n + ', ' + i + ')">' + e.question + '</div>' : '';
        }).join('');
      }).join('');
      return q ? '<div class="titre-3">' + m.moment + '</div>' + q : '';
    }).join('');
  return insecablesV2(volet('presentation', 'Présentation', true, presentation) +
    volet('visites', 'Visites guidées', false, visites) +
    volet('questions', 'Questions', false, questions));
}

// ==================== LA VISITE ====================
// La visite en cours : { p (la page, dans PAGES_VISITE_V2), i (l'étape), tour (vrai : tout le tour, page après page),
// ecran (ouvert), n (étape montrée : une cible guettée d'une étape passée ne s'allume plus), tri (le Tri gardé, voir plus bas) }
var VISITE_V2 = null;

// Le vin que la visite montre : un des tiens, en cave (avec photo, cépage et code SAQ si possible) ; toujours le même.
// max (facultatif) : pas plus de bouteilles que ça (« + » en refuse une sixième)
function vinDeLaVisiteV2(max) {
  var enCave = bouteillesEnCaveV2(), compte = {}, cle = function(i) { return String(i['Code-barres'] || '').trim(); };
  enCave.forEach(function(i) { compte[cle(i)] = (compte[cle(i)] || 0) + 1; });
  var w = enCave.filter(function(i) { return i['Photo URL'] && i.Cepage && i['Code SAQ']; }).concat(enCave, ALL_DATA || [])
    .filter(function(i) { return !max || (compte[cle(i)] || 0) <= max; })[0];
  return w ? w['Code-barres'] : '';
}
// Un écran qui montre un vin : sans aucun vin (une cave neuve), la bulle parle sur l'accueil
function ecranVinVisiteV2(ouvrir) {
  var code = vinDeLaVisiteV2();
  if (code) ouvrir(code);
}
// Un formulaire d'un vin (+, ⇄, 🍷, 🎁) : son écran d'abord (il pose le vin en cours), caché comme après un toucher, puis le formulaire
function formulaireVinVisiteV2(ouvrir, max) {
  var code = vinDeLaVisiteV2(max);
  if (!code) return;
  ouvrirMenuActionV2(code, wineResultDepuisMemoireV2(code));
  cacherToutesPagesV2();
  ouvrir();
}
// Boire, Donner : plusieurs bouteilles, la première choisie — la visite montre le formulaire
function bouteilleVisiteV2(action) {
  var b = bottlesActivesV2();
  if (b.length > 1) choisirBouteilleActionV2(action, b[0].bottle);
}
// Le Tri garde sa tournée sur le téléphone dès qu'il la calcule : la visite la remet comme elle était
function garderTriVisiteV2() {
  if (VISITE_V2.tri !== undefined) return;
  try { VISITE_V2.tri = localStorage.getItem(CLE_STOCKAGE_MENAGE_V2); } catch (e) { VISITE_V2.tri = null; }
}
function remettreTriVisiteV2() {
  if (!VISITE_V2 || VISITE_V2.tri === undefined) return;
  empV2Mode = 'plan';   // l'Historique du Tri qui arriverait plus tard ne recalcule rien
  try {
    if (VISITE_V2.tri === null) localStorage.removeItem(CLE_STOCKAGE_MENAGE_V2); else localStorage.setItem(CLE_STOCKAGE_MENAGE_V2, VISITE_V2.tri);
  } catch (e) {}
  MENAGE_V2 = reprendreMenageV2();
  delete VISITE_V2.tri;
}

// Une page seule (tour faux), ou tout le tour depuis cette page (tour vrai)
function lancerVisiteV2(p, i, tour) {
  VISITE_V2 = { p: p, i: i, tour: !!tour, ecran: null, n: 0 };
  cacherPageV2('modeEmploiV2Container');
  document.getElementById('visiteV2').style.display = 'flex';
  montrerEtapeVisiteV2();
  trouVisiteV2();
}

// Les étapes d'une page ; tout le tour, le pont vers la suivante en plus, sur le même écran
function etapesVisiteV2(p) {
  var page = PAGES_VISITE_V2[p], etapes = page.etapes;
  if (!VISITE_V2.tour || !page.suite) return etapes;
  return etapes.concat([{ ecran: etapes[etapes.length - 1].ecran, texte: page.suite }]);
}
// Le bout de la visite : la dernière page du tour, ou la page seule
function derniereVisiteV2() { return !VISITE_V2.tour || VISITE_V2.p === PAGES_VISITE_V2.length - 1; }
function premiereVisiteV2() { return !VISITE_V2.tour || VISITE_V2.p === 0; }

// ‹ et › : l'étape d'avant, celle d'après — tout le tour, d'une page à l'autre ; après la dernière (✓), retour au Mode d'emploi
function avancerVisiteV2(pas) {
  var v = VISITE_V2;
  if (!v) return;
  var i = v.i + pas;
  if (i >= etapesVisiteV2(v.p).length) {
    if (derniereVisiteV2()) { quitterVisiteV2(); return; }
    v.p++;
    i = 0;
  } else if (i < 0) {
    if (premiereVisiteV2()) return;
    v.p--;
    i = etapesVisiteV2(v.p).length - 1;
  }
  v.i = i;
  montrerEtapeVisiteV2();
}

function quitterVisiteV2() {
  if (!VISITE_V2) return;
  eteindreCibleVisiteV2();
  rangerEcranVisiteV2();
  VISITE_V2 = null;
  document.getElementById('visiteV2').style.display = 'none';
  revenirPageV2('modeEmploiV2Container');   // là où on était rendu, le volet ouvert gardé
}

function montrerEtapeVisiteV2() {
  var v = VISITE_V2, page = PAGES_VISITE_V2[v.p], etapes = etapesVisiteV2(v.p), e = etapes[v.i], ecran = e.ecran || page.ecran, n = ++v.n;
  eteindreCibleVisiteV2();
  if (ecran !== v.ecran) {   // un autre écran : on repart de l'accueil, puis on l'ouvre
    rangerEcranVisiteV2();
    v.ecran = ecran;
    ECRANS_VISITE_V2[ecran]();
  }
  document.getElementById('visiteV2-titre').textContent = page.titre + ' · ' + (v.i + 1) + ' / ' + etapes.length;
  document.getElementById('visiteV2-texte').textContent = insecablesV2(e.texte);
  document.getElementById('visiteV2-avant').classList.toggle('desactive', v.i === 0 && premiereVisiteV2());
  document.getElementById('visiteV2-apres').textContent = v.i === etapes.length - 1 && derniereVisiteV2() ? '✓' : '›';
  document.getElementById('visiteV2').classList.remove('haut');
  if (e.cible) allumerCibleVisiteV2(e.cible, n, 40);
}

// Ce que l'étape montre peut arriver après son écran (une liste qui se charge) : guetté 4 s au plus, puis amené au
// milieu de l'écran et allumé ; la bulle passe en haut quand il est en bas. Pas trouvé : la bulle parle seule.
function allumerCibleVisiteV2(selecteur, n, essais) {
  if (!VISITE_V2 || VISITE_V2.n !== n) return;   // la visite a changé d'étape, ou est finie
  var el = document.querySelector(selecteur), r = el && el.getBoundingClientRect();
  if (!r || !r.width || !r.height) {
    if (essais > 0) setTimeout(function() { allumerCibleVisiteV2(selecteur, n, essais - 1); }, 100);
    return;
  }
  el.scrollIntoView({ block: 'center' });
  el.classList.add('visite-cible');
  r = el.getBoundingClientRect();
  document.getElementById('visiteV2').classList.toggle('haut', (r.top + r.bottom) / 2 > window.innerHeight * 0.55);
}

// Le projecteur : la page assombrie, sauf un trou autour de ce qui est montré (un rond reste un rond) ; sans cible, toute la
// page. Suivi à chaque image tant que la visite dure : un panneau qui glisse, une photo qui arrive ou l'écran qu'on tourne
// déplacent la cible. Le chemin n'est réécrit que s'il change.
var IMAGE_VISITE_V2 = 0;
function trouVisiteV2() {
  cancelAnimationFrame(IMAGE_VISITE_V2);   // jamais deux suivis à la fois
  if (!VISITE_V2) return;
  var el = document.querySelector('.visite-cible'), d = 'M-9999 -9999H9999V9999H-9999Z';
  if (el) {
    var r = el.getBoundingClientRect(), m = 6, x = r.left - m, y = r.top - m, w = r.width + 2 * m, h = r.height + 2 * m;
    var rayon = getComputedStyle(el).borderTopLeftRadius, a = Math.min(w, h) / 2;
    if (rayon.indexOf('%') < 0) a = Math.min(a, parseFloat(rayon) ? parseFloat(rayon) + m : 0);
    var arc = function(ax, ay) { return 'A' + a + ' ' + a + ' 0 0 1 ' + ax + ' ' + ay; };
    d += 'M' + (x + a) + ' ' + y + 'H' + (x + w - a) + arc(x + w, y + a) + 'V' + (y + h - a) + arc(x + w - a, y + h) +
      'H' + (x + a) + arc(x, y + h - a) + 'V' + (y + a) + arc(x + a, y) + 'Z';
  }
  var trou = document.getElementById('visiteV2-trou');
  if (trou.getAttribute('d') !== d) trou.setAttribute('d', d);
  IMAGE_VISITE_V2 = requestAnimationFrame(trouVisiteV2);
}

function eteindreCibleVisiteV2() {
  Array.prototype.forEach.call(document.querySelectorAll('.visite-cible'), function(el) { el.classList.remove('visite-cible'); });
}

// Entre deux écrans, l'app revient à l'accueil : panneaux de filtres refermés, pages et menu cachés, aucun vin en cours,
// le Tri remis comme avant
function rangerEcranVisiteV2() {
  Array.prototype.forEach.call(document.querySelectorAll('.panneau-gauche.ouvert'), function(p) { fermerFiltresV2(p.id.replace(/-filtres$/, '')); });
  cacherToutesPagesV2();
  menuActionV2Context = null;
  remettreTriVisiteV2();
}
