/* Animaties van de kamp-app: kampvuur, confetti met shuttles, tentje, vuurwerk, busje en dag/nacht.
   index.html roept window.FX aan. Alles staat stil bij "verminder beweging". */
window.FX=(()=>{
const stil=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,R=(a,b)=>a+Math.random()*(b-a),TAU=Math.PI*2;
const KL=['#d8251c','#12883a','#f7bd2d','#43b649','#1f86c8','#7b3fb5','#ffffff'];
const maak=h=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstElementChild};
document.head.append(maak(`<style>
#fx{position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:none;pointer-events:none;overflow:hidden}
#welkom{position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;margin:0;border:0;padding:20px;background:rgba(6,30,20,.94);color:#fff;text-align:center;overflow:hidden}
#welkom:popover-open{display:grid;place-content:center;justify-items:center;gap:6px;animation:wk .3s}@keyframes wk{from{opacity:0}}
#welkom svg{width:min(340px,86vw);height:auto;overflow:visible}
#welkom h2{font-size:clamp(34px,11vw,58px);line-height:1;color:var(--geel);overflow-wrap:anywhere;animation:plop .7s .9s cubic-bezier(.2,1.7,.4,1) both}#welkom p{margin:4px 0 0;font-size:20px;font-weight:600;animation:wk .5s 1.3s both}
#welkom .balk{width:min(340px,86vw)}@keyframes plop{from{transform:scale(0)}}
.balk i.nieuw{animation:vul .8s 1.7s cubic-bezier(.2,1.9,.4,1) both}@keyframes vul{from{transform:scaleY(0);background:#fff}}
#welkom.feest svg{display:none}#welkom.feest h2,#welkom.feest p{animation-delay:.2s}
.vuur{display:block;width:100%;background:#0b1c33;color:#fff;border-radius:18px;overflow:hidden;margin-top:20px}
.vuur canvas{display:block;width:100%;height:230px}
.vuur span{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding:12px 18px 15px;background:#123021;font-weight:500}.vuur b{font:800 20px/1.1 var(--kop);letter-spacing:-.02em;color:var(--geel)}
/* dag en nacht in de kop */
header{position:relative;overflow:hidden;isolation:isolate;background:var(--band)!important;transition:background-color 1.2s}
.lucht{position:absolute;inset:0;z-index:-1;overflow:hidden;pointer-events:none}
.lucht .golf,.lucht .avond{position:absolute;inset:0;transition:opacity 1.2s}
.lucht .golf{background:url(golf.svg) no-repeat right -330px top/auto 100%}.mini .lucht .golf{background-position:right -170px top}
@media(min-width:900px){.lucht .golf,.mini .lucht .golf{background-position:right top}}
.lucht .avond{opacity:0;background:linear-gradient(#050b24,#0d2350 55%,#1b3b4d)}
.schemer .lucht .avond{opacity:.72;background:linear-gradient(#1b2559,#8c3f6b 60%,#e0793f)}.schemer .lucht .golf{opacity:.45}
.nacht .lucht .avond{opacity:1}.nacht .lucht .golf{opacity:.16}
.lucht i{position:absolute;border-radius:50%;opacity:0}.nacht .lucht .ster{background:#fff;animation:ster var(--t) var(--w) infinite}.schemer .lucht .ster{background:#fff;opacity:.35}
@keyframes ster{0%,100%{opacity:.95}50%{opacity:.25}}
.nacht .lucht .vlieg{width:5px;height:5px;background:#eaff7a;box-shadow:0 0 9px 4px rgba(214,255,90,.65);animation:vlieg var(--t) var(--w) ease-in-out infinite}
@keyframes vlieg{0%,100%{transform:translate(0,0);opacity:0}15%{opacity:1}35%{transform:translate(26px,-22px);opacity:.25}50%{opacity:1}65%{transform:translate(-14px,-38px);opacity:.3}85%{opacity:.95}}
.zonmaan{position:absolute;right:16px;top:112px;width:48px;height:48px;display:grid;place-items:center;border-radius:50%}
.zonmaan svg{width:38px;height:38px;overflow:visible}.zonmaan .maan,.nacht .zonmaan .zon{display:none}.nacht .zonmaan .maan{display:block}.zonmaan .stralen{transform-origin:20px 20px;animation:draai 40s linear infinite}@keyframes draai{to{transform:rotate(360deg)}}
.mini .zonmaan{display:none}@media(min-width:900px){.zonmaan{left:50%;right:auto;top:20px}}
/* busje */
.bus{position:absolute;left:0;top:0;width:44px;height:44px;margin:-41px 0 0 -22px;z-index:2;display:grid;place-items:end center}
.bus svg{width:38px;height:28px;overflow:visible}.bus.rijdt svg{animation:hobbel .22s infinite alternate}@keyframes hobbel{to{transform:translateY(-1.500px) rotate(-1.500deg)}}
.bus .wiel{transform-box:fill-box;transform-origin:center}.bus.rijdt .wiel{animation:draai .5s linear infinite}
</style>`));

/* ---------- deeltjes over het hele scherm ---------- */
const cv=maak('<canvas id="fx" popover="manual" aria-hidden="true"></canvas>'),x=cv.getContext('2d');document.body.append(cv);
let P=[],loopt=false,vorige=0;
function maat(c,g){const d=Math.min(2,devicePixelRatio||1),b=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(b*d)||c.height!==Math.round(h*d)){c.width=Math.round(b*d);c.height=Math.round(h*d)}g.setTransform(d,0,0,d,0,0);return[b,h]}
function gooi(){try{cv.hidePopover()}catch{}try{cv.showPopover()}catch{}if(!loopt){loopt=true;vorige=performance.now();requestAnimationFrame(stap)}}
function shuttle(g,s){g.scale(s,s);g.fillStyle='#fff';g.strokeStyle='#b9c4bc';g.lineWidth=.8;g.beginPath();g.moveTo(-4,3);g.lineTo(-9,-15);g.quadraticCurveTo(0,-18.500,9,-15);g.lineTo(4,3);g.closePath();g.fill();g.stroke();
  g.beginPath();for(const q of[-.5,0,.5]){g.moveTo(q*7,3);g.lineTo(q*15,-16.500)}g.moveTo(-6.300,-6);g.quadraticCurveTo(0,-8,6.300,-6);g.stroke();
  g.fillStyle='#12883a';g.fillRect(-4.600,2,9.200,2.600);g.fillStyle='#f4efe2';g.strokeStyle='#a89f88';g.beginPath();g.arc(0,4.600,4.600,0,Math.PI);g.closePath();g.fill();g.stroke()}
