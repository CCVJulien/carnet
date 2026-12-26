// Réseau d'abord pour rester à jour, copie locale sans réseau. Les images de la carte ne sont pas stockées ici.
const C='carnet-1',F=['./','index.html','carnet.json','app.js','app.css','manifest.json','icone.svg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET')return;
 if(u.origin==location.origin)e.respondWith((async()=>{const c=await caches.open(C);
  const net=fetch(e.request.url,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(e.request.url.split('#')[0],r.clone());return r});
  const vieux=await c.match(e.request,{ignoreSearch:true});if(!vieux)return net;
  return Promise.race([net.then(r=>r.ok?r:vieux,()=>vieux),new Promise(r=>setTimeout(r,4000,vieux))])})());
 else if(/^(cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com)$/.test(u.hostname))e.respondWith((async()=>{const c=await caches.open(C),v=await c.match(e.request);if(v)return v;const r=await fetch(e.request);if(r.ok||r.type=='opaque')c.put(e.request,r.clone());return r})())});
