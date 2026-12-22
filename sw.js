// 全部のファイルを保存して、ネットがなくても開けるようにする。
// ファイルを足したら FILES に足し、CACHE_NAME の番号を上げる(tests/check-files.test.mjs が漏れを見つける)
const CACHE_NAME = 'hakoniwa-v9';
const FILES = [
  "./",
  "./assets/bld_0.png",
  "./assets/bld_1.png",
  "./assets/bld_2.png",
  "./assets/bld_3.png",
  "./assets/button.png",
  "./assets/tag.png",
  "./assets/yard.png",
  "./assets/bent_panel.png",
  "./assets/hole.png",
  "./assets/ground.png",
  "./assets/cheer_0.png",
  "./assets/cheer_1.png",
  "./assets/cheer_2.png",
  "./assets/icon_safety.png",
  "./assets/icon_quality.png",
  "./assets/icon_schedule.png",
  "./assets/icon_cost.png",
  "./assets/car.png",
  "./assets/clutter.png",
  "./assets/cone.png",
  "./assets/excavator.png",
  "./assets/guide.png",
  "./assets/house_bg.png",
  "./assets/inspector.png",
  "./assets/materials.png",
  "./assets/rail.png",
  "./assets/road_0.png",
  "./assets/road_1.png",
  "./assets/road_2.png",
  "./assets/road_3.png",
  "./assets/roller.png",
  "./assets/title_bg.png",
  "./assets/tree.png",
  "./assets/truck.png",
  "./assets/worker.png",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./index.html",
  "./manifest.webmanifest",
  "./src/art/placeholder.js",
  "./src/config.js",
  "./src/data/sites.js",
  "./src/logic/site.js",
  "./src/main.js",
  "./src/scenes/actors.js",
  "./src/scenes/CompleteScene.js",
  "./src/scenes/SiteScene.js",
  "./src/scenes/TitleScene.js",
  "./vendor/phaser.min.js",
  "./src/scenes/ui.js"
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('hakoniwa-') && k !== CACHE_NAME).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE_NAME).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || fetch(e.request)));
});

// ページから聞かれたら、全部保存できているかを返す
self.addEventListener('message', e => {
  if (e.data?.type !== 'status') return;
  e.waitUntil(caches.open(CACHE_NAME)
    .then(c => Promise.all(FILES.map(f => c.match(f))))
    .then(hits => e.source.postMessage({ type: 'cached', ok: hits.every(Boolean) })));
});