function stap(nu){
  const dt=Math.min(.04,(nu-vorige)/1000);vorige=nu;const[b,h]=maat(cv,x);x.clearRect(0,0,b,h);
  for(const p of P){p.l-=dt;if(p.wacht>0){p.wacht-=dt;p.l+=dt;continue}
    if(p.s==='raket'){p.y+=p.vy*dt;p.vy+=260*dt;x.fillStyle='#ffe9a8';x.beginPath();x.arc(p.x,p.y,2.500,0,TAU);x.fill();if(p.vy>-60){p.l=0;knal(p.x,p.y)}continue}
    const w=p.s==='vonk'?1.7:p.s==='shuttle'?.7:1.6;p.vx-=p.vx*w*dt;p.vy+=(p.g-p.vy*w*.6)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;
    x.save();x.globalAlpha=Math.max(0,Math.min(1,p.l*2));x.translate(p.x,p.y);
    if(p.s==='conf'){x.rotate(p.r);x.scale(1,Math.cos(p.r*2.3));x.fillStyle=p.k;x.fillRect(-p.d/2,-p.d/3,p.d,p.d*.66)}
    else if(p.s==='shuttle'){x.rotate(Math.atan2(p.vy,p.vx)-Math.PI/2);shuttle(x,p.d)}
    else{x.globalCompositeOperation='lighter';x.strokeStyle=p.k;x.lineWidth=p.d;x.lineCap='round';x.beginPath();x.moveTo(0,0);x.lineTo(-p.vx*.05,-p.vy*.05);x.stroke()}
    x.restore()}
  P=P.filter(p=>p.l>0&&p.y<h+60);
  if(P.length)requestAnimationFrame(stap);else{loopt=false;x.clearRect(0,0,b,h);try{cv.hidePopover()}catch{}}}
