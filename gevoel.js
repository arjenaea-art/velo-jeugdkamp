/* Hoe de app aanvoelt: tikjes bij knoppen, indrukken, en een strakke bovenkant op iPhone.
   Android: navigator.vibrate. iPhone kent dat niet. Daar ligt over elke knop een doorzichtig label met een
   verborgen schakelaar: een echte tik zet die om, en iOS geeft daar zelf een tikje bij. Vanuit code kan dat
   sinds iOS 26.5 niet meer, dus het werkt alleen op knoppen, niet bij slepen of tikken op de kaart. */
window.GEVOEL=(()=>{
const LS='velokamp-tril',H=document.documentElement;
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
const app=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const kanTril=!ios&&typeof navigator.vibrate==='function'&&matchMedia('(pointer:coarse)').matches,kanTik=ios&&'switch' in HTMLInputElement.prototype;
let aan=true;try{aan=localStorage.getItem(LS)!=='uit'}catch{}
const SOORT={licht:12,knop:18,sterk:[16,45,28],weg:[30,50,30]};
const tril=s=>{if(aan&&kanTril)try{navigator.vibrate(SOORT[s]||SOORT.licht)}catch{}};

/* ---------- stijl ---------- */
document.head.insertAdjacentHTML('beforeend',`<style>
button,summary,.chip,select{-webkit-tap-highlight-color:transparent;touch-action:manipulation}
@media(pointer:coarse){
.knop,.chip,.ik,.sluit,.rond,.infoknop,#knoppen button,nav button svg,#dagen button,.betaald{transition:scale .22s cubic-bezier(.3,1.8,.5,1)}
.knop:active,.chip:active,.ik:active,.betaald:active,#p-kaart #dagen button:active{scale:.95;transition-duration:.05s}
.sluit:active,.rond:active,.infoknop:active,#knoppen button:active,nav button:active svg{scale:.86;transition-duration:.05s}
.rijen button:active,.taken button:active,.zaak:active,.meer:active{opacity:.55}}
.tikje{position:absolute;inset:0;z-index:1;margin:0;cursor:pointer;-webkit-user-select:none;user-select:none}.bord>.tikje{inset:-8px -2px}
.tikje input{position:absolute;width:1px;height:1px;min-height:0;margin:0;padding:0;border:0;visibility:hidden}
:disabled>.tikje{display:none}
#statusstrook{position:fixed;z-index:30;top:0;left:0;right:0;height:12px;background-color:#0e6b33;pointer-events:none}
[data-lucht=nacht] #statusstrook{background-color:#050b24}[data-lucht=schemer] #statusstrook{background-color:#1b2559}
.iosapp .kaartaan header .wrap{padding-top:14px}
</style>`);
addEventListener('touchstart',()=>{},{passive:true});   /* anders werkt :active niet op iPhone */

/* iOS 26 en later legt in een app op het beginscherm een waas over de bovenkant, tenzij daar een vaste, dekkende
   strook staat (vanaf 10 px hoog, volle breedte). De statusbalk krijgt dan de kleur van die strook. */
if(ios&&app){H.classList.add('iosapp');const s=document.createElement('div');s.id='statusstrook';s.setAttribute('aria-hidden','true');document.body.prepend(s)}

/* ---------- Android ---------- */
if(kanTril)addEventListener('click',e=>{const b=e.target.closest?.('button,summary');if(!b||!e.isTrusted||b.disabled)return;
  const d=b.dataset,a=d.a||d.k||'';tril(/^(verwijder|opmweg)$/.test(a)?'weg':a==='vink'||d.v==='klaar'?'sterk':b.classList.contains('rood')?'knop':'licht')});

/* ---------- iPhone ---------- */
const leg=b=>{
  if(b.querySelector(':scope>.tikje'))return;
  const l=document.createElement('label'),i=document.createElement('input');l.className='tikje';l.setAttribute('aria-hidden','true');i.type='checkbox';i.setAttribute('switch','');l.append(i);
  i.addEventListener('click',e=>{e.stopPropagation();      /* de knop heeft de eerste klik al gehad */
    if(b.type==='submit'&&b.form&&b.isConnected)b.form.requestSubmit(b)});   /* het label slikt het versturen in, dus dat doen we zelf */
  for(const t of['input','change'])i.addEventListener(t,e=>e.stopPropagation());
  if(getComputedStyle(b).position==='static')b.style.position='relative';
  b.append(l)};
const allemaal=n=>{if(n.nodeType!==1)return;if(n.matches('button'))leg(n);else n.querySelectorAll('button').forEach(leg)};
let kijker=null;
function start(){if(!kanTik||!aan||kijker)return;allemaal(document.body);
  kijker=new MutationObserver(l=>{for(const m of l){if(m.target.nodeName==='BUTTON')leg(m.target);m.addedNodes.forEach(allemaal)}});kijker.observe(document.body,{childList:true,subtree:true})}
function stop(){kijker?.disconnect();kijker=null;document.querySelectorAll('.tikje').forEach(l=>l.remove())}
start();

return{tril,kan:kanTril||kanTik,aan:()=>aan,zet(v){aan=v;try{v?localStorage.removeItem(LS):localStorage.setItem(LS,'uit')}catch{}if(v){start();tril('sterk')}else stop()}}})();
