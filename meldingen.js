/* Meldingen aan- en uitzetten. De teksten staan in pluim.js, het tonen gebeurt in sw.js. */
{
const K=window.KAMP,{LS,LZ,el}=K,ik=()=>LS('ik'),kan=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const PL=m=>`<img src="pluim-${m}.svg" alt="" width="72" height="72">`;
let bezig=false,fout='';
document.head.append(el(`<style>
.pluim{display:grid;grid-template-columns:72px minmax(0,1fr);gap:4px 14px;align-items:center;background:var(--navy,#0c1766);color:#fff;border-radius:18px;padding:16px;margin-bottom:20px}
.pluim img{grid-row:1/3;align-self:start}.pluim p{margin:0;line-height:1.4}.pluim b{font:800 19px/1.15 var(--kop);letter-spacing:-.02em;display:block;margin-bottom:4px}
.pluim .kn{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.pluim button{min-height:44px;padding:0 16px;border-radius:10px;font-weight:700;font-size:15px;background:var(--geel);color:var(--inkt)}.pluim button.z{background:none;color:#fff;border:1.5px solid rgba(255,255,255,.5)}.pluim button:disabled{opacity:.6}.pluim button:focus-visible{outline-color:var(--geel)}
#d-wie .pluim{margin:0}
</style>`));

const sub=async()=>kan()?(await navigator.serviceWorker.ready).pushManager.getSubscription():null;
const sleutelBytes=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const gelijk=(a,b)=>{if(!a)return true;a=new Uint8Array(a);return a.length===b.length&&a.every((x,i)=>x===b[i])};
/* de meldingen draaien los van de app en hebben zelf de code nodig om op te halen wat er te melden is */
async function bewaar(o){const c=await caches.open('velokamp-instel');if(o)await c.put('/instel',new Response(JSON.stringify(o)));else await c.delete('/instel')}

async function meldAan(){
  const k=sleutelBytes(K.sleutel()),r=await navigator.serviceWorker.ready;let s=await r.pushManager.getSubscription();
  if(s&&!gelijk(s.options?.applicationServerKey,k)){await s.unsubscribe();s=null}
  s??=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:k});
  const a=await K.vraag({actie:'meld_aan',endpoint:s.endpoint,naam:ik()});
  await bewaar({api:window.KAMP_API,code:K.code(),endpoint:s.endpoint});
  LZ('meld',JSON.stringify({naam:ik(),dag:new Date().toDateString(),ep:s.endpoint,code:K.code(),alles:a.alles===true}));return s}
const stand=()=>{try{return JSON.parse(LS('meld')||'null')}catch{return null}};

const TXT={aan:'Het aanzetten lukte niet. Controleer je internet en probeer het opnieuw.',proef:'De proefmelding kwam niet weg. Probeer het zo opnieuw.'};
async function doe(f,b,m){if(bezig)return;bezig=true;fout='';if(b)b.disabled=true;try{await f()}catch(e){console.log('melding',e?.code||e?.name||e);fout=TXT[m]||TXT.aan}finally{bezig=false;teken()}}
const aan=b=>doe(async()=>{
  if(await Notification.requestPermission()!=='granted')return;
  await meldAan();await proef()},b,'aan');
async function proef(){const j=await K.vraag({actie:'meld_proef',endpoint:stand().ep});if(j.status>=300)throw{code:'push'+j.status}}
async function uit(){const s=stand();LZ('meld',null);LZ('meldnee','1');await bewaar(null);try{if(s)await K.vraag({actie:'meld_uit',endpoint:s.ep})}catch{}try{await (await sub())?.unsubscribe()}catch{}}
K.bijUit=()=>stand()?uit().then(()=>LZ('meldnee',null)):null;

function kaart(inDialoog){
  const n=ik();if(!K.sleutel()||!n)return null;
  const N=n.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),s=stand(),mk=(m,h,k='')=>el(`<div class="pluim">${PL(m)}<p>${h}${fout?`<br><span role="alert" style="color:var(--geel);font-weight:600">${fout}</span>`:''}</p>${k?`<div class="kn">${k}</div>`:''}</div>`);
  if(!kan())return inDialoog?mk('blij',K.isIos()&&!K.alsApp()?'<b>Meldingen van Pluim</b>Op een iPhone werkt dat pas als de app op je beginscherm staat. Tik in Safari op Deel en dan op “Zet op beginscherm”.':'<b>Meldingen van Pluim</b>Deze browser kan geen meldingen sturen. Probeer het op je telefoon.'):null;
  if(Notification.permission==='denied')return inDialoog?mk('streng','<b>Pluim mag niks zeggen</b>Meldingen staan geblokkeerd. Zet ze aan in de instellingen van je telefoon, bij Kampleijers.'):null;
  if(s&&Notification.permission==='granted')return inDialoog?mk('blij',`<b>Pluim houdt ${N} in de gaten</b>Je krijgt een melding 3 dagen en 1 dag voor ${s.alles?'elke deadline, ook die van de rest':'je deadlines'}, rond kwart over vijf.`,'<button data-m="proef">Stuur een proefmelding</button><button class="z" data-m="uit">Zet uit</button>'):null;
  if(!inDialoog&&LS('meldnee'))return null;
  return mk('blij',`<b>Hoi ${N}, ik ben Pluim</b>Zal ik je helpen herinneren? Ik stuur een melding 3 dagen en 1 dag voor je deadlines. Heel rustig. Meestal.`,`<button data-m="aan">Meldingen aan</button>${inDialoog?'':'<button class="z" data-m="nee">Nee, ik onthoud alles</button>'}`)}
function teken(){document.querySelectorAll('.pluim').forEach(x=>x.remove());
  const a=kaart(false);if(a)document.getElementById('hoi').after(a);
  const b=kaart(true);if(b)document.querySelector('#d-wie .appknoppen').before(b)}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-m]');if(!b)return;const m=b.dataset.m;
  if(m==='aan')aan(b);if(m==='nee'){LZ('meldnee','1');teken()}if(m==='proef')doe(proef,b,'proef');if(m==='uit')doe(uit,b,'aan')});

/* bij openen, bij een andere naam en bij een nieuwe teamcode opnieuw doorgeven */
async function bijwerken(){teken();const s=stand();if(!s||!kan()||Notification.permission!=='granted'||!ik()||!K.sleutel()||!K.code())return;
  if(s.naam!==ik()||s.dag!==new Date().toDateString()||s.code!==K.code()||s.alles===undefined)try{await meldAan();teken()}catch{}}
addEventListener('velo-push',()=>K.ingelogd.then(bijwerken));addEventListener('velo-ik',bijwerken);

/* op een melding getikt: open die taak */
const opent=id=>/^[\w-]{1,64}$/.test(id||'')&&dispatchEvent(new CustomEvent('velo-taak',{detail:id}));
const h=/^#taak=([\w-]+)/.exec(location.hash);if(h){history.replaceState(null,'',location.pathname);addEventListener('load',()=>opent(h[1]))}
navigator.serviceWorker?.addEventListener('message',e=>{if(e.data?.taak!==undefined)opent(e.data.taak)});
}
