const CACHE_NAME = 'nesrine-aventure-v4';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.webmanifest',
  './assets/title-art.jpg',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/sprites/nesrine_idle.png',
  './assets/sprites/marouan_walk_1.png',
  './assets/sprites/marouan_walk_0.png',
  './assets/sprites/yasmine_walk_1.png',
  './assets/sprites/yasmine_walk_0.png',
  './assets/sprites/nesrine_attack_2.png',
  './assets/sprites/nesrine_attack_1.png',
  './assets/sprites/nesrine_attack_0.png',
  './assets/sprites/nesrine_fall.png',
  './assets/sprites/nesrine_run_7.png',
  './assets/sprites/nesrine_run_6.png',
  './assets/sprites/nesrine_run_5.png',
  './assets/sprites/nesrine_run_4.png',
  './assets/sprites/nesrine_run_3.png',
  './assets/sprites/nesrine_run_2.png',
  './assets/sprites/nesrine_run_1.png',
  './assets/sprites/nesrine_run_0.png',
  './assets/sprites/nesrine_idle_2.png',
  './assets/sprites/nesrine_idle_1.png',
  './assets/sprites/nesrine_idle_0.png',
  './assets/sprites/nesrine_run.png',
  './assets/sprites/nesrine_jump.png',
  './assets/sprites/nesrine_attack.png',
  './assets/sprites/yasmine.png',
  './assets/sprites/marouan.png',
  './assets/sprites/family_parent.png',
  './assets/sprites/family_child.png',
  './assets/sprites/boss0_malakor.png',
  './assets/sprites/enemy_book.png',
  './assets/sprites/enemy_armor.png',
  './assets/sprites/enemy_gargoyle.png',
  './assets/sprites/boss1_drakeclat.png',
  './assets/sprites/enemy_spiky.png',
  './assets/sprites/enemy_sparkbee.png',
  './assets/sprites/enemy_mossgolem.png',
  './assets/sprites/boss2_vipersang.png',
  './assets/sprites/enemy_shadowmask.png',
  './assets/sprites/enemy_mistlancer.png',
  './assets/sprites/enemy_spintop.png',
  './assets/sprites/boss3_vexor.png',
  './assets/sprites/enemy_motodrone.png',
  './assets/sprites/enemy_mechabee.png',
  './assets/sprites/enemy_crabclaw.png',
  './src/main.js',
  './src/storage.js',
  './src/audio.js',
  './src/sprites.js',
  './src/portraits.js',
  './src/cinematics.js',
  './src/renderer.js',
  './src/levels.js',
  './src/engine.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const isDoc = e.request.mode === 'navigate' || /\.(?:js|css|webmanifest)$/.test(url.pathname) || url.pathname.endsWith('/');
  if (isDoc) {
    e.respondWith(
      fetch(e.request).then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(e.request, clone));
        }
        return res;
      }).catch(() => caches.match(e.request).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then((cached) => {
      if (cached) return cached;
      return fetch(e.request).then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(e.request, clone));
        }
        return res;
      });
    })
  );
});
