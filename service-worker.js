// service-worker.js
const CACHE_NAME = 'labescrita-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/offline.html',
  '/manifest.json',
  '/css/style.css',
  '/js/app.js',
  '/js/router.js',
  '/js/analyzer.js',
  '/js/rewrite-engine.js',
  '/js/nlp-engine.js',
  '/js/ui.js',
  '/js/storage.js',
  '/js/db.js',
  '/js/charts.js',
  '/js/onboarding.js',
  '/js/utils.js',
  '/screens/home.html',
  '/screens/analise.html',
  '/screens/relatorio.html',
  '/screens/reescrita.html',
  '/screens/aprendizagem.html',
  '/screens/historico.html',
  '/screens/configuracoes.html',
  '/data/rules.js',
  '/data/academic-guidelines.js',
  '/assets/icons/icon-512.png',
  '/assets/icons/icon.svg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      return response || fetch(event.request).catch(() => caches.match('/offline.html'));
    })
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
    ))
  );
  self.clients.claim();
});

// ========== EXTENSÃO: Background Sync ==========
self.addEventListener('sync', function(event) {
    if (event.tag === 'sync-analises') {
        event.waitUntil(
            (async () => {
                const cache = await caches.open(CACHE_NAME);
                const requests = await cache.match('/pending-sync');
                if (requests) {
                    // Reenvia as análises pendentes (implementação simplificada)
                    console.log('[ServiceWorker] Executando sync pendente');
                }
            })()
        );
    }
});