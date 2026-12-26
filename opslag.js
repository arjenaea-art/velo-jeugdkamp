/* Koppelt de app aan de opslag in Google Drive: inloggen met teamcode, gedeelde gegevens, installeren.
   Biedt dezelfde functies als de Claude-versie (claude.use('db')), zodat index.html gelijk kan blijven. */
{
const API=window.KAMP_API,LS=k=>{try{return localStorage.getItem('velokamp-'+k)}catch{return null}},LZ=(k,v)=>{try{v===null?localStorage.removeItem('velokamp-'+k):localStorage.setItem('velokamp-'+k,v)}catch{}};
const kopie=o=>JSON.parse(JSON.stringify(o));
const samen=(a,b)=>{for(const k in b){const o=b[k];if(o&&typeof o==='object'&&!Array.isArray(o))a[k]=samen(a[k]&&typeof a[k]==='object'?a[k]:{},o);else a[k]=o}return a};

/* link met code: https://.../#code=XXXX-XXXX-XXXX */
const m=/^#code=([A-Za-z0-9-]+)/.exec(location.hash);
let code=LS('code');
if(m){code=m[1].toUpperCase();history.replaceState(null,'',location.pathname)}

let server={},stand='',vers=false,wacht=[],luister=[],schrijfNr=0,bezig=false;
try{const c=JSON.parse(LS('kopie')||'null');if(c&&code){server=c}}catch{}

async function vraag(body){
  const stop=new AbortController(),t=setTimeout(()=>stop.abort(),30000);
  try{const r=await fetch(API,{method:'POST',body:JSON.stringify({code,...body}),signal:stop.signal,redirect:'follow'});const j=await r.json();if(j.fout)throw{code:j.fout};return j}
  catch(e){throw e?.code&&typeof e.code==='string'?e:{code:'unavailable'}}finally{clearTimeout(t)}}
let pushSleutel='';
function neem(j){vers=true;if(j.push!==undefined&&j.push!==pushSleutel){pushSleutel=j.push;setTimeout(()=>dispatchEvent(new Event('velo-push')))}stand=j.stand;if(j.docs){server={};for(const [p,t] of j.docs)try{server[p]=JSON.parse(t)}catch{}LZ('kopie',JSON.stringify(server))}}
const beeld=()=>{const b={...server};for(const o of wacht){if(o.op==='delete')delete b[o.pad];else if(o.op==='set')b[o.pad]=o.data;else if(b[o.pad])b[o.pad]=samen(kopie(b[o.pad]),kopie(o.data))}return b};
function meld(){const b=beeld();luister.forEach(l=>l(b))}

/* lezen: elke 15 seconden zolang de app open is, en meteen bij terugkomen */
async function ververs(){
  if(bezig||!code||!API||wacht.length)return;bezig=true;const nr=schrijfNr;
  try{const j=await vraag({actie:'lees',stand});if(nr===schrijfNr){neem(j);meld()}}
  catch(e){if(e.code==='code')uitloggen('De teamcode is gewijzigd. Vul de nieuwe in.')}finally{bezig=false}}
setInterval(()=>{if(!document.hidden)ververs()},15000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)ververs()});addEventListener('online',ververs);

/* schrijven: direct zichtbaar, op volgorde naar de opslag */
let rij=Promise.resolve();
function schrijf(o){o.data=o.data&&kopie(o.data);wacht.push(o);schrijfNr++;meld();
  const p=rij.then(async()=>{try{neem(await vraag({actie:'schrijf',ops:[o],stand:''}))}catch(e){if(e.code==='code')uitloggen('De teamcode is gewijzigd. Vul de nieuwe in.');throw e}finally{wacht=wacht.filter(x=>x!==o);schrijfNr++;meld()}});
  rij=p.catch(()=>{});return p}

const snap=(p,b)=>({id:p.split('/').pop(),exists:p in b,data:()=>p in b?b[p]:undefined,metadata:{fromCache:!vers,hasPendingWrites:!!wacht.length}});
function volg(maak,next){let oud;const f=b=>{const s=maak(b),k=JSON.stringify([vers,s.k]);if(k===oud)return;oud=k;next(s.s)};luister.push(f);queueMicrotask(()=>{if(vers||Object.keys(server).length)f(beeld())});return()=>{luister=luister.filter(x=>x!==f)}}
const db={
  doc:p=>({id:p.split('/').pop(),path:p,get:async()=>snap(p,beeld()),set:d=>schrijf({op:'set',pad:p,data:d}),update:d=>schrijf({op:'update',pad:p,data:d}),delete:()=>schrijf({op:'delete',pad:p}),
    onSnapshot:n=>volg(b=>({k:b[p]??null,s:snap(p,b)}),n)}),
  collection:c=>({onSnapshot:n=>volg(b=>{const ks=Object.keys(b).filter(k=>k.startsWith(c+'/')).sort();return{k:ks.map(k=>[k,b[k]]),s:{docs:ks.map(k=>snap(k,b)),size:ks.length,empty:!ks.length,metadata:{fromCache:!vers}}}},n)})};
let klaar;const ingelogd=new Promise(r=>klaar=r);
window.claude={use:async n=>n==='db'?ingelogd.then(()=>db):null};

/* ---------- inloggen ---------- */
const el=(h)=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstElementChild};
document.head.append(el(`<style>
#slot{position:fixed;inset:0;z-index:20;background:var(--band) url(golf.svg) no-repeat right -330px top/auto 100%;color:var(--wit);display:grid;place-items:center;padding:20px;overflow:auto}
#slot form{background:var(--wit);color:var(--inkt);border-radius:18px;padding:24px;width:100%;max-width:400px;display:grid;gap:14px}
#slot img{height:72px;width:auto}#slot h1{font-size:32px}#slot p{margin:0}#slot .f{color:#b51c14;font-weight:600}#slot .f:empty{display:none}#slot input{text-transform:uppercase;font-size:20px;letter-spacing:.06em}
#installeer{background:var(--wit);border-radius:14px;padding:14px 16px;margin-bottom:20px;display:grid;gap:10px}#installeer p{margin:0}
.appknoppen{display:flex;flex-wrap:wrap;gap:8px;border-top:1px solid var(--lijn);padding-top:18px}
</style>`));
function toonSlot(f){
  if(document.getElementById('slot')){document.getElementById('slotfout').textContent=f||'';return}
  const s=el(`<div id="slot"><form><img src="logo.svg" alt="" width="117" height="120"><h1>Kampleijers</h1><p>Deze app is voor de kampleiding. Vul de teamcode in.</p><div><label for="slotcode">Teamcode</label><input id="slotcode" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX" required></div><p class="f" id="slotfout" role="alert"></p><button class="knop rood">Open de app</button></form></div>`);
  document.body.append(s);document.getElementById('slotfout').textContent=f||'';
  s.querySelector('form').addEventListener('submit',async e=>{e.preventDefault();const k=s.querySelector('button');code=s.querySelector('input').value.trim().toUpperCase();k.disabled=true;k.textContent='Even kijken…';document.getElementById('slotfout').textContent='';
    if(!await probeer()){k.disabled=false;k.textContent='Open de app'}})}
async function probeer(){
  try{neem(await vraag({actie:'lees',stand:''}));LZ('code',code);document.getElementById('slot')?.remove();klaar();meld();return true}
  catch(e){const t=e.code==='code'?'Deze code klopt niet.':e.code==='niet_ingesteld'?'De opslag is nog niet ingesteld.':'Geen verbinding met de opslag. Probeer het zo opnieuw.';
    if(e.code==='code'){code=null;LZ('code',null);LZ('kopie',null);toonSlot(t)}else if(document.getElementById('slot')||!Object.keys(server).length)toonSlot(t);return false}}
function uitloggen(t){const w=window.KAMP?.bijUit?.();if(!t&&w){Promise.race([w,new Promise(r=>setTimeout(r,2500))]).finally(()=>{LZ('code',null);LZ('kopie',null);location.reload()});return}code=null;server={};stand='';LZ('code',null);LZ('kopie',null);if(t)toonSlot(t);else location.reload()}

/* ---------- installeren en delen ---------- */
let vraagInstal=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();vraagInstal=e;tip()});
const isIos=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
window.KAMP={vraag,LS,LZ,el,isIos,alsApp:()=>alsApp(),code:()=>code,sleutel:()=>pushSleutel,ingelogd};
const alsApp=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function tip(){
  document.getElementById('installeer')?.remove();if(alsApp()||LS('geentip')||!matchMedia('(pointer:coarse)').matches)return;
  const ios=isIos();
  const t=el(`<div id="installeer"><p><b>Zet de app op je telefoon</b><br>${vraagInstal?'Dan open je hem net als een gewone app.':ios?'Tik onderin Safari op Deel en dan op “Zet op beginscherm”. De app vraagt daarna nog één keer om de teamcode. Alleen zo kun je ook meldingen krijgen.':'Open het menu van je browser (⋮) en kies “App installeren” of “Toevoegen aan startscherm”.'}</p><div class="chips">${vraagInstal?'<button class="chip" data-i="ja">Installeren</button>':ios?'<button class="chip" data-i="code">Kopieer teamcode</button>':''}<button class="chip" data-i="nee">Niet nu</button></div></div>`);
  t.addEventListener('click',async e=>{const kn=e.target.closest('[data-i]'),i=kn?.dataset.i;if(i==='nee'){LZ('geentip','1');t.remove()}if(i==='ja'){vraagInstal.prompt();vraagInstal=null;t.remove()}if(i==='code')try{await navigator.clipboard.writeText(code);kn.textContent='Gekopieerd'}catch{kn.textContent=code}});
  document.querySelector('main').prepend(t)}
addEventListener('DOMContentLoaded',()=>{
  const k=el(`<div class="appknoppen"><button class="chip" data-i="deel">App delen met kampleiding</button><button class="chip" data-i="tril"></button><button class="chip" data-i="uit">Uitloggen</button></div>`);
  const tr=k.querySelector('[data-i=tril]'),trT=()=>{const G=window.GEVOEL;tr.hidden=!G?.kan;tr.textContent=`Trillingen ${G?.aan()?'uit':'aan'}zetten`};trT();
  k.addEventListener('click',async e=>{const kn=e.target.closest('[data-i]'),i=kn?.dataset.i;if(i==='tril'){GEVOEL.zet(!GEVOEL.aan());trT()}if(i==='uit')uitloggen();if(i==='deel'){const url=location.origin+location.pathname+'#code='+code;
    if(navigator.share&&matchMedia('(pointer:coarse)').matches)navigator.share({title:'Kampleijers',text:'Kampleijers, onze app voor VELO Jeugdkamp 2027. Alleen voor ons, dus niet doorsturen.',url}).catch(()=>{});
    else try{await navigator.clipboard.writeText(url);kn.textContent='Link gekopieerd'}catch{kn.textContent=url}}});
  document.querySelector('#d-wie .in').append(k);
  if(!API)toonSlot('De opslag is nog niet gekoppeld.');
  else if(!code)toonSlot();
  else{if(Object.keys(server).length)klaar();probeer()}
  ingelogd.then(tip)});
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
}