function knal(a,c){const k=KL[Math.floor(R(0,6))],k2=Math.random()<.5?'#fff3c4':KL[Math.floor(R(0,6))],n=64;for(let i=0;i<n;i++){const h=i/n*TAU,v=R(150,330);P.push({s:'vonk',x:a,y:c,vx:Math.cos(h)*v,vy:Math.sin(h)*v,g:120,r:0,vr:0,d:R(1.6,3),k:i%3?k:k2,l:R(.9,1.7)})}}
let punt=[innerWidth/2,innerHeight/2];addEventListener('pointerdown',e=>{punt=[e.clientX,e.clientY]},true);

function vink(){if(stil())return;const[a,c]=punt,b=innerWidth;try{navigator.vibrate?.(20)}catch{}
  for(let i=0;i<70;i++){const h=R(-Math.PI*.95,-Math.PI*.05),v=R(200,720);P.push({s:'conf',x:a,y:c,vx:Math.cos(h)*v,vy:Math.sin(h)*v,g:620,r:R(0,6),vr:R(-9,9),d:R(7,13),k:KL[i%KL.length],l:R(1.6,2.8)})}
  for(let i=0;i<12;i++){const links=i%2;P.push({s:'shuttle',x:i<4?a:links?-20:b+20,y:i<4?c:innerHeight*R(.55,.85),vx:i<4?R(-260,260):(links?1:-1)*R(260,620),vy:R(-900,-560),g:680,r:0,vr:0,d:R(1.1,1.8),k:'',l:3.2,wacht:i<4?0:R(0,.35)})}
  gooi()}
function raketten(n,duur){for(let i=0;i<n;i++)P.push({s:'raket',x:innerWidth*R(.12,.88),y:innerHeight+10,vy:-Math.sqrt(2*260*innerHeight*R(.5,.82)),l:9,wacht:i<2?i*.25:R(.3,duur)});gooi()}

/* ---------- tentje en feest ---------- */
const W=maak(`<div id="welkom" popover="manual" role="status"><svg viewBox="0 0 320 214" aria-hidden="true"><ellipse cx="160" cy="203" rx="150" ry="11" fill="#1c5b33"/><path d="M160 34L52 202H268Z" fill="#ffd66b"/><g id="wkind"><path d="M136 205v-26a24 24 0 0 1 48 0v26z" fill="#d8251c"/><path d="M140 178l-20-24M180 178l20-24" stroke="#d8251c" stroke-width="11" stroke-linecap="round"/><circle cx="118" cy="151" r="7" fill="#f1c79e"/><circle cx="202" cy="151" r="7" fill="#f1c79e"/><circle cx="160" cy="138" r="21" fill="#f1c79e"/><path d="M139 135a21 21 0 0 1 42 0q-21-13-42 0z" fill="#5a3418"/><circle cx="153" cy="140" r="2.500" fill="#14181a"/><circle cx="167" cy="140" r="2.500" fill="#14181a"/><path d="M152 147q8 7 16 0" fill="none" stroke="#14181a" stroke-width="2.500" stroke-linecap="round"/></g><path id="wl" fill="#12883a"/><path id="wr" fill="#1f9c4a"/><path d="M160 34L40 206M160 34L280 206M160 34l-9-14M160 34l9-14" stroke="#7a4b22" stroke-width="6" stroke-linecap="round"/></svg><h2></h2><p></p><div class="balk"></div></div>`);
document.body.append(W);let wt,wr;
const flap=o=>{const i=160-o*84,j=160+o*84,k=130-o*30;W.querySelector('#wl').setAttribute('d',`M160 34L52 202H${i}Q${160-o*52} ${k} 160 34Z`);W.querySelector('#wr').setAttribute('d',`M160 34L268 202H${j}Q${160+o*52} ${k} 160 34Z`);W.querySelector('#wkind').setAttribute('transform',`translate(0 ${(1-o)*75})`)};
function dicht(){clearTimeout(wt);cancelAnimationFrame(wr);try{W.hidePopover()}catch{}const f=W.na;W.na=null;if(f)f()}
W.addEventListener('click',dicht);
const lijst=a=>a.length<2?a[0]||'':a.slice(0,-1).join(', ')+' en '+a.at(-1);
function balk(n,d,nieuw){return Array.from({length:Math.min(60,d)},(_,i)=>`<i class="${i<n?'vol':''}${i<n&&i>=n-nieuw?' nieuw':''}"></i>`).join('')}
function toon(kop,tekst,b,feest,ms){W.className=feest?'feest':'';W.querySelector('h2').textContent=kop;W.querySelector('p').textContent=tekst;W.querySelector('.balk').innerHTML=b;try{W.hidePopover()}catch{}try{W.showPopover()}catch{return}clearTimeout(wt);wt=setTimeout(dicht,ms)}
function tent(namen,n,d,na){
  W.na=na||null;toon(lijst(namen),namen.length>1?'gaan mee op kamp!':'gaat mee op kamp!',balk(n,d,namen.length),false,5200);
  if(stil()){flap(1);return}flap(0);const s=performance.now();
  const f=t=>{const u=Math.max(0,Math.min(1,(t-s-350)/900)),o=u===1?1:1-Math.pow(2,-9*u)*Math.cos(u*9);flap(Math.max(0,Math.min(1.08,o)));if(u<1)wr=requestAnimationFrame(f);else if(W.matches(':popover-open')){punt=[innerWidth/2,innerHeight*.42];vink()}};wr=requestAnimationFrame(f)}
