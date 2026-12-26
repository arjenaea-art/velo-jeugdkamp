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
.vuur{position:relative;background:#0a1626;color:#fff;border-radius:18px;overflow:hidden;margin-top:20px}
.vuur canvas{display:block;width:100%;height:270px;cursor:pointer}
.vuur .onderschrift{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 12px;align-items:baseline;padding:13px 18px 15px;background:#0c2117}.vuur b{font:800 20px/1.1 var(--kop);letter-spacing:-.02em;color:var(--geel)}.vuur small{grid-column:1/-1;font-size:14px;color:#c9ddcf}
.infoknop{position:absolute;left:10px;top:10px;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:rgba(6,16,28,.55);border:1.5px solid rgba(255,255,255,.55);font:800 20px/1 var(--kop);color:#fff}.infoknop:focus-visible{outline-color:var(--geel)}
.trap{list-style:none;margin:0;padding:0}.trap li{display:grid;grid-template-columns:30px minmax(0,1fr) auto;gap:10px;align-items:center;padding:9px 12px;border-radius:10px;color:var(--gedempt)}.trap li.nu{background:var(--geel);color:var(--inkt);font-weight:700}.trap li.gehad{color:var(--groen-diep)}.trap svg{width:26px;height:26px;justify-self:center}
/* dag en nacht in de kop */
header{position:relative;overflow:hidden;isolation:isolate;background:var(--band)!important;transition:background-color 1.2s}
.lucht{position:absolute;inset:0;z-index:-1;overflow:hidden;pointer-events:none}
.lucht .golf,.lucht .avond{position:absolute;inset:0;transition:opacity 1.2s}
.lucht .golf{background:url(golf.svg) no-repeat right -400px top/auto 100%}.mini .lucht .golf{background-position:right -170px top}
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

function vink(){if(stil())return;const[a,c]=punt,b=innerWidth;try{window.GEVOEL?.tril('sterk')}catch{}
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
  let c,g,B=0,H=0,n=-1,tot=1,mens=0,doek=null,hout=null,D=[],val=[],aan=false,zicht=true,t0=0,tijd=0,S=.05,schud=0,gl,vc,U;
  const vlek=(k,s=128)=>{const o=document.createElement('canvas');o.width=o.height=s;const q=o.getContext('2d'),r=q.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);for(let i=0;i<=10;i++)r.addColorStop(i/10,`rgba(${k},${Math.pow(1-i/10,2.2)})`);q.fillStyle=r;q.fillRect(0,0,s,s);return o};
  const GLOED=vlek('255,132,38'),WARM=vlek('255,190,96'),ROOK=vlek('150,160,175');
  const grond=()=>H-46;
  /* vlammen: een kleine shader met opstijgende ruis; zonder WebGL blijven gloed, vonken en hout over */
  function maakGl(){vc=document.createElement('canvas');vc.width=260;vc.height=320;gl=vc.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:false});if(!gl)return;
    const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
    try{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 v;uniform float t,s,z;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float r(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float f(vec2 p){float a=.5,o=0.;for(int i=0;i<5;i++){o+=a*r(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return o;}
void main(){
  float x=(v.x-.5)*2.,y=v.y,k=t*1.15+z*17.;
  float w1=f(vec2(x*1.5+z*9.,y*1.7-k))-.5,w2=f(vec2(x*3.6-z*4.,y*3.1-k*1.9))-.5;
  float X=x+w1*(.10+1.15*y)+w2*(.05+.42*y);
  float tong=.62+.30*sin(X*7.+z*6.+w1*3.)*smoothstep(.02,.5,y)+.55*(r(vec2(X*3.2+z*5.,k*.55))-.35);
  float top=mix(.55,1.,tong)*(1.-.55*X*X);
  float breed=.70*pow(max(0.,1.-y/max(top,.05)),.62)*(.30+.70*smoothstep(0.,.20,y+w2*.10));
  float d=1.-abs(X)/max(breed,.001);
  float er=f(vec2(X*4.2+z*3.,y*2.5-k*2.3));
  d-=(er-.30)*(.35+1.35*y);
  float a=smoothstep(.0,.34,d)*smoothstep(1.,.80,y)*smoothstep(0.,.09,y-.02*sin(X*9.));
  float T=clamp(d*1.05+(.34-y*.72)+(er-.5)*.35,0.,1.3);
  vec3 K=mix(vec3(.42,.035,.0),vec3(.93,.20,.015),smoothstep(.02,.36,T));
  K=mix(K,vec3(1.,.50,.07),smoothstep(.30,.62,T));K=mix(K,vec3(1.,.79,.30),smoothstep(.58,.92,T));K=mix(K,vec3(1.,.95,.74),smoothstep(.92,1.28,T));
  K=mix(K,vec3(.20,.32,.85),.35*smoothstep(.07,.0,y)*(1.-abs(x)));
  float al=a*mix(.50,.96,smoothstep(.12,.7,T));
  gl_FragColor=vec4(K*a*mix(.72,1.,T),al);}`));
    gl.linkProgram(p);gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);U={t:gl.getUniformLocation(p,'t'),s:gl.getUniformLocation(p,'s'),z:gl.getUniformLocation(p,'z')};gl.viewport(0,0,vc.width,vc.height)}
    catch(e){console.log('vuur zonder shader',e.message);gl=null}
    vc.addEventListener('webglcontextlost',()=>{gl=null})}
  function vlam(x0,y0,b,h,z,alfa,snel=1){if(!gl)return;gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(U.t,tijd*snel);gl.uniform1f(U.z,z);gl.drawArrays(gl.TRIANGLES,0,3);g.globalAlpha=alfa;g.drawImage(vc,x0-b/2,y0-h,b,h);g.globalAlpha=1}
  /* houtstapel: hooguit vier rijen, elk blok is een klare taak */
  function stapel(a){let b=1;const som=b=>{let s=0;for(let i=0;i<Math.min(4,b);i++)s+=b-i;return s};while(som(b)<a)b++;return[b,Math.min(9.500,Math.min(B*.4,210)/2/b)]}
  function plek(i,a){const[b,r]=stapel(a);let m=b,rij=0,o=i;while(o>=m){o-=m;m--;rij++}return[B/2+(o-(m-1)/2)*2*r+(rnd(i)-.5)*r*.3,grond()-r*.95-rij*r*1.72,r*(.93+rnd(i+50)*.14)]}
  const rnd=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
  function blok(q,a,b,r,i){const N=14,rand=(k,m)=>{q.beginPath();for(let j=0;j<=N;j++){const h=j/N*TAU,s=r*m*(1+(rnd(i*31+j%N)-.5)*k);q[j?'lineTo':'moveTo'](a+Math.cos(h)*s,b+Math.sin(h)*s)}q.closePath()};
    rand(.17,1.05);let v=q.createLinearGradient(a,b-r,a,b+r);v.addColorStop(0,'#8a4a1f');v.addColorStop(.35,'#4a2a16');v.addColorStop(1,'#1d110a');q.fillStyle=v;q.fill();
    rand(.08,.83);v=q.createRadialGradient(a-r*.1,b-r*.35,r*.05,a,b,r*.95);v.addColorStop(0,'#f3bf78');v.addColorStop(.55,'#c07c3c');v.addColorStop(1,'#6d3d1b');q.fillStyle=v;q.fill();
    q.save();q.clip();q.strokeStyle='rgba(84,44,17,.6)';q.lineWidth=Math.max(.5,r*.07);for(const k of[.22,.42,.63]){q.beginPath();q.ellipse(a+r*.06,b-r*.03,r*k,r*k*.93,rnd(i)*3,0,TAU);q.stroke()}
    q.strokeStyle='rgba(50,24,9,.75)';q.beginPath();for(let k=0;k<3;k++){const h=rnd(i*7+k)*TAU;q.moveTo(a+Math.cos(h)*r*.12,b+Math.sin(h)*r*.12);q.lineTo(a+Math.cos(h+.12)*r*.75,b+Math.sin(h+.12)*r*.75)}q.stroke();q.restore()}
  function den(q,x,y,h,kl){q.fillStyle=kl;const L=7;q.beginPath();q.moveTo(x,y-h);for(let i=1;i<=L;i++){const yy=y-h+h*i/L*.96,w=h*.24*Math.pow(i/L,.9);q.lineTo(x+w*(.92+rnd(x+i)*.2),yy);q.lineTo(x+w*.52,yy-h*.03)}for(let i=L;i>=1;i--){const yy=y-h+h*i/L*.96,w=h*.24*Math.pow(i/L,.9);q.lineTo(x-w*.52,yy-h*.03);q.lineTo(x-w*(.92+rnd(x-i)*.2),yy)}q.closePath();q.fill();q.fillRect(x-h*.018,y-h*.06,h*.036,h*.08)}
  function tent(q,x,y,s,k1,k2){let v=q.createRadialGradient(x,y-12*s,2,x,y-12*s,46*s);v.addColorStop(0,'rgba(255,190,90,.34)');v.addColorStop(1,'rgba(255,190,90,0)');q.fillStyle=v;q.fillRect(x-50*s,y-60*s,100*s,80*s);
    v=q.createLinearGradient(x-28*s,0,x+28*s,0);v.addColorStop(0,k1);v.addColorStop(1,k2);q.fillStyle=v;q.beginPath();q.moveTo(x-28*s,y);q.quadraticCurveTo(x-9*s,y-16*s,x,y-39*s);q.quadraticCurveTo(x+9*s,y-16*s,x+28*s,y);q.closePath();q.fill();
    v=q.createLinearGradient(0,y-30*s,0,y);v.addColorStop(0,'#ffdf8f');v.addColorStop(1,'#d9821f');q.fillStyle=v;q.beginPath();q.moveTo(x-8*s,y);q.quadraticCurveTo(x-3*s,y-12*s,x,y-29*s);q.quadraticCurveTo(x+3*s,y-12*s,x+8*s,y);q.closePath();q.fill()}
  /* iemand op een boomstam, met of zonder marshmallow */
  function zitter(q,x,y,s,naar,i){q.save();q.translate(x,y);q.scale(naar*s,s);
    const lijf=()=>{q.beginPath();q.moveTo(-6,0);q.bezierCurveTo(-11,-8,-8.500,-18,-3,-20);q.bezierCurveTo(1,-21,3.500,-18,3.500,-13);q.lineTo(4,-8);q.lineTo(12,-9);q.quadraticCurveTo(15,-9,14.500,-5);q.lineTo(14,7);q.lineTo(10,7);q.lineTo(10,-3);q.lineTo(3,0);q.closePath()};
    q.strokeStyle='#2a1a10';q.lineWidth=6;q.lineCap='round';q.beginPath();q.moveTo(-9,3);q.lineTo(5,3);q.stroke();
    const kl=['#1a2b3a','#2b1c22','#17301f','#2a2413','#221b30'][i%5];q.fillStyle=kl;lijf();q.fill();q.beginPath();q.arc(1,-25.500,5.400,0,TAU);q.fill();
    q.save();lijf();q.clip();let v=q.createLinearGradient(-6,0,14,0);v.addColorStop(.35,'rgba(255,140,50,0)');v.addColorStop(1,'rgba(255,150,60,.75)');q.fillStyle=v;q.fillRect(-12,-24,30,34);q.restore();
    q.save();q.beginPath();q.arc(1,-25.500,5.400,0,TAU);q.clip();v=q.createLinearGradient(-3,0,7,0);v.addColorStop(.25,'rgba(255,170,90,0)');v.addColorStop(1,'rgba(255,186,110,.95)');q.fillStyle=v;q.fillRect(-6,-32,14,14);q.restore();
    if(i%3!==1){q.strokeStyle=kl;q.lineWidth=3;q.beginPath();q.moveTo(0,-15);q.lineTo(9,-13.500);q.stroke();q.strokeStyle='#8a5a30';q.lineWidth=1;q.beginPath();q.moveTo(8,-13);q.lineTo(25,-19);q.stroke();q.fillStyle='#ffe9cf';q.fillRect(23.500,-21.500,4,3.600)}
    q.restore()}
  function teken0(){const d=c.width/B,mk=()=>{const o=document.createElement('canvas');o.width=c.width;o.height=c.height;const q=o.getContext('2d');q.setTransform(d,0,0,d,0,0);return[o,q]};let q;[doek,q]=mk();const G=grond();
    let a=q.createLinearGradient(0,0,0,G);a.addColorStop(0,'#040a1c');a.addColorStop(.5,'#0b2142');a.addColorStop(.85,'#1c4160');a.addColorStop(1,'#2d5a6b');q.fillStyle=a;q.fillRect(0,0,B,H);
    /* melkweg en sterren */q.save();q.translate(B*.62,H*.16);q.rotate(-.42);for(let i=0;i<34;i++){const e=(rnd(i+300)-.5)*B*1.3,f=(rnd(i+340)-.5)*34,s=30+rnd(i+380)*46;q.globalAlpha=.07;q.drawImage(ROOK,e-s,f-s*.5,s*2,s)}q.restore();
    for(let i=0;i<130;i++){const s=rnd(i+400);q.globalAlpha=.2+s*s*.8;q.fillStyle=i%7?'#fff':'#ffd9b0';q.beginPath();q.arc(rnd(i+1)*B,Math.pow(rnd(i+160),1.3)*G*.8,.35+s*s*s*1.25,0,TAU);q.fill()}q.globalAlpha=1;
    /* maan */const mx=B*.86,my=34;q.globalAlpha=.5;q.drawImage(ROOK,mx-46,my-46,92,92);q.globalAlpha=1;q.fillStyle='#fdf2cf';q.beginPath();q.arc(mx,my,11,.35,4.36);q.quadraticCurveTo(mx-6,my+5,mx+10.3,my+3.8);q.fill();
    /* heuvels, bos en nevel */q.fillStyle='#173650';q.beginPath();q.moveTo(0,G);for(let i=0;i<=20;i++)q.lineTo(B*i/20,G-52-Math.sin(i*.9)*13-rnd(i+20)*7);q.lineTo(B,G);q.fill();
    [['#12344a',50,24,17],['#0c2836',68,34,24],['#071a20',92,40,31]].forEach(([k,h,v,st],l)=>{for(let x=-10;x<B+20;x+=st*(.7+rnd(x+l)*.5)){const mid=Math.abs(x-B/2)/(B/2),e=h*(.55+.6*mid)+rnd(x*3+l)*v;den(q,x,G+4,e,k)}q.globalAlpha=.16;for(let i=0;i<9;i++)q.drawImage(ROOK,B*(i/8)-80,G-34-l*4,160,50);q.globalAlpha=1});
    /* gras */a=q.createLinearGradient(0,G-6,0,H);a.addColorStop(0,'#163a26');a.addColorStop(1,'#071910');q.fillStyle=a;q.beginPath();q.moveTo(0,G+3);q.quadraticCurveTo(B/2,G-9,B,G+3);q.lineTo(B,H);q.lineTo(0,H);q.fill();
    q.lineWidth=1;for(let i=0;i<B*.9;i++){const x=rnd(i+600)*B,y=G+3+rnd(i+900)*(H-G),l=2+rnd(i+30)*4;q.strokeStyle=i%3?'rgba(48,98,58,.55)':'rgba(12,38,22,.8)';q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+1,y-l*.6,x+(rnd(i)-.5)*4,y-l);q.stroke()}
    tent(q,B*.1,G+3,1.05,'#7d1712','#e2442f');tent(q,B*.91,G+2,.92,'#f2b233','#8a5a10');
    [hout,q]=mk();const m=n-val.length,[,r0]=stapel(Math.max(1,n)),br=Math.max(26,stapel(Math.max(1,n))[0]*r0+12);
    /* keien, dan hout: buitenste blokken eerst, dan de kampleiding */
    for(let i=0;i<13;i++){const h=Math.PI+i/12*Math.PI,x=B/2+Math.cos(h)*br*1.12,y=G+1+Math.sin(h)*4;kei(q,x,y,5+rnd(i+70)*2.500,i)}
    q.fillStyle='rgba(12,8,5,.85)';q.beginPath();q.ellipse(B/2,G+1,br,6,0,0,TAU);q.fill();
    for(let i=0;i<m;i++)blok(q,...plek(i,n),i);
    if(m>1){q.globalCompositeOperation='source-atop';const w=q.createLinearGradient(0,plek(m-1,n)[1]-10,0,G);w.addColorStop(0,'rgba(255,120,24,.55)');w.addColorStop(.5,'rgba(120,40,8,.18)');w.addColorStop(1,'rgba(10,4,2,.45)');q.fillStyle=w;q.fillRect(0,plek(m-1,n)[1]-12,B,G-plek(m-1,n)[1]+14);q.globalCompositeOperation='source-over'}
    for(let i=0;i<14;i++){const h=i/13*Math.PI,x=B/2+Math.cos(h)*br*1.16,y=G+4+Math.sin(h)*7;kei(q,x,y,5.500+rnd(i+90)*3,i+20)}
    for(let i=0;i<mens;i++){const li=i%2?-1:1,k=Math.floor(i/2),rest=B/2-br*1.16-16,st=Math.min(31,rest/Math.ceil(mens/2));zitter(q,B/2-li*(br*1.16+22+k*st),G+8+(k%2)*9,.92+(k%2)*.12,li,i)}}
  function kei(q,x,y,r,i){const v=q.createLinearGradient(x,y-r,x,y+r*.6);v.addColorStop(0,'#a9764f');v.addColorStop(.4,'#5b5653');v.addColorStop(1,'#1f2224');q.fillStyle=v;q.beginPath();q.ellipse(x,y,r,r*.68,(rnd(i)-.5)*.6,0,TAU);q.fill()}
  function vonken(k,kr=1){const G=grond();for(let i=0;i<k;i++)D.push({v:1,x:B/2+R(-22,22),y:G-R(12,40),vx:R(-34,34)*kr,vy:R(-150,-55)*kr,l:R(.9,2.4),d:2.4,r:R(.6,1.5),f:R(0,9)})}
  function beeld(nu){
    if(!aan)return;if(nu-t0<28&&nu>=t0){requestAnimationFrame(beeld);return}const dt=Math.min(.05,(nu-t0)/1000)||.016;t0=nu;tijd+=dt;if(!c.clientWidth){aan=false;return}const m=maat(c,g);if(m[0]!==B||m[1]!==H||!doek){[B,H]=m;teken0()}
    const G=grond(),p=tot?n/tot:0,doelS=n>0?.16+.84*Math.pow(p,.65):0;S+=(doelS-S)*Math.min(1,dt*1.6);schud=Math.max(0,schud-dt);
    const wak=.86+.09*Math.sin(tijd*11.3)+.06*Math.sin(tijd*23.7+1)+.05*Math.sin(tijd*5.1),[bb,r0]=stapel(Math.max(1,n)),hs=Math.min(4,bb)*r0*1.72,sb=bb*2*r0,bx=B/2,po=schud>0?1+.18*Math.sin(Math.min(1,schud)*Math.PI):1;
    g.globalCompositeOperation='source-over';g.globalAlpha=1;g.drawImage(doek,0,0,B,H);
    if(n>0){const hoog=(G-10)*(.17+.83*S)*S**.35*po,br=Math.max(sb*1.25,46+hoog*.62),bas=G-hs*.2+4;
      g.globalCompositeOperation='lighter';
      const w1=(120+250*S)*wak;g.globalAlpha=.30*S+.14;g.drawImage(GLOED,bx-w1,bas-w1*.75,w1*2,w1*1.5);
      const w2=(130+200*S)*wak;g.globalAlpha=(.30+.30*S)*wak;g.drawImage(GLOED,bx-w2,G+6-w2*.17,w2*2,w2*.34);
      /* rook */if(Math.random()<dt*2.2*S+dt*.5)D.push({rook:1,x:bx+R(-8,8),y:G-hoog*.72,vx:R(-3,9),vy:R(-26,-14),l:0,d:R(2.6,4.2),r:R(12,22)*(.6+S*.7)});
      g.globalCompositeOperation='source-over';
      for(const d of D)if(d.rook){d.l+=dt/d.d;d.x+=(d.vx+Math.sin(tijd+d.r)*5)*dt;d.y+=d.vy*dt;if(d.l<1){const r=d.r*(1+d.l*2.2);g.globalAlpha=.10*Math.sin(d.l*Math.PI);g.drawImage(ROOK,d.x-r,d.y-r,r*2,r*2)}}
      /* achterste vlammen, hout, voorste tongen */
      vlam(bx-br*.17,bas,br*.86,hoog*.80,.31,.82,.9);vlam(bx+br*.18,bas,br*.80,hoog*.72,.77,.82,1.08);vlam(bx,bas+2,br*1.05,hoog*1.06,.05,1);
      g.drawImage(hout,0,0,B,H);
      vlam(bx-sb*.22,G-hs*.05,sb*.52+16,hs*.9+hoog*.26,.53,.80,1.2);vlam(bx+sb*.20,G-hs*.02,sb*.48+16,hs*.75+hoog*.22,.19,.80,1.12);
      g.globalCompositeOperation='lighter';const w3=(sb*.55+20)*wak;g.globalAlpha=.42;g.drawImage(WARM,bx-w3,G-hs*.7-w3*.45,w3*2,w3*.9);
      if(Math.random()<dt*(2.5+9*S))vonken(1)}
    else{g.drawImage(hout,0,0,B,H);if(Math.random()<dt*.9)D.push({rook:1,x:bx+R(-4,4),y:G-4,vx:R(-2,7),vy:R(-20,-12),l:0,d:R(2.6,4),r:10});for(const d of D)if(d.rook){d.l+=dt/d.d;d.x+=d.vx*dt;d.y+=d.vy*dt;if(d.l<1){const r=d.r*(1+d.l*2);g.globalAlpha=.16*Math.sin(d.l*Math.PI);g.drawImage(ROOK,d.x-r,d.y-r,r*2,r*2)}}}
    g.globalCompositeOperation='lighter';
    for(const d of D)if(d.v){d.l-=dt;const ox=d.x,oy=d.y;d.vx+=Math.sin(tijd*3+d.f)*60*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=(-46-d.vy)*.6*dt;const u=Math.max(0,d.l/d.d);g.globalAlpha=Math.min(1,u*2);g.strokeStyle=u>.45?'#ffd98a':'#ff7a26';g.lineWidth=d.r;g.lineCap='round';g.beginPath();g.moveTo(ox-(d.x-ox)*.8,oy-(d.y-oy)*.8);g.lineTo(d.x,d.y);g.stroke()}
    D=D.filter(d=>d.v?d.l>0:d.l<1);g.globalAlpha=1;g.globalCompositeOperation='source-over';
    for(const v of val){v.w-=dt;if(v.w>0)continue;const[a,b,r]=plek(v.i,n);v.vy+=900*dt;v.y+=v.vy*dt;if(v.y>=b){v.k=1;vonken(30,1.5);schud=1}else blok(g,a,v.y,r,v.i)}
    if(val.some(v=>v.k)){val=val.filter(v=>!v.k);teken0()}
    if(stil()){if(val.length){val=[];teken0()}if(tijd>2.500){aan=false;return}}
    requestAnimationFrame(beeld)}
  function start(){if(!aan&&zicht&&!document.hidden&&c&&c.clientWidth){aan=true;t0=performance.now();if(stil())tijd=0;requestAnimationFrame(beeld)}}
  return{koppel(el){c=el;g=c.getContext('2d');maakGl();new IntersectionObserver(e=>{zicht=e[0].isIntersecting;if(zicht)start();else aan=false}).observe(c);document.addEventListener('visibilitychange',()=>{if(document.hidden)aan=false;else start()});c.addEventListener('click',()=>{schud=1.2;if(n>0)vonken(34,1.4);start()})},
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
function lucht(){const k=document.querySelector('header'),m=zelf||moment();k.classList.toggle('nacht',m==='nacht');k.classList.toggle('schemer',m==='schemer');document.documentElement.dataset.lucht=m}
function wissel(){const k=document.querySelector('header');zelf=k.classList.contains('nacht')?'dag':'nacht';lucht()}
(()=>{const k=document.querySelector('header'),l=maak('<div class="lucht" aria-hidden="true"><div class="avond"></div><div class="golf"></div></div>');
  for(let i=0;i<44;i++){const s=R(1,2.8);l.append(maak(`<i class="ster" style="left:${R(0,100)}%;top:${R(0,88)}%;width:${s}px;height:${s}px;--t:${R(2,5.5)}s;--w:-${R(0,5)}s"></i>`))}
  for(let i=0;i<11;i++)l.append(maak(`<i class="vlieg" style="left:${R(3,95)}%;top:${R(35,96)}%;--t:${R(6,12)}s;--w:-${R(0,12)}s"></i>`));
  k.prepend(l);k.querySelector('.wrap').append(maak('<button class="zonmaan" data-a="lucht" aria-label="Wissel tussen dag en nacht"><svg viewBox="0 0 40 40"><g class="zon"><g class="stralen" stroke="#f7bd2d" stroke-width="3" stroke-linecap="round"><path d="M20 2v4M20 34v4M2 20h4M34 20h4M7.300 7.300l2.800 2.800M29.900 29.900l2.800 2.800M7.300 32.700l2.800-2.800M29.900 10.100l2.800-2.800"/></g><circle cx="20" cy="20" r="9.500" fill="#f7bd2d"/></g><path class="maan" d="M27 5a16 16 0 1 0 9 22A14 14 0 0 1 27 5z" fill="#fff3c4"/></svg></button>'));lucht();setInterval(lucht,60000)})();
return{vink,tent,vuurwerk,vuur,bus,balk,lucht,wissel,moment,_deeltjes:()=>P.length}})();
