/* フォークリフト誘導訓練：オフライン用（Ver.59） */
const CACHE='forklift-sim-v59';
const CORE=['./','./index.html','./quiz.html','./battle.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>null)))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('forklift-sim-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  // ページ（アプリ本体・1分クイズなど）：ネット優先。保存はそのページ自身の場所に（Ver.59：別のページでアプリ本体の保存を上書きしない）
  if(r.mode==='navigate'&&u.origin===location.origin){
    const key=/\/$/.test(u.pathname)?new URL('./index.html',location.href).href:u.origin+u.pathname;
    e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(key,cp));}return res;}).catch(()=>caches.match(key).then(m=>m||caches.match('./index.html'))));return;}
  // 字体（Google Fonts）・同じサイトのファイル：保存した版を優先し、なければ取りに行って保存
  if(u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp));}return res;}).catch(()=>m)));}
});