function vuurwerk(n,d,proef){W.na=null;toon(n+' kids!',proef?'Zo vieren we het straks':'Doel gehaald!',balk(Math.max(n,0),d,0),true,8000);if(!stil())raketten(16,5.5)}

/* ---------- kampvuur ---------- */
const vuur=(()=>{
  let c,g,B=0,H=0,n=-1,tot=1,mens=0,doek=null,D=[],val=[],aan=false,zicht=true,t0=0,S=.1,schud=0;
  const vlek=k=>{const o=document.createElement('canvas');o.width=o.height=64;const q=o.getContext('2d'),r=q.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,k+'ff');r.addColorStop(.4,k+'88');r.addColorStop(1,k+'00');q.fillStyle=r;q.fillRect(0,0,64,64);return o};
  const V=[vlek('#ffb02e'),vlek('#ff7a14'),vlek('#d82c12')];
  const grond=()=>H-34;
  function plek(i,a){let b=1;while(b*(b+1)/2<a)b++;const r=Math.min(9.500,B*.2/b);let rij=0,over=i,m=b;while(over>=m){over-=m;m--;rij++}return[B/2+(over-(m-1)/2)*2*r,grond()-r-rij*r*1.74,r]}
  function blok(q,a,b,r){q.fillStyle='#5b3417';q.beginPath();q.arc(a,b,r,0,TAU);q.fill();q.fillStyle='#c98d4e';q.beginPath();q.arc(a,b,r*.78,0,TAU);q.fill();q.strokeStyle='#8f5b29';q.lineWidth=1;q.beginPath();q.arc(a,b,r*.45,0,TAU);q.stroke()}
  function teken0(){doek=document.createElement('canvas');doek.width=c.width;doek.height=c.height;const q=doek.getContext('2d');q.setTransform(c.width/B,0,0,c.width/B,0,0);
    const a=q.createLinearGradient(0,0,0,H);a.addColorStop(0,'#071226');a.addColorStop(1,'#14395a');q.fillStyle=a;q.fillRect(0,0,B,H);
    let z=7;const w=()=>(z=z*16807%2147483647)/2147483647;q.fillStyle='#fff';for(let i=0;i<46;i++){q.globalAlpha=.25+w()*.7;q.beginPath();q.arc(w()*B,w()*H*.55,.5+w()*1.1,0,TAU);q.fill()}q.globalAlpha=1;
    for(let l=0;l<2;l++){q.fillStyle=l?'#0b2a1c':'#0e3040';for(let i=-1;i<B/26+1;i++){const e=i*26+w()*16,h=(l?46:66)+w()*34;q.beginPath();q.moveTo(e-19,H-26);q.lineTo(e,H-26-h);q.lineTo(e+19,H-26);q.fill()}}
    q.fillStyle='#123f26';q.beginPath();q.ellipse(B/2,H+14,B*.78,56,0,0,TAU);q.fill();
    /* tentjes */for(const[e,s,k]of[[B*.1,1,'#d8251c'],[B*.91,.9,'#f0ad12']]){q.fillStyle=k;q.beginPath();q.moveTo(e-24*s,grond()-3);q.lineTo(e,grond()-38*s);q.lineTo(e+24*s,grond()-3);q.fill();q.fillStyle='#0a1a12';q.beginPath();q.moveTo(e-7*s,grond()-3);q.lineTo(e,grond()-24*s);q.lineTo(e+7*s,grond()-3);q.fill()}
    /* kampleiding om het vuur */for(let i=0;i<mens;i++){const li=i%2,k=Math.floor(i/2),e=B/2+(li?1:-1)*(B*.2+22+k*Math.min(21,B*.052)),b=grond()+9+k%2*7;q.fillStyle='#07130d';q.beginPath();q.arc(e,b-24,6.500,0,TAU);q.fill();q.beginPath();q.moveTo(e-9,b);q.quadraticCurveTo(e-9,b-18,e,b-18);q.quadraticCurveTo(e+9,b-18,e+9,b);q.fill();q.strokeStyle='#ff9d3c';q.globalAlpha=.75;q.lineWidth=1.6;q.beginPath();q.arc(e,b-24,6.500,li?Math.PI*.7:-Math.PI*.35,li?Math.PI*1.35:Math.PI*.3);q.stroke();q.globalAlpha=1}
    for(let i=0;i<n-val.length;i++)blok(q,...plek(i,n))}
  function vonken(k){for(let i=0;i<k;i++)D.push({v:1,x:B/2+R(-14,14),y:grond()-24,vx:R(-60,60),vy:R(-190,-70),l:R(.6,1.5),m:1.5,r:R(1,2.2)})}
  function beeld(nu){
    if(!aan)return;const dt=Math.min(.05,(nu-t0)/1000)||.016;t0=nu;if(!c.clientWidth){aan=false;return}const m=maat(c,g);if(m[0]!==B||m[1]!==H||!doek){[B,H]=m;teken0()}
    const p=tot?n/tot:0,doelS=n>0?.24+.76*Math.sqrt(p):0;S+=(doelS-S)*Math.min(1,dt*2);schud=Math.max(0,schud-dt);
    g.drawImage(doek,0,0,B,H);const top=n>0?plek(n-1,n)[1]:grond(),bx=B/2,by=grond()-(grond()-top)*.7,hoog=(H-60)*S,br=14+B*.1*S;
    g.globalCompositeOperation='lighter';
    if(n>0){const f=1+Math.sin(nu/90)*.05+Math.sin(nu/37)*.04,gr=(70+150*S)*f;g.globalAlpha=.34;g.drawImage(V[1],bx-gr,by-gr*.9,gr*2,gr*2);g.globalAlpha=1;
      const k=(34+60*S)*dt*(1+schud*2);for(let i=0;i<k||Math.random()<k-i;i++){const u=R(-1,1);D.push({x:bx+u*br,y:by+R(-3,6),vx:-u*br*.75,vy:-hoog*R(.75,1.15)*(1-Math.abs(u)*.45),l:0,m:0,r:(11+23*S)*R(.7,1.15),d:R(.65,1.05)});if(i>12)break}
      if(Math.random()<dt*(1+5*S))vonken(1)}
    else if(Math.random()<dt*3)D.push({rook:1,x:bx+R(-5,5),y:grond()-4,vx:R(-6,10),vy:R(-26,-16),l:0,d:R(2,3),r:9});
    for(const d of D){if(d.v){d.l-=dt;d.x+=(d.vx+Math.sin(nu/140+d.r*9)*22)*dt;d.y+=d.vy*dt;d.vy*=1-.5*dt;g.globalAlpha=Math.max(0,Math.min(1,d.l*1.6));g.fillStyle='#ffc04d';g.beginPath();g.arc(d.x,d.y,d.r,0,TAU);g.fill()}
      else{d.l+=dt/d.d;d.x+=(d.vx+Math.sin(nu/160+d.y/18)*9*(d.rook?0:1))*dt;d.y+=d.vy*dt;const u=d.l;if(u>=1)continue;const r=d.rook?d.r*(1+u*2):d.r*(1-u*.8);g.globalAlpha=d.rook?.1*(1-u):(1-u)*(.42-.17*S);g.drawImage(V[u<.3?0:u<.62?1:2],d.x-r,d.y-r,r*2,r*2)}}
    D=D.filter(d=>d.v?d.l>0:d.l<1);g.globalAlpha=1;g.globalCompositeOperation='source-over';
    for(const v of val){v.w-=dt;if(v.w>0)continue;const[a,b,r]=plek(v.i,n);v.vy+=900*dt;v.y+=v.vy*dt;if(v.y>=b){v.k=1;vonken(26);schud=.8}else blok(g,a,v.y,r)}
    if(val.some(v=>v.k)){val=val.filter(v=>!v.k);teken0()}
    if(stil()){if(val.length){val=[];teken0()}if(D.length>30||n<1){aan=false;return}}
    requestAnimationFrame(beeld)}
  function start(){if(!aan&&zicht&&!document.hidden&&c&&c.clientWidth){aan=true;t0=performance.now();requestAnimationFrame(beeld)}}
  return{koppel(el){c=el;g=c.getContext('2d');new IntersectionObserver(e=>{zicht=e[0].isIntersecting;if(zicht)start();else aan=false}).observe(c);document.addEventListener('visibilitychange',()=>{if(document.hidden)aan=false;else start()});c.parentElement.addEventListener('click',()=>{schud=1.2;if(n>0)vonken(24);start()})},
    zet(k,t,m){if(k===n&&t===tot&&m===mens)return;const eerst=n<0;if(!eerst&&k>n)for(let i=n;i<k;i++)val.push({i,y:-20-R(0,20),vy:0,w:(i-n)*.18+.25});else val=[];n=k;tot=t;mens=m;if(eerst)S=.05;doek=null;start()}}})();

