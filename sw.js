/* ============================================================
   © 2026 Dionysos — Tous droits réservés
   SW.JS — copie de l'app dans le téléphone (ouverture sans réseau)
   Réseau d'abord : avec du réseau, rien ne change (et la copie se refait au passage) ;
   sans réseau, s'il traîne entre les murs de béton, ou s'il répond mal (fichier introuvable, erreur du site :
   un fichier qui manquerait à l'app), la copie gardée répond.
   Ne touche jamais au backend (POST vers Apps Script) ni aux photos des bouteilles (SAQ).
============================================================ */

var CACHE_APP = 'dionysos-app-v3';   // v3 (28 oct. 2026) : le lecteur de codes-barres rangé dans lecteur/
var DELAI_RESEAU = 4000; // au-delà, la copie répond

// Gardés dès l'installation : l'app elle-même et ce qu'elle affiche sans réseau
var FICHIERS = [
  'index-v2.html', 'styles-v2.css', 'scripts-socle-v2.js', 'scripts-communs-v2.js', 'scripts-scan-v2.js',
  'scripts-cave-v2.js', 'scripts-achat-v2.js', 'scripts-recherche-v2.js', 'scripts-accords-v2.js',
  'scripts-emplacements-v2.js', 'scripts-historique-v2.js', 'scripts-fiche-v2.js', 'scripts-mode-emploi-v2.js',
  'images/scan.png', 'images/saq1.PNG', 'images/partager-spinner-3.svg', 'images/ne-pas-racheter.svg',
  'images/interdit.svg', 'images/lampe.svg', 'images/icone-ipad.png', 'images/vin.ico',
  'images/promo.svg', 'images/cepage-absent.svg', 'images/en-cave.svg',
  'lecteur/zxing-wasm-3.1.6.js', 'lecteur/zxing_reader-3.1.6.wasm'
];
// Hors du site, mais nécessaires sans réseau : l'ancien lecteur de codes-barres (secours) et l'image de fond
var EXTERNES = [
  'https://cdnjs.cloudflare.com/ajax/libs/quagga/0.12.1/quagga.min.js',
  'https://res.cloudinary.com/dym93w23h/image/upload/v1780614859/fond_k08qtb.jpg'
];

// L'anti-cache ?v= change chaque heure : une seule copie par fichier, sans le ?v=
function cleCache(url) { return url.split('?')[0]; }

// Une réponse qui vaut d'être gardée et servie (une image d'un autre site arrive « opaque » : on ne peut pas la lire)
function reponseBonne(rep) { return rep && (rep.ok || rep.type === 'opaque'); }

function aGarder(url) {
  var u = new URL(url);
  if (u.origin === self.location.origin) return u.pathname.slice(-6) !== '/sw.js';
  return EXTERNES.indexOf(u.origin + u.pathname) !== -1;
}

self.addEventListener('install', function(e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE_APP).then(function(cache) {
    return Promise.all(FICHIERS.concat(EXTERNES).map(function(url) {
      var req = new Request(url, EXTERNES.indexOf(url) !== -1 ? { mode: 'no-cors' } : {});
      return fetch(req).then(function(rep) {
        if (reponseBonne(rep)) return cache.put(cleCache(req.url), rep);
      }).catch(function() {});
    }));
  }));
});

self.addEventListener('activate', function(e) {
  e.waitUntil(caches.keys().then(function(cles) {
    return Promise.all(cles.filter(function(k) { return k.indexOf('dionysos-app') === 0 && k !== CACHE_APP; })
      .map(function(k) { return caches.delete(k); }));
  }).then(function() { return self.clients.claim(); }));
});

self.addEventListener('fetch', function(e) {
  var req = e.request;
  if (req.method !== 'GET' || !aGarder(req.url)) return;
  e.respondWith(reseauPuisCopie(req));
});

// La page, ses scripts et son style se redemandent toujours au site (qui répond « rien de changé » s'il y a lieu) : le navigateur
// les gardait 10 minutes, et une page d'avant une publication s'ouvrait avec les scripts d'après (24 déc. 2026, sur l'iPad :
// « null is not an object » en ouvrant le menu)
function estDeLApp(url) { return /\.(html|js|css)$/.test(cleCache(url)) && url.indexOf(self.location.origin) === 0; }

function reseauPuisCopie(req) {
  var cle = cleCache(req.url);
  var reseau = (estDeLApp(req.url) ? fetch(req, { cache: 'no-cache' }) : fetch(req)).then(function(rep) {
    if (reponseBonne(rep)) {
      var copie = rep.clone();
      caches.open(CACHE_APP).then(function(cache) { cache.put(cle, copie); });
    }
    return rep;
  });
  var delai = new Promise(function(ok) { setTimeout(ok, DELAI_RESEAU); });
  return Promise.race([reseau.catch(function() { return null; }), delai.then(function() { return null; })]).then(function(rep) {
    if (reponseBonne(rep)) return rep;
    // Pas de bonne réponse à temps : la copie ; sans copie, on attend quand même le réseau (sa réponse, même mauvaise)
    return caches.match(cle).then(function(copie) { return copie || reseau; });
  });
}
