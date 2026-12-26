/* Eerst het net, anders de bewaarde versie: updates komen meteen door, en de app opent ook zonder internet. */
importScripts('pluim.js');
const V='velokamp-8',S=['./','config.js','opslag.js','pluim.js','meldingen.js','pluim-blij.svg','pluim-streng.svg','effecten.js','gevoel.js','golf.svg','schild.png','logo.svg','logo-192.png','manifest.webmanifest','kaart/kaart.css','kaart/kaart.js','kaart/terrein.js','kaart/data.js','kaart/three.min.js','kaart/OrbitControls.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(S)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!=='velokamp-instel').map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const k=r.clone();caches.open(V).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./'))))});

/* melding: er komt een leeg seintje binnen, de inhoud halen we zelf op met de teamcode */
self.addEventListener('push',e=>e.waitUntil((async()=>{
  let j=null;
  try{const i=await (await (await caches.open('velokamp-instel')).match('/instel')).json(),stop=new AbortController(),t=setTimeout(()=>stop.abort(),20000);
    j=await (await fetch(i.api,{method:'POST',body:JSON.stringify({code:i.code,actie:'meld_haal',endpoint:i.endpoint}),signal:stop.signal})).json();clearTimeout(t);if(j.fout)j=null}catch{}
  for(const m of pluimBerichten(j).reverse())await self.registration.showNotification(m.kop,{body:m.tekst,icon:`pluim-${m.mood}.png`,badge:'pluim-badge.png',tag:'kampleijers-'+(m.taak||'lijst'),renotify:true,lang:'nl',data:{taak:m.taak}})})()));
self.addEventListener('notificationclick',e=>{e.notification.close();const taak=e.notification.data?.taak||'';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async w=>{const c=w.find(x=>x.url.startsWith(self.registration.scope));
    if(c){await c.focus().catch(()=>{});c.postMessage({taak});return}return self.clients.openWindow(self.registration.scope+(taak?'#taak='+taak:''))}))});