/* ---------- busje op de route ---------- */
const bus=(()=>{
  const el=maak(`<button class="bus" data-a="bus" aria-label="Busje op weg naar kamp"><svg viewBox="0 0 38 28" aria-hidden="true"><path d="M7 5h12M9 2.500h9" stroke="#c98d4e" stroke-width="3" stroke-linecap="round"/><path d="M2 10q0-4 4-4h19q4 0 6 4l4 6q1.500 1 1.500 3v3.500H2z" fill="#f7bd2d"/><path d="M2 15h33.500" stroke="#fff" stroke-width="2.200"/><path d="M5 9h6v5H5zM13 9h6v5h-6zM21 9h4.500q2 0 3 2l1.700 3H21z" fill="#dff1ff"/><circle cx="35" cy="19" r="1.500" fill="#fff"/><g class="wiel"><circle cx="9.500" cy="23" r="4.500" fill="#14181a"/><path d="M9.500 20.500v5M7 23h5" stroke="#cfd6d1" stroke-width="1.300"/></g><g class="wiel"><circle cx="28.500" cy="23" r="4.500" fill="#14181a"/><path d="M28.500 20.500v5M26 23h5" stroke="#cfd6d1" stroke-width="1.300"/></g></svg></button>`);
  let nu=null,raf,onderweg=false;
  return function(houder,pad,W,punten,doelX,top){
    houder.append(el);if(onderweg&&houder.dataset.rij!=='1'&&houder.clientWidth)return;const L=pad.getTotalLength(),st=[];for(let i=0;i<=160;i++){const p=pad.getPointAtLength(L*i/160);st.push([p.x,p.y])}
    const px=houder.clientWidth/W||.5;
    const zet=X=>{nu=X;let y=st[0][1];for(let i=1;i<st.length;i++)if(st[i][0]>=X){const[a,b]=st[i-1],[c,d]=st[i];y=b+(d-b)*((X-a)/((c-a)||1));break}
      for(const[a,b]of punten){const d=Math.abs(a-X)*px;if(d<21)y=Math.min(y,b-Math.sqrt(441-d*d))}el.style.left=X/W*100+'%';el.style.top=top+y+'px'};
    const rij=houder.dataset.rij==='1'||nu===null;houder.dataset.rij='';cancelAnimationFrame(raf);
    if(!rij||stil()||!houder.clientWidth){onderweg=false;el.classList.remove('rijdt');zet(doelX);if(!houder.clientWidth)nu=null;return}
    const van=0,s=performance.now(),d=1600+doelX/W*2600;el.classList.add('rijdt');onderweg=true;
    const f=t=>{const u=Math.min(1,(t-s)/d),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;zet(van+(doelX-van)*e);if(u<1)raf=requestAnimationFrame(f);else{onderweg=false;el.classList.remove('rijdt')}};raf=requestAnimationFrame(f)}})();

