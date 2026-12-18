/* Offline support for The Cosmic Jigsaw.
   Pages and scripts are fetched fresh from the network first, so updates show up straight away;
   the saved copy is used only when there is no connection. Bump VERSION to clear old caches. */
const VERSION='cj-2026-12-18a';
const SHELL=[
"./",
"index.html",
"manifest.webmanifest",
"icon.svg",
"icons/icon-192.png",
"icons/icon-512.png",
"icons/apple-touch-icon.png",
"css/board/base.css",
"css/board/layout.css",
"css/board/casepage.css",
"https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js",
"js/board/data/rings-and-themes.js",
"js/board/data/theories/shape-of-the-world.js",
"js/board/data/theories/space-travel-hoaxes.js",
"js/board/data/theories/hidden-objects-and-doom.js",
"js/board/data/theories/aliens-and-cover-ups.js",
"js/board/data/theories/nature-of-the-cosmos.js",
"js/board/data/theories/alien-beings.js",
"js/board/data/theories/spirits-and-the-unseen.js",
"js/board/data/theories/secret-projects-and-tech.js",
"js/board/data/theories/lost-worlds.js",
"js/board/data/theories/myths-and-legends.js",
"js/board/art.js",
"js/board/data/connections.js",
"js/board/data/people-and-checkers.js",
"js/board/data/trails.js",
"js/board/ui.js",
"js/board/scene3d.js",
"js/board/links.js",
"js/board/casepage.js",
"js/board/quiz.js",
"js/board/explore.js",
"js/board/iris.js",
"js/board/extras.js",
"js/board/more.js",
"js/board/helper.js",
"js/board/more2.js",
"js/board/data/whats-new.js",
"js/board/config.js",
"js/board/accounts.js","js/board/more3.js","js/board/more4.js","js/board/more5.js","js/board/data/places.js","js/board/data/world.js",
"js/board/pages.js"
];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>Promise.all(SHELL.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url),same=u.origin===location.origin,cdn=u.hostname==='cdnjs.cloudflare.com';
 if(!same&&!cdn)return;
 e.respondWith(fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(VERSION).then(c=>c.put(r,cp))}return res})
  .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):Response.error()))))});