/* ---------- dag en nacht: zonsopkomst en -ondergang in Nederland ---------- */
let zelf=null;
function zon(d=new Date()){const dag=(d-new Date(d.getFullYear(),0,0))/864e5,b=TAU*(dag-81)/365,eot=9.87*Math.sin(2*b)-7.53*Math.cos(b)-1.5*Math.sin(b),dec=.4093*Math.sin(b),la=52*Math.PI/180,u=Math.acos(Math.max(-1,Math.min(1,(Math.sin(-.0145)-Math.sin(la)*Math.sin(dec))/(Math.cos(la)*Math.cos(dec)))))*12/Math.PI,mid=12-4.3/15-eot/60-d.getTimezoneOffset()/60;return[mid-u,mid+u]}
function moment(d=new Date()){const[o,n]=zon(d),h=d.getHours()+d.getMinutes()/60;return h<o-.5||h>n+.6?'nacht':h<o+.4||h>n-.5?'schemer':'dag'}
function lucht(){const k=document.querySelector('header'),m=zelf||moment();k.classList.toggle('nacht',m==='nacht');k.classList.toggle('schemer',m==='schemer')}
function wissel(){const k=document.querySelector('header');zelf=k.classList.contains('nacht')?'dag':'nacht';lucht()}
(()=>{const k=document.querySelector('header'),l=maak('<div class="lucht" aria-hidden="true"><div class="avond"></div><div class="golf"></div></div>');
  for(let i=0;i<44;i++){const s=R(1,2.8);l.append(maak(`<i class="ster" style="left:${R(0,100)}%;top:${R(0,88)}%;width:${s}px;height:${s}px;--t:${R(2,5.5)}s;--w:-${R(0,5)}s"></i>`))}
  for(let i=0;i<11;i++)l.append(maak(`<i class="vlieg" style="left:${R(3,95)}%;top:${R(35,96)}%;--t:${R(6,12)}s;--w:-${R(0,12)}s"></i>`));
  k.prepend(l);k.querySelector('.wrap').append(maak('<button class="zonmaan" data-a="lucht" aria-label="Wissel tussen dag en nacht"><svg viewBox="0 0 40 40"><g class="zon"><g class="stralen" stroke="#f7bd2d" stroke-width="3" stroke-linecap="round"><path d="M20 2v4M20 34v4M2 20h4M34 20h4M7.300 7.300l2.800 2.800M29.900 29.900l2.800 2.800M7.300 32.700l2.800-2.800M29.900 10.100l2.800-2.800"/></g><circle cx="20" cy="20" r="9.500" fill="#f7bd2d"/></g><path class="maan" d="M27 5a16 16 0 1 0 9 22A14 14 0 0 1 27 5z" fill="#fff3c4"/></svg></button>'));lucht();setInterval(lucht,60000)})();
return{vink,tent,vuurwerk,vuur,bus,balk,lucht,wissel,moment,_deeltjes:()=>P.length}})();
