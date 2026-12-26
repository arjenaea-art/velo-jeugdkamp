/* Het 3D-kampterrein. Maakt window.maakTerrein(el) aan. Wordt pas geladen als het tabblad Kaart opengaat. */
{
const T=TERREIN,OX=62,OY=62,NX=121,NY=136,Y0=-5,GROND=4;
const raw=Uint8Array.from(atob(T.hoogte),c=>c.charCodeAt(0));
/* hoogte (m) boven het plein, tussen de meetpunten vloeiend */
const hoogte=(x,y)=>{const i=Math.min(NX-2,Math.max(0,Math.floor(x))),j=Math.min(NY-2,Math.max(0,Math.floor(y-Y0))),a=Math.min(1,Math.max(0,x-i)),b=Math.min(1,Math.max(0,y-Y0-j)),q=(m,n)=>raw[n*NX+m]*.035+2-GROND;
  return (q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b};
const binnen=(p,x,y)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,d]=p[j];if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};
const mid=p=>{let x=0,y=0;p.forEach(q=>{x+=q[0];y+=q[1]});return[x/p.length,y/p.length]};

/* assenstelsels van de gebouwen: u langs de nok, v naar links */
const frame=(cx,cy,gr)=>{const a=gr*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return{cx,cy,a,w:(u,v)=>[cx+u*c-v*s,cy+u*s+v*c]}};
const HAVER=frame(78.1,47,34.9),MOLEN=frame(47.6,53.7,-46.9),BEVER=frame(53.35,64.85,43);
const VELD=frame(44.4,79.5,46.2);
const vak=(f,u0,v0,u1,v1)=>[f.w(u0,v0),f.w(u1,v0),f.w(u1,v1),f.w(u0,v1)];
const PLEIN=[[55.3,50.6],[50.8,55.4],[54.7,58.9],[53.2,60.5],[57.7,64.6],[60.5,66.5],[64.5,67],[67.5,63.5],[75,53],[70.1,47],[68.2,49.7],[59.1,43.5]];
const OPRIT=[[25.200,28.600],[31.300,20.300],[38,25],[48,33],[59.3,43.5],[55.3,50.6],[50.2,45.8],[45,41],[33,31.5]];
const KLEIN=[[27,41],[33,43],[37,48],[39,56],[35,61.500],[29,63],[25.500,57],[25,48]];
const KUIL=[79,72.5];const cirkel=(c,r,n=28)=>Array.from({length:n},(_,i)=>[c[0]+Math.cos(i/n*6.2832)*r,c[1]+Math.sin(i/n*6.2832)*r]);
const BOS=[[22,62],[27,67],[29,73],[27,80],[31,90],[40,96],[47,104],[44,113],[36,112],[29,105],[24,96],[20,84],[18.500,70]];

/* plekken: vorm op de grond (of vloer), y = vloerhoogte */
const VORM={
  groot:{p:vak(VELD,-16.5,-11,16.5,11)}, klein:{p:KLEIN}, kuil:{p:cirkel(KUIL,7.500)}, plein:{p:PLEIN},
  bos:{p:BOS}, oprit:{p:OPRIT}, buiten:{p:cirkel([27,33.500],2.200,16)},
  zaal:{p:vak(HAVER,-5.4,-4.3,12.2,4.3),b:'haver',y:.12}, keuken:{p:vak(HAVER,-17.3,-4.6,-10.6,2),b:'haver',y:.12},
  basis:{p:vak(MOLEN,-7.200,-3.200,7.200,3.200),b:'molen',y:.12}, zolder:{p:vak(MOLEN,-7.200,-3.200,7.200,3.200),b:'molen',y:3.6}, bever:{p:vak(BEVER,-2.700,-2.800,2.700,2.800),b:'bever',y:.12}};
for(const k in VORM){const v=VORM[k];v.m=k==='kuil'?KUIL:mid(v.p);v.r=Math.max(...v.p.map(q=>Math.hypot(q[0]-v.m[0],q[1]-v.m[1])));v.y??=null}

window.TERREINVORM={VORM,hoogte,binnen,frames:{HAVER,MOLEN,BEVER,VELD}};
window.maakTerrein=function(el){
const R3=THREE,V=(x,y,h=0)=>new R3.Vector3(x-OX,h,OY-y);
const rust=matchMedia('(prefers-reduced-motion:reduce)').matches;
const gl=new R3.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
gl.setPixelRatio(Math.min(devicePixelRatio||1,2));gl.shadowMap.enabled=true;gl.shadowMap.type=R3.PCFSoftShadowMap;gl.shadowMap.autoUpdate=false;
el.prepend(gl.domElement);
const scene=new R3.Scene(),cam=new R3.PerspectiveCamera(36,1,1,600);
const hemi=new R3.HemisphereLight('#eaf6ff','#8a9a62',.66),zon=new R3.DirectionalLight('#fff1d6',.56);
zon.position.set(-38,78,52);zon.castShadow=true;zon.shadow.mapSize.set(2048,2048);Object.assign(zon.shadow.camera,{left:-74,right:74,top:74,bottom:-74,near:1,far:220});zon.shadow.bias=-.0006;zon.shadow.normalBias=.35;
scene.add(hemi,zon);
let zaad=7;const rnd=()=>(zaad=(zaad*16807)%2147483647)/2147483647;

/* ---------- texturen ---------- */
const doek=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const tex=(c,ru,rv)=>{const t=new R3.CanvasTexture(c);t.anisotropy=8;if(ru){t.wrapS=t.wrapT=R3.RepeatWrapping;t.repeat.set(ru,rv)}return t};
const steen=(a,b,voeg)=>doek(128,128,(g)=>{g.fillStyle=voeg;g.fillRect(0,0,128,128);for(let r=0;r<16;r++)for(let k=-1;k<5;k++){g.fillStyle=rnd()<.5?a:b;g.globalAlpha=.75+rnd()*.25;g.fillRect(k*32+(r%2)*16+1,r*8+1,30,6)}g.globalAlpha=1});
const pan=(a,b)=>doek(128,128,g=>{g.fillStyle=a;g.fillRect(0,0,128,128);for(let r=0;r<8;r++)for(let k=0;k<8;k++){g.fillStyle=rnd()<.3?b:a;g.fillRect(k*16,r*16,15,16);g.fillStyle='rgba(60,14,4,.28)';g.fillRect(k*16,r*16+13,16,3);g.fillRect(k*16+14,r*16,2,16)}});
const L=(o)=>new R3.MeshLambertMaterial(typeof o==='string'?{color:o}:o);
const bakRood=steen('#a5604a','#8f4f3d','#b9a795'),bakGeel=steen('#b39a6c','#a08355','#c6b896'),panR=pan('#d2603a','#c04f2c'),panO=pan('#b8553a','#a04630');

/* ---------- grond ---------- */
const PX=16,GW=120*PX,GH=135*PX,gx=x=>x*PX,gy=y=>(130-y)*PX;
const pad=(g,p,dicht=true)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(gx(x),gy(y)):g.moveTo(gx(x),gy(y)));if(dicht)g.closePath()};
const stip=(g,p,n,kl,r0,r1)=>{const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys);for(let i=0;i<n;i++){const x=a+rnd()*(b-a),y=c+rnd()*(d-c);if(!binnen(p,x,y))continue;g.fillStyle=kl[Math.floor(rnd()*kl.length)];g.beginPath();g.arc(gx(x),gy(y),(r0+rnd()*(r1-r0))*PX,0,7);g.fill()}};
const grond=doek(GW,GH,g=>{
  g.save();pad(g,T.rand);g.clip();
  g.fillStyle='#8fb062';g.fillRect(0,0,GW,GH);
  const w=T.per.findIndex(q=>q[0]===37.8&&q[1]===9.6),west=T.per.slice(0,w+1);
  /* buren aan de zuidoostkant, bewust vaal */
  g.fillStyle='#b9c9a6';pad(g,[[37.8,9.6],[108.4,58.8],[125,75],[125,-6],[20,-6]]);g.fill();
  g.fillStyle='#cfc7b4';pad(g,[[37.8,9.6],[66,29.200],[75,21],[46,0]]);g.fill();
  /* weg en fietspad */
  g.lineJoin='round';g.lineCap='butt';pad(g,west,false);
  g.strokeStyle='#8e979c';g.lineWidth=24*PX;g.stroke();g.strokeStyle='#8fb062';g.lineWidth=10.500*PX;g.stroke();g.strokeStyle='#c07a63';g.lineWidth=8*PX;g.stroke();g.strokeStyle='#8fb062';g.lineWidth=3.600*PX;g.stroke();
  /* eigen terrein */
  g.save();pad(g,T.per);g.clip();
  g.fillStyle='#6f9a4b';g.fillRect(0,0,GW,GH);
  stip(g,T.per,2600,['rgba(94,122,58,.35)','rgba(134,120,72,.3)','rgba(120,160,80,.35)'],.3,1.300);
  stip(g,BOS,1500,['rgba(122,98,58,.4)','rgba(150,116,66,.35)','rgba(88,108,52,.4)'],.2,.9);
  g.fillStyle='#84b957';pad(g,[[24,40],[36,44],[41,57],[49,66],[60,74.500],[69,86],[66,96],[56,99],[44,95],[30,80],[24,66]]);g.fill();
  g.restore();
  /* groot veld met maaibanen */
  const v=VORM.groot.p;g.save();pad(g,v);g.clip();for(let i=0;i<11;i++){g.fillStyle=i%2?'#8ecb5c':'#7fbf50';pad(g,vak(VELD,-16.500+i*3,-11,-13.500+i*3,11));g.fill()}g.restore();
  g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=.14*PX;pad(g,v);g.stroke();pad(g,[VELD.w(0,-11),VELD.w(0,11)],false);g.stroke();
  g.fillStyle='#8cc45a';pad(g,KLEIN);g.fill();
  stip(g,v,500,['rgba(255,255,255,.08)','rgba(40,90,20,.1)'],.15,.5);
  g.fillStyle='rgba(150,120,70,.45)';for(const u of[-16,16]){const c=VELD.w(u,0);g.beginPath();g.ellipse(gx(c[0]),gy(c[1]),1.300*PX,2.100*PX,-VELD.a,0,7);g.fill()}
  /* paden */
  g.lineCap='round';g.strokeStyle='#c2ab83';g.lineWidth=2.600*PX;pad(g,[[73.5,53.5],[84,60],[93,65.500]],false);g.stroke();g.lineWidth=1.500*PX;pad(g,[[59.5,66.5],[53,70.8],[48,66.800],[43,62.5]],false);g.stroke();
  /* oprit en plein: klinkers en tegels */
  g.save();pad(g,OPRIT);g.fillStyle='#b9a692';g.fill();g.clip();for(let i=0;i<9000;i++){g.fillStyle=['rgba(140,112,92,.35)','rgba(210,192,172,.35)','rgba(120,104,92,.25)'][i%3];g.fillRect(gx(24+rnd()*36),gy(20+rnd()*32),4,2)}g.restore();
  g.save();pad(g,PLEIN);g.fillStyle='#c3c1ba';g.fill();g.clip();g.translate(gx(62),gy(56));g.rotate(-HAVER.a);for(let i=-18;i<18;i++)for(let j=-18;j<18;j++){g.fillStyle=`rgba(${rnd()<.5?'90,92,90':'240,238,230'},${rnd()*.16})`;g.fillRect(i*PX,j*PX,PX-1,PX-1)}g.strokeStyle='rgba(90,90,85,.25)';g.lineWidth=1;for(let i=-18;i<18;i++){g.beginPath();g.moveTo(i*PX,-300);g.lineTo(i*PX,300);g.moveTo(-300,i*PX);g.lineTo(300,i*PX);g.stroke()}g.restore();
  /* kampvuurkuil */
  g.lineCap='round';g.strokeStyle='#8d7a5c';g.lineWidth=1.900*PX;pad(g,[[70.500,64.800],[75.5,69.2],KUIL],false);g.stroke();
  g.fillStyle='#7b6a4c';pad(g,cirkel(KUIL,5.300));g.fill();g.fillStyle='#96979b';pad(g,cirkel(KUIL,3.700));g.fill();
  for(let r=.5;r<3.7;r+=.36)for(let k=0,n=Math.round(r*17);k<n;k++){g.fillStyle=`rgba(${rnd()<.5?'60,62,74':'205,205,212'},${.12+rnd()*.25})`;const a=k/n*6.283;g.beginPath();g.arc(gx(KUIL[0]+Math.cos(a)*r),gy(KUIL[1]+Math.sin(a)*r),.15*PX,0,7);g.fill()}
  g.fillStyle='rgba(30,26,24,.7)';pad(g,cirkel(KUIL,1.100));g.fill();
  g.restore()});
/* onder de gebouwen iets lager, zodat er geen gras door de vloer komt */
const HUIZEN=[vak(HAVER,-18.300,-5.600,13.200,5.400),vak(HAVER,-18.300,4,-6,8.700),vak(MOLEN,-8.200,-4.200,8.200,4.200),vak(BEVER,-7.500,-3.900,3.700,3.900)];
const gt=tex(grond),gg=new R3.PlaneGeometry(120,135,120,135);
{const p=gg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)+60,y=p.getY(i)+62.5;let h=hoogte(x,y);if(HUIZEN.some(q=>binnen(q,x,y)))h=Math.min(h,-.25);p.setXYZ(i,x-OX,h,OY-y)}gg.computeVertexNormals()}
const land=new R3.Mesh(gg,L({map:gt,alphaTest:.5}));land.receiveShadow=true;scene.add(land);
{/* zijkant van de maquette */
  const P=[],C=[],I=[];let n=0;const r=T.rand,k1=new R3.Color('#7a5a3a'),k2=new R3.Color('#54402b');
  for(let i=0;i<r.length-1;i++){const[a,b]=r[i],[c,d]=r[i+1],m=Math.ceil(Math.hypot(c-a,d-b));for(let j=0;j<=m;j++){const x=a+(c-a)*j/m,y=b+(d-b)*j/m,h=hoogte(x,y);P.push(x-OX,h,OY-y,x-OX,-4.500,OY-y);C.push(k1.r,k1.g,k1.b,k2.r,k2.g,k2.b);if(j){I.push(n-2,n-1,n,n,n-1,n+1)}n+=2}}
  const g=new R3.BufferGeometry();g.setAttribute('position',new R3.Float32BufferAttribute(P,3));g.setAttribute('color',new R3.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
  scene.add(new R3.Mesh(g,L({vertexColors:true,side:R3.DoubleSide})))}

/* ---------- bouwhulp ---------- */
const sch=(m,a=true,b=true)=>{m.castShadow=a;m.receiveShadow=b;return m};
const doos=(w,h,d,mat,x=0,y=0,z=0)=>{const m=sch(new R3.Mesh(new R3.BoxGeometry(w,h,d),mat));m.position.set(x,y+h/2,z);return m};
const cil=(r1,r2,h,mat,x=0,y=0,z=0,n=10)=>{const m=sch(new R3.Mesh(new R3.CylinderGeometry(r1,r2,h,n),mat));m.position.set(x,y+h/2,z);return m};
const groep=(f,h=0)=>{const g=new R3.Group();g.position.copy(V(f.cx,f.cy,h));g.rotation.y=f.a;scene.add(g);return g};
const blok=(p,h,mat,y=0)=>{const s=new R3.Shape(p.map(q=>new R3.Vector2(q[0]-OX,q[1]-OY)));const g=new R3.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);const m=sch(new R3.Mesh(g,mat));m.position.y=y;return m};
/* wanden met puntgevel, u langs de nok */
const huis=(g,len,br,y0,goot,nok,wand,dak,ov=.35)=>{
  const s=new R3.Shape([[-br/2,y0],[br/2,y0],[br/2,goot],[0,nok],[-br/2,goot]].map(q=>new R3.Vector2(...q)));
  const w=new R3.ExtrudeGeometry(s,{depth:len,bevelEnabled:false});w.translate(0,0,-len/2);w.rotateY(Math.PI/2);g.add(sch(new R3.Mesh(w,wand)));
  const h=nok-goot,hb=br/2,sl=Math.hypot(h,hb)+ov,a=Math.atan2(h,hb);
  for(const k of[1,-1]){const t=dak.map?L({map:tex(dak.map.image,(len+2*ov)/2.200,sl/2.200)}):dak,m=sch(new R3.Mesh(new R3.BoxGeometry(len+2*ov,.2,sl),t));m.rotation.x=k*a;const q=sl/2;m.position.set(0,nok+.1-Math.sin(a)*q,k*Math.cos(a)*q);g.add(m)}
  g.add(doos(len+2*ov,.18,.3,L('#9c4630'),0,nok+.1,0))};
const raamM=L({color:'#3c4d57',emissive:'#000'}),lichtM=[raamM];
const gat=(g,u,v,y,w,h,langs,mat)=>{const m=doos(langs?w:.12,h,langs?.12:w,mat,u,y,-v);m.castShadow=false;g.add(m)};
const vaag=(g,o)=>{/* schil optillen en laten verdwijnen */g.position.y=g.userData.y0+o*7;g.visible=o<.985;g.traverse(m=>{if(m.material){const t=o>.01;if(m.material.transparent!==t){m.material.transparent=t;m.material.needsUpdate=true}m.material.opacity=1-o}})};
const sub=(g)=>{const s=new R3.Group();g.add(s);s.userData.y0=0;return s};
const mb=(m,k=.5)=>L({map:tex(m,k,k)});
const wit=L('#efece4'),hout=L('#c89553'),hdonker=L('#7d5a34'),staal=L('#8c979c'),groenM=L('#2f7a45'),zwart=L('#23292b');
const tafel=(g,u,v,y,l=1.600,b=.8,dr=0,m=hout)=>{const t=new R3.Group();t.add(doos(l,.07,b,m,0,.7,0));for(const a of[-1,1])for(const c of[-1,1])t.add(doos(.06,.7,.06,staal,a*(l/2-.1),0,c*(b/2-.1)));t.position.set(u,y,-v);t.rotation.y=dr;g.add(t);return t};
const stoelen=(g,u,v,y,n,mat=L('#d9a24a'))=>{for(let i=0;i<n;i++)g.add(doos(.44,1.100+rnd()*.4,.46,mat,u+i*.52,y,-v))};
const wc=(g,u,v,y,dr=0)=>{const t=new R3.Group();t.add(doos(.38,.42,.5,L('#fff')),doos(.4,.8,.16,L('#fff'),0,0,-.32));t.position.set(u,y,-v);t.rotation.y=dr;g.add(t)};
const muur=(g,u1,v1,u2,v2,y,h,mat,d=.16)=>{const l=Math.hypot(u2-u1,v2-v1),m=doos(l+d,h,d,mat,(u1+u2)/2,y,-(v1+v2)/2);m.rotation.y=Math.atan2(v2-v1,u2-u1);g.add(m)};
const kader=(g,u0,v0,u1,v1,y,h,mat,d=.22)=>{muur(g,u0,v0,u1,v0,y,h,mat,d);muur(g,u1,v0,u1,v1,y,h,mat,d);muur(g,u1,v1,u0,v1,y,h,mat,d);muur(g,u0,v1,u0,v0,y,h,mat,d)};
const vloer=(g,u0,v0,u1,v1,y,mat)=>g.add(doos(u1-u0,.1,v1-v0,mat,(u0+u1)/2,y,-(v0+v1)/2));
const tegel=(a,b)=>doek(64,64,g=>{g.fillStyle=b;g.fillRect(0,0,64,64);g.fillStyle=a;for(const i of[0,32])for(const j of[0,32])g.fillRect(i+1,j+1,30,30)});

/* ---------- Haverschuur: zaal 18 x 8,5 m, keuken, toiletten ---------- */
const HG=groep(HAVER),hs=sub(HG),hb=sub(HG);
huis(hs,24.900,9.200,0,3.200,7.300,mb(bakGeel),L({map:tex(panO)}));
{const f=blok([HAVER.w(-17.6,-4.9),HAVER.w(-6.6,-4.9),HAVER.w(-6.6,8),HAVER.w(-17.6,8)],3,mb(bakRood)),d=blok([HAVER.w(-17.9,-5.1),HAVER.w(-12.300,-5.1),HAVER.w(-12.300,4.700),HAVER.w(-6.4,4.700),HAVER.w(-6.4,8.3),HAVER.w(-17.9,8.3)],.22,L('#4a5054'),3);
 for(const m of[f,d]){m.applyMatrix4(new R3.Matrix4().makeTranslation(-(HAVER.cx-OX),0,HAVER.cy-OY));const q=new R3.Group();q.rotation.y=-HAVER.a;q.add(m);hs.add(q)}}
gat(hs,-9,8.02,0,2.200,2.300,true,zwart);gat(hs,-14.5,8.02,1.300,1.600,.9,true,raamM);gat(hs,8.5,4.62,0,1.900,2.500,true,zwart);gat(hs,4,4.62,1.200,1.100,.7,true,raamM);gat(hs,-1,4.62,1.500,1.200,.7,true,raamM);gat(hs,12.500,0,1,1.100,1.100,false,raamM);gat(hs,12.500,0,4,1,.9,false,raamM);gat(hs,-17.65,1.5,1.200,1.500,1,false,raamM);
for(const u of[-6,0,6])gat(hs,u,-4.62,1.600,1.300,.7,true,raamM);
hs.add(cil(.22,.22,1.300,zwart,-11,3.2,-6),doos(.9,.1,1.100,raamM,6,5.25,-2.700));
{const w=mb(bakGeel),t=L('#e9e6dd');
 vloer(hb,-5.5,-4.4,12.3,4.4,0,L('#b3a593'));vloer(hb,-17.4,-4.7,-5.5,7.8,0,L('#d5cfc3'));
 kader(hb,-5.5,-4.4,12.3,4.4,.1,1.500,w);kader(hb,-17.4,-4.7,-10.5,2.1,.1,1.500,t);kader(hb,-17.4,2.1,-10.5,7.8,.1,1.500,t);muur(hb,-10.5,7.8,-6.7,7.8,.1,1.500,w);muur(hb,-6.7,7.8,-6.7,4.4,.1,1.500,w);muur(hb,-10.5,-4.7,-5.5,-4.4,.1,1.500,t);muur(hb,-10.5,.2,-5.5,.2,.1,1.500,t);
 for(let i=0;i<6;i++)tafel(hb,-1.5+i*2.300,-2.900,.1);for(let i=0;i<5;i++)tafel(hb,.5+i*2.300,-.9,.1);
 stoelen(hb,-3.500,3.700,.1,11);stoelen(hb,4,3.700,.1,12);
 for(let i=0;i<5;i++)hb.add(doos(1.200,.12,1,hout,11.2,.1+i*.16,3));
 /* open trap naar de vliering, zoals op de foto */
 for(let i=0;i<9;i++)hb.add(doos(.9,.07,.3,zwart,-4.7,.3+i*.26,-1.900+i*.32));
 const bl=L('#c9a469'),bn=L('#bdbcae');/* keuken */
 for(const[u,v,l,b]of[[-14,-.3,4.200,1],[-16.700,-1.600,.9,4.200],[-14,-4.1,5.500,.8]]){hb.add(doos(l,.85,b,bl,u,.1,-v),doos(l+.1,.09,b+.1,bn,u,.95,-v))}
 for(const u of[-15.200,-12.800])hb.add(doos(1,.05,.6,zwart,u,1.04,4.1));for(const u of[-14.600,-13.400])hb.add(doos(.55,.03,.45,staal,u,1.05,.3));for(const v of[-3.900,-3.100])hb.add(doos(.7,1.800,.7,L('#fff'),-11.1,.1,-v));
 for(let i=0;i<3;i++){wc(hb,-16.8+i*1.150,7.200,.1);muur(hb,-16.2+i*1.150,7.7,-16.2+i*1.150,6.2,.1,1.300,L('#6f7476'),.06)}
 for(let i=0;i<2;i++){wc(hb,-9.900+i*1.200,-3.900,.1,Math.PI);muur(hb,-9.300+i*1.200,-4.500,-9.300+i*1.200,-3,.1,1.300,L('#6f7476'),.06)}
 for(const[u,v]of[[-12.4,7.400],[-11.4,7.400],[-6.500,-3.900]])hb.add(doos(.6,.16,.45,L('#fff'),u,.85,-v))}

/* ---------- Molenhuis: beneden 12 x 7 m, zolder 12 x 7 m ---------- */
const MG=groep(MOLEN),ms1=sub(MG),ms2=sub(MG),mb1=sub(MG),mb2=sub(MG);
ms1.add(doos(15.100,3.450,7,mb(bakRood)));huis(ms2,15.100,7,3.450,6.700,8.700,mb(bakRood),L({map:tex(panR)}));
gat(ms1,-3.5,3.52,0,1,2.200,true,groenM);gat(ms1,3.500,3.52,1.400,1.200,.8,true,groenM);for(const u of[-5,-2,1,4])gat(ms1,u,-3.52,1.500,.9,.8,true,raamM);
gat(ms2,1.200,3.52,3.6,1.100,2.200,true,groenM);for(const u of[-1.200,-2.500,-3.800,5.500])gat(ms2,u,3.52,4.500,.9,.8,true,raamM);for(const u of[-6,-4,-2,0,2,4,6])gat(ms2,u,-3.52,4.800,.7,.6,true,raamM);for(const v of[-.900,.900])for(const u of[7.56,-7.56])gat(ms2,u,v,4.800,.8,.7,false,raamM);
{/* stalen buitentrap aan het plein */
 const t=ms1;t.add(doos(2.400,.1,1.200,staal,1.200,3.450,-4.2));for(let i=0;i<13;i++)t.add(doos(.34,.05,1,staal,6.600-i*.34,.25+i*.255,-4.2));for(const v of[3.7,4.75]){const m=doos(5.500,.08,.05,staal,4.500,2.700,-v);m.rotation.z=-.64;t.add(m)}for(const u of[.1,2.300])t.add(doos(.09,3.450,.09,staal,u,0,-4.7));t.add(doos(2.400,.05,.05,staal,1.200,4.45,-4.75))}
{const w=mb(bakRood),bw=L('#2a4f9e'),gl2=L('#f3c230'),rd=L('#c8302a');
 vloer(mb1,-7.4,-3.4,7.4,3.4,0,L({map:tex(tegel('#3d4246','#6d7276'),12,6)}));kader(mb1,-7.4,-3.4,7.4,3.4,.1,1.500,w);
 for(const u of[-4,-.5,3])mb1.add(doos(.3,2.300,.3,bw,u,.1,0),doos(.32,2.300,.07,gl2,u,.1,.13));
 for(let i=0;i<4;i++)tafel(mb1,-5.500+i*2.400,2.300,.1,1.600,.8,0,L('#8c4a35'));for(let i=0;i<3;i++)tafel(mb1,-4.300+i*2.400,-2.200,.1,1.600,.8,0,L('#8c4a35'));stoelen(mb1,1.500,-2.900,.1,6,L('#33549c'));
 for(const v of[-1.8,0,1.8])mb1.add(doos(.1,1.900,1,rd,7.25,.1,v));
 const tr=(g,y,n)=>{const z=new R3.Group();z.add(cil(.12,.12,n*.24+.9,rd));for(let i=0;i<n;i++){const s=doos(1,.06,.36,bw,.5,0,0),q=new R3.Group();q.add(s,doos(.05,.9,.05,gl2,.97,0,0));q.rotation.y=i*.45;q.position.y=i*.24+.15;z.add(q)}z.position.set(6,y,2.200);g.add(z)};
 tr(mb1,.1,8);
 const m2=L('#e8dba0'),bl=L('#8dbbe0');vloer(mb2,-7.4,-3.4,7.4,3.4,3.450,L('#5f7f74'));muur(mb2,-7.4,-3.4,7.4,-3.4,3.550,1.300,m2);muur(mb2,7.4,-3.4,7.4,3.4,3.550,1.300,m2);muur(mb2,7.4,3.4,-7.4,3.4,3.550,1.300,m2);muur(mb2,-7.4,3.4,-7.4,-3.4,3.550,1.300,bl);
 for(const v of[-2,0,2]){mb2.add(doos(.06,.6,.22,hdonker,-7.26,3.6,v));const k=new R3.Mesh(new R3.SphereGeometry(.55,8,6),L('#4f9a3f'));k.scale.x=.2;k.position.set(-7.25,4.450,v);mb2.add(k)}
 muur(mb2,3.300,3.3,3.300,.8,3.550,1.100,L('#8a55b8'));muur(mb2,3.300,-.6,3.300,-3.3,3.550,1.100,bl);
 for(let i=0;i<4;i++)tafel(mb2,-5+i*2.200,2.500,3.550);for(let i=0;i<2;i++)tafel(mb2,-4+i*2.200,-2.500,3.550);stoelen(mb2,-.2,-2.900,3.550,5,zwart);tr(mb2,3.450,3)}

/* ---------- Beverruimte en toiletten ---------- */
const BG=groep(BEVER),bs=sub(BG),bb=sub(BG);
huis(bs,6,6.200,0,3,5.200,mb(bakRood),L({map:tex(panO)}));
const CON=[[45.8,60.8],[49.7,64.3],[53.2,60.5],[54.7,58.9],[50.8,55.4]];
const inB=m=>{const q=new R3.Group();q.rotation.y=-BEVER.a;m.position.x-=BEVER.cx-OX;m.position.z+=BEVER.cy-OY;q.add(m);return q};
bs.add(inB(blok(CON,2.700,mb(bakRood))),inB(blok(CON.map(([x,y])=>{const c=mid(CON);return[c[0]+(x-c[0])*1.04,c[1]+(y-c[1])*1.04]}),.2,L('#a8543c'),2.700)));
{const c=doek(512,192,g=>{g.fillStyle='#e9e7df';g.fillRect(0,0,512,192);g.font='900 92px Archivo,Impact,sans-serif';g.textAlign='center';g.lineJoin='round';g.strokeStyle='#22282a';g.lineWidth=16;g.fillStyle='#b9d3dd';g.strokeText('SCOUTING',256,128,480);g.fillText('SCOUTING',256,128,480)}),m=new R3.Mesh(new R3.PlaneGeometry(5.400,2.100),L({map:tex(c)}));m.position.set(.2,1.45,3.14);bs.add(m)}
gat(bs,3.06,.5,1.100,1,.9,false,raamM);
{const w=L('#f0e7b8'),t=L('#e9e6dd');vloer(bb,-2.900,-3,2.900,3,0,L('#a98a6c'));kader(bb,-2.900,-3,2.900,3,.1,1.500,w);bb.add(doos(2,.42,.4,L('#5b86b8'),0,.1,-2.500),doos(1.800,1,.12,L('#b9cf4e'),0,.5,-2.85));
 const c=blok(CON.map(([x,y])=>{const q=mid(CON);return[q[0]+(x-q[0])*.97,q[1]+(y-q[1])*.97]}),.1,L('#cfc9bb'));bb.add(inB(c));
 for(const[u,v]of[[-4,-1.500],[-5.200,-1.500]]){wc(bb,u,v,.1,Math.PI/2)}for(let i=0;i<CON.length;i++){const a=CON[i],b=CON[(i+1)%CON.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=doos(l,1.500,.16,t);m.position.copy(V((a[0]+b[0])/2,(a[1]+b[1])/2,.85));m.rotation.y=Math.atan2(b[1]-a[1],b[0]-a[0]);bb.add(inB(m))}}

/* ---------- overig op het terrein ---------- */
{const g=new R3.Group();scene.add(g);
 const s=blok([[93.3,63.2],[99.5,67.3],[105.3,58.8],[98.9,55]],2.500,L('#dcd9cf'),.1),d=blok([[93,63.3],[99.500,67.7],[105.7,58.8],[98.9,54.6]],.2,L('#4d5a66'),2.600);g.add(s,d);
 const vaal=L('#e3e6e2');g.add(blok([[67.5,30],[85.6,43],[89.4,37.6],[72.1,24]],2.600,vaal,hoogte(78,33)));
 for(const[u,k]of[[-16.8,'#d63a2e'],[16.8,'#f1c22b']]){const m=L(k),c=VELD.w(u,0),q=new R3.Group();q.add(doos(.1,2,.1,m,0,0,-1.500),doos(.1,2,.1,m,0,0,1.500),doos(.1,.1,3.100,m,0,2,0),doos(.8,.06,.06,m,Math.sign(u)*.35,.02,-1.500),doos(.8,.06,.06,m,Math.sign(u)*.35,.02,1.500));q.position.copy(V(...c,hoogte(...c)));q.rotation.y=VELD.a;g.add(q)}
 for(const[x,y,k]of[[56.2,48.7,'#e9e9e4'],[57.5,46.800,'#3b57a5'],[58.7,44.9,'#3b57a5']]){const p=V(x,y,hoogte(x,y));g.add(cil(.13,.13,1.100,L(k),p.x,p.y,p.z),cil(.14,.14,.3,L('#c5382c'),p.x,p.y+.5,p.z))}
 /* houtstapel en betonblokken */
 {const p=V(70.500,82,hoogte(70.5,82));for(let i=0;i<14;i++){const m=cil(.16,.18,1.900,hdonker,p.x+(i%5)*.36-.7,p.y+Math.floor(i/5)*.3-.75,p.z);m.rotation.x=Math.PI/2;g.add(m)}const q=V(66,69.500,hoogte(66,69.5));g.add(doos(1,.8,1,L('#b5b3a8'),q.x,q.y,q.z))}
 /* stenen rand om de kuil, open aan de pleinkant */
 for(let i=0;i<40;i++){const a=i/40*6.2832;if(Math.abs(a-3.930)<.26)continue;for(let k=0;k<2;k++){const r=3.950,x=KUIL[0]+Math.cos(a)*r,y=KUIL[1]+Math.sin(a)*r,m=doos(.62,.3,.45,L(k?'#a39a89':'#8e8677'),0,0,0);m.position.copy(V(x,y,hoogte(...KUIL)+.15+k*.28));m.rotation.y=a+Math.PI/2+rnd()*.12;g.add(m)}}
 /* haag naar de buren en poort */
 const haag=L('#4f7d3a');const a=[45,14.900],b=[91,46.900];for(let i=0;i<=40;i++){const x=a[0]+(b[0]-a[0])*i/40,y=a[1]+(b[1]-a[1])*i/40,p=V(x,y,hoogte(x,y)-.1),m=doos(1.500,1.500+rnd()*.3,1,haag,p.x,p.y,p.z);m.rotation.y=.608;g.add(m)}
}
/* wegwijzer naar de zandverstuivingen */
{const g=new R3.Group();g.add(cil(.09,.11,2.900,hdonker));const c=doek(512,112,k=>{k.fillStyle='#c89553';k.fillRect(0,0,512,112);k.fillStyle='#2c1d0c';k.font='800 58px Archivo,sans-serif';k.textAlign='center';k.fillText('Zandverstuivingen',256,76,480)}),m=L({map:tex(c)});const b=sch(new R3.Mesh(new R3.BoxGeometry(3.200,.7,.1),[hout,hout,hout,hout,m,m]));b.position.set(.3,2.4,.08);b.rotation.y=.2;g.add(b);g.position.copy(V(...VORM.buiten.m,hoogte(...VORM.buiten.m)));g.rotation.y=.35;scene.add(g)}
/* vlaggenmast met VELO-vlag */
let vlag;{const p=[66.6,63.6],q=V(...p,hoogte(...p)),g=new R3.Group();g.position.copy(q);g.add(doos(.34,1.500,.34,L('#2b55b5')),cil(.05,.08,8.400,L('#f0c52e'),0,1.2),doos(2.600,.05,.05,L('#7fa8d8'),0,8.1));
 const c=doek(256,160,k=>{k.fillStyle='#12883a';k.fillRect(0,0,256,160);k.fillStyle='#d8251c';k.fillRect(0,124,256,36);k.fillStyle='#fff';k.font='900 84px Archivo,Impact,sans-serif';k.textAlign='center';k.fillText('VELO',128,96)});
 vlag=sch(new R3.Mesh(new R3.PlaneGeometry(2.600,1.600,12,1),L({map:tex(c),side:R3.DoubleSide})));vlag.geometry.translate(1.300,0,0);vlag.position.set(.06,8.7,0);g.add(vlag);scene.add(g)}

/* ---------- bomen uit de hoogtemeting ---------- */
const bomen=[];{
 const B=T.bomen,dicht=(a,x,y,d)=>a.some(b=>Math.hypot(b.x-x,b.y-y)<d);
 for(let i=0;i<B.length;i+=4){let x=B[i],y=B[i+1],H=B[i+2],r=B[i+3];
  const dx=x-VELD.cx,dy=y-VELD.cy,c=Math.cos(VELD.a),s=Math.sin(VELD.a),u=dx*c+dy*s,v=-dx*s+dy*c;
  if(Math.abs(u)<17.500&&Math.abs(v)<12){[x,y]=VELD.w(u,(v<0?-1:1)*(12.5+rnd()));if(dicht(bomen,x,y,3))continue}
  if(Math.hypot(x-KUIL[0],y-KUIL[1])<4.700||[PLEIN,OPRIT,KLEIN].some(p=>binnen(p,x,y))||Math.hypot(x-27,y-33.5)<3)continue;
  if(Math.hypot(x-53,y-72)<3.500){if(bomen.some(b=>b.treur))continue;x=51.500;y=72.500;r=3.300;H=11.5;bomen.push({x,y,H,r,treur:true,t:1});continue}
  if(H>5&&dicht(bomen,x,y,Math.min(2.600,r)))continue;
  bomen.push({x,y,H:H>6?H*.86:H,r:r*(H>6?.98:1.05),struik:H<4.600,t:1})}
}
const samen=l=>{const p=[];l.forEach(g=>{const n=g.index?g.toNonIndexed():g;p.push(...n.attributes.position.array)});const g=new R3.BufferGeometry();g.setAttribute('position',new R3.Float32BufferAttribute(p,3));g.computeVertexNormals();return g};
const bol=(x,y,z,rx,ry)=>{const g=new R3.IcosahedronGeometry(1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=1+Math.sin(p.getX(i)*9.1+p.getY(i)*7.3+p.getZ(i)*5.7+x*9)*.09;p.setXYZ(i,p.getX(i)*rx*k+x,p.getY(i)*ry*k+y,p.getZ(i)*rx*k+z)}return g};
const kroon=[samen([bol(0,.66,0,.72,.32),bol(.42,.52,.2,.5,.2),bol(-.38,.55,-.3,.52,.2),bol(-.1,.5,.45,.48,.18)]),samen([bol(0,.7,0,.6,.3),bol(-.4,.52,.25,.52,.2),bol(.38,.6,-.25,.5,.22),bol(.1,.44,-.05,.62,.16)])];
const treurG=samen([bol(0,.78,0,.6,.2),...[0,1,2,3,4,5,6].map(i=>{const g=new R3.ConeGeometry(.3,.62,6);g.rotateX(Math.PI);g.translate(Math.cos(i*.9)*.62,.42,Math.sin(i*.9)*.62);return g})]);
const struikG=samen([bol(0,.5,0,.7,.5),bol(.4,.36,.25,.48,.36),bol(-.4,.4,-.2,.5,.4)]);
const kl=['#4f8f3b','#5b9c43','#6aa84a','#478438','#7bb052','#3f7a38'],mat4=new R3.Matrix4(),kleur=new R3.Color();
const soorten=[[kroon[0],b=>!b.struik&&!b.treur&&b.n%2===0],[kroon[1],b=>!b.struik&&!b.treur&&b.n%2===1],[treurG,b=>b.treur],[struikG,b=>b.struik]];
bomen.forEach((b,n)=>{b.n=n;b.g=hoogte(b.x,b.y)-.1;b.d=rnd()*6.28;b.s=1});
const boomG=new R3.Group();scene.add(boomG);
const inst=soorten.map(([g,f])=>{const l=bomen.filter(f),m=new R3.InstancedMesh(g,L({flatShading:true}),Math.max(1,l.length));m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;l.forEach((b,i)=>{b.m=m;b.i=i;kleur.set(b.treur?'#9cc25a':kl[Math.floor(rnd()*kl.length)]);m.setColorAt(i,kleur)});boomG.add(m);return m});
const st=bomen.filter(b=>!b.struik),stam=new R3.InstancedMesh(new R3.CylinderGeometry(.6,1,1,6),L('#6d5238'),st.length);stam.castShadow=true;stam.frustumCulled=false;boomG.add(stam);st.forEach((b,i)=>{b.st=i;if(b.treur)kleur.set('#e8e6de');else kleur.set('#ffffff');stam.setColorAt(i,kleur)});
const q4=new R3.Quaternion(),op=new R3.Vector3(0,1,0),sc=new R3.Vector3();
const zetBoom=b=>{const p=V(b.x,b.y,b.g),s=Math.max(.001,b.s);q4.setFromAxisAngle(op,b.d);sc.set(b.r*Math.min(1,s*1.300),b.H*s,b.r*Math.min(1,s*1.300));b.m.setMatrixAt(b.i,mat4.compose(p,q4,sc));b.m.instanceMatrix.needsUpdate=true;if(b.st!=null){const d=.12+b.H*.018;sc.set(d,Math.max(.35,b.H*.55*s),d);p.y+=sc.y/2;stam.setMatrixAt(b.st,mat4.compose(p,q4,sc));stam.instanceMatrix.needsUpdate=true}};
bomen.forEach(zetBoom);

/* ---------- vuur ---------- */
const vlamM=[new R3.MeshBasicMaterial({color:'#ff7a1c'}),new R3.MeshBasicMaterial({color:'#ffd24a'})];
const maakVuur=(s=1)=>{const g=new R3.Group();for(let i=0;i<5;i++){const m=cil(.11,.13,1.500,hdonker,0,0,0,6);m.position.set(Math.cos(i*1.257)*.35,.4,Math.sin(i*1.257)*.35);m.rotation.set(Math.sin(i*1.257)*-.9,0,Math.cos(i*1.257)*.9);g.add(m)}const v=new R3.Group();[[0,0,.5,1.700,0],[.25,.15,.3,1.100,0],[-.25,-.1,.32,1.200,0],[0,.05,.26,1,1]].forEach(([x,z,r,h,k])=>{const m=new R3.Mesh(new R3.ConeGeometry(r,h,7),vlamM[k]);m.geometry.translate(0,h/2,0);m.position.set(x,.15,z);v.add(m)});g.add(v);g.userData.vlam=v;g.scale.setScalar(s);return g};
const kuilvuur=maakVuur(1.100);kuilvuur.position.copy(V(...KUIL,hoogte(...KUIL)));kuilvuur.userData.vlam.visible=false;scene.add(kuilvuur);
const gloed=new R3.PointLight('#ff8a2e',0,34,1.600);gloed.position.copy(kuilvuur.position).add(new R3.Vector3(0,2.600,0));scene.add(gloed);

/* ---------- iets herkenbaars per soort activiteit ---------- */
const PROP={
 spel:k=>{const g=new R3.Group();for(const[x,c]of[[-1.300,'#d8251c'],[1.300,'#2b55b5']]){g.add(cil(.04,.05,2.200,wit,x));g.add(doos(.9,.55,.04,L(c),x+.47,1.6))}for(const x of[-.5,0,.5]){const m=new R3.Mesh(new R3.ConeGeometry(.22,.5,10),L('#ff7a1c'));m.position.set(x,.25,.7);g.add(sch(m))}return g},
 sport:k=>{const g=new R3.Group();g.add(cil(.05,.06,1.550,wit,-2.2),cil(.05,.06,1.550,wit,2.2));const n=doos(4.400,.7,.03,L({color:'#ffffff',transparent:true,opacity:.75}),0,.82);n.castShadow=false;g.add(n,doos(4.400,.08,.05,wit,0,1.5));const s=new R3.Group(),c=new R3.Mesh(new R3.CylinderGeometry(.34,.12,.5,10,1,true),L({color:'#ffffff',side:R3.DoubleSide}));c.position.y=.25;const b=new R3.Mesh(new R3.SphereGeometry(.14,8,6),L('#d8251c'));s.add(c,b);s.position.set(.9,2.400,.4);s.rotation.z=2.500;g.add(s);g.userData.shuttle=s;return g},
 maken:k=>{const g=new R3.Group();tafel(g,0,0,0,2.200,1.100);for(const[x,z,c]of[[-.6,.1,'#d8251c'],[0,-.2,'#f7bd2d'],[.5,.2,'#1f86c8'],[.8,-.25,'#12883a']])g.add(doos(.26,.2,.26,L(c),x,.77,z));return g},
 eten:k=>{const g=new R3.Group();tafel(g,0,0,0,2.600,1);for(const z of[-.95,.95])g.add(doos(2.600,.08,.35,hout,0,.42,z),doos(.1,.42,.3,hdonker,-1,0,z),doos(.1,.42,.3,hdonker,1,0,z));g.add(cil(.3,.26,.35,L('#c93a2e'),0,.77,0,12));for(const x of[-.8,.8])g.add(cil(.2,.2,.04,wit,x,.77,.2,12));return g},
 vuur:k=>k==='kuil'?null:maakVuur(.8),
 slapen:k=>{if(VORM[k]?.b){const g=new R3.Group();for(let i=0;i<6;i++){const x=(i%3)*1.250-1.250,z=i<3?-1.200:1.200,c=['#d8251c','#2b55b5','#f7bd2d','#12883a','#7b3fb5','#1f86c8'][i];g.add(doos(.95,.16,2,L('#d9dde6'),x,0,z),doos(.85,.16,1.450,L(c),x,.16,z+.2),doos(.6,.14,.34,wit,x,.16,z-.75))}return g}const g=new R3.Group(),s=new R3.Shape([[-1.500,0],[1.500,0],[0,1.900]].map(q=>new R3.Vector2(...q))),e=new R3.ExtrudeGeometry(s,{depth:3.200,bevelEnabled:false});e.translate(0,0,-1.600);g.add(sch(new R3.Mesh(e,L('#e8742c'))));const d=new R3.Mesh(new R3.ShapeGeometry(new R3.Shape([[-.55,0],[.55,0],[0,1.300]].map(q=>new R3.Vector2(...q)))),L('#5a2a10'));d.position.z=1.61;g.add(d);return g},
 anders:k=>{const g=new R3.Group();g.add(cil(.9,1,.25,L('#7b3fb5'),0,0,0,16),cil(.05,.05,1.900,wit,0,.25));const s=new R3.Mesh(new R3.OctahedronGeometry(.45),L('#f7bd2d'));s.position.y=2.4;g.add(sch(s));return g}};
const propG=new R3.Group();scene.add(propG);let propKeer=[];
const zetProps=l=>{/* [{plek,soort,x,y,h,zicht}] */
 while(propG.children.length)propG.remove(propG.children[0]);propKeer=[];let kv=false;
 l.forEach(a=>{if(a.soort==='vuur'&&a.plek==='kuil'){kv=true;return}const p=(PROP[a.soort]||PROP.anders)(a.plek);if(!p)return;const b=VORM[a.plek]?.b;p.position.copy(V(a.x,a.y,a.h));p.scale.setScalar(b?.62:a.plek==='buiten'?.6:1.250);p.rotation.y=b==='haver'?HAVER.a:b==='molen'?MOLEN.a:VELD.a*(a.plek==='groot'?1:.4);p.userData.a=a;propG.add(p);if(p.userData.vlam)propKeer.push(p)});
 S.kv=kv;licht();schaduw=2;wek()};

/* ---------- rand om de gekozen plek ---------- */
let rand=null;const randM=new R3.MeshBasicMaterial({color:'#f7bd2d'});
const lint=k=>{if(rand){scene.remove(rand);rand.geometry.dispose();rand=null}if(!k)return;const v=VORM[k],p=v.p,P=[],I=[],c=v.m,b=v.b?.16:.34;let n=0;for(let i=0;i<p.length;i++){const a=p[i],e=p[(i+1)%p.length],m=Math.max(1,Math.ceil(Math.hypot(e[0]-a[0],e[1]-a[1])));for(let j=0;j<=m;j++){const x=a[0]+(e[0]-a[0])*j/m,y=a[1]+(e[1]-a[1])*j/m,d=Math.hypot(x-c[0],y-c[1])||1,X=x+(x-c[0])/d*b,Y=y+(y-c[1])/d*b,h=v.y!=null?v.y+.06:Math.max(hoogte(x,y),hoogte(X,Y))+.14;P.push(x-OX,h,OY-y,X-OX,h,OY-Y);if(j)I.push(n-2,n,n-1,n-1,n,n+1);n+=2}}
 const g=new R3.BufferGeometry();g.setAttribute('position',new R3.Float32BufferAttribute(P,3));g.setIndex(I);randM.side=R3.DoubleSide;rand=new R3.Mesh(g,randM);scene.add(rand)};

/* ---------- toestand, camera, beeldlus ---------- */
const S={plek:null,avond:false,bomen:true,kv:false,open:{h:0,m1:0,m2:0,b:0},doel:{h:0,m1:0,m2:0,b:0}};
const ctl=new R3.OrbitControls(cam,gl.domElement);ctl.enableDamping=!rust;ctl.dampingFactor=.09;ctl.maxPolarAngle=1.36;ctl.minPolarAngle=.02;ctl.minDistance=13;ctl.maxDistance=260;ctl.rotateSpeed=.62;ctl.zoomSpeed=.9;ctl.screenSpacePanning=false;
let beeld=()=>{};let vlucht=null,schaduw=2,wakker=90,breed=1,hoog=1,tel=0;
const wek=(n=90)=>{wakker=Math.max(wakker,n)};
const naar=(x,y,h,afst,az,pol,ms=900)=>{const t=V(x,y,h),s0=new R3.Spherical().setFromVector3(cam.position.clone().sub(ctl.target)),t0=ctl.target.clone();let d=az-s0.theta;d=((d+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;vlucht={t0,t1:t,s0,s1:new R3.Spherical(afst,pol,s0.theta+d),b:performance.now(),ms:rust?1:ms};wek()};
const past=r=>r/Math.sin(cam.fov*Math.PI/360)/Math.min(1,cam.aspect*1.02);
const HEEL={x:58,y:65,az:.36,pol:.7};
let zelf=false;/* heeft iemand de kaart zelf verschoven? */
const heel=(ms)=>{zelf=false;naar(HEEL.x,HEEL.y,0,past(44),HEEL.az,HEEL.pol,ms)};
const az=()=>ctl.getAzimuthalAngle();
const DRAAI={haver:.55,molen:.95,bever:.7,kuil:-.05,klein:-1.100,bos:.7,groot:.55,oprit:-.55,buiten:.15};
const richt=()=>{const k=S.plek,v=k&&VORM[k];if(v)naar(...v.m,v.y??hoogte(...v.m),Math.max(17,past(v.r*(v.b?1.050:1.250))),DRAAI[v.b||k]??az(),v.b?.62:.8);else heel()};
const kies=k=>{zelf=false;S.plek=k;lint(k);const v=k&&VORM[k];S.doel.h=v?.b==='haver'?1:0;S.doel.m2=v?.b==='molen'?1:0;S.doel.m1=k==='basis'?1:0;S.doel.b=v?.b==='bever'?1:0;
 richt();licht();wek(120)};
const licht=()=>{const n=S.avond;hemi.intensity=n?.44:.66;hemi.color.set(n?'#7d93d8':'#eaf6ff');hemi.groundColor.set(n?'#1c2747':'#8a9a62');zon.intensity=n?.24:.56;zon.color.set(n?'#a9bdff':'#fff1d6');raamM.emissive.set(n?'#f5b63c':'#000');raamM.color.set(n?'#f5c860':'#3c4d57');const v=n||S.kv;kuilvuur.userData.vlam.visible=v;gloed.intensity=v?(n?2.300:.5):0;wek()};
const maat=()=>{if(!el.clientWidth||!el.clientHeight)return;breed=el.clientWidth||1;hoog=el.clientHeight||1;gl.setSize(breed,hoog);cam.aspect=breed/hoog;cam.updateProjectionMatrix();gl.render(scene,cam);beeld();wek()};
new ResizeObserver(maat).observe(el);maat();
/* bomen die het zicht op een plek blokkeren zakken even weg */
const kijk=()=>{const P=S.plek?(()=>{const v=VORM[S.plek],h=v.y??hoogte(...v.m);return[[...v.m,h],...v.p.filter((_,i)=>i%Math.ceil(v.p.length/8)===0).map(q=>[v.m[0]+(q[0]-v.m[0])*.85,v.m[1]+(q[1]-v.m[1])*.85,h])]})():['groot','klein','kuil','plein','oprit','buiten'].flatMap(k=>{const v=VORM[k];return[[...v.m,hoogte(...v.m)+(k==='buiten'?2:.5)]]}).concat([[HAVER.cx,HAVER.cy,3],[MOLEN.cx,MOLEN.cy,4]]);
 const cx=cam.position.x+OX,cy=OY-cam.position.z,ch=cam.position.y;
 for(const b of bomen){let weg=!S.bomen;if(!weg&&S.plek!=='bos')for(const[x,y,h]of P){const dx=x-cx,dy=y-cy,l2=dx*dx+dy*dy,l=Math.sqrt(l2);let t=((b.x-cx)*dx+(b.y-cy)*dy)/l2;if(t<=0||t>1+b.r*.8/l)continue;t=Math.min(1,t);const d=Math.hypot(cx+dx*t-b.x,cy+dy*t-b.y);if(d<b.r*.95&&ch+(h-ch)*Math.min(1,t+b.r*.6/l)<b.g+b.H){weg=true;break}}
  b.t=weg?(b.struik?.35:.1):1}};
const klok=new R3.Clock(),oude=new R3.Vector3();
function stap(){
 const nu=performance.now(),dt=Math.min(.05,klok.getDelta()),s=klok.elapsedTime;tel++;
 if(vlucht){let k=Math.min(1,(nu-vlucht.b)/vlucht.ms);const e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,a=vlucht.s0,b=vlucht.s1;ctl.target.lerpVectors(vlucht.t0,vlucht.t1,e);cam.position.setFromSpherical(new R3.Spherical(a.radius+(b.radius-a.radius)*e,a.phi+(b.phi-a.phi)*e,a.theta+(b.theta-a.theta)*e)).add(ctl.target);cam.lookAt(ctl.target);if(k>=1){vlucht=null}wek()}
 else{ctl.target.x=Math.max(-54,Math.min(54,ctl.target.x));ctl.target.z=Math.max(-62,Math.min(60,ctl.target.z));ctl.update()}
 const beweegt=oude.distanceToSquared(cam.position)>1e-5;if(beweegt){oude.copy(cam.position);wek(40)}
 if(wakker>0){if(tel%5===0||!wakker)kijk();let om=false;for(const b of bomen)if(Math.abs(b.s-b.t)>.004){b.s+=(b.t-b.s)*Math.min(1,rust?1:dt*7);if(Math.abs(b.s-b.t)<=.004)b.s=b.t;zetBoom(b);om=true}if(om)wek(20);
  let o=false;for(const k in S.open)if(S.open[k]!==S.doel[k]){const d=S.doel[k]-S.open[k];S.open[k]=rust||Math.abs(d)<.012?S.doel[k]:S.open[k]+d*Math.min(1,dt*5.5);o=true}
  if(o){vaag(hs,S.open.h);hb.visible=S.open.h>.02;vaag(ms2,S.open.m2);mb2.visible=S.open.m2>.02&&S.open.m1<.9;if(mb2.visible)vaag(mb2,S.open.m1);vaag(ms1,S.open.m1);mb1.visible=S.open.m1>.02;vaag(bs,S.open.b);bb.visible=S.open.b>.02;wek(20);schaduw=2}
  if((!om&&!o&&!beweegt&&schaduw>0)||schaduw>1){gl.shadowMap.needsUpdate=true;schaduw=(om||o||beweegt)?1:0}}
 /* leven: vlag en vuur, rustig aan als er niets beweegt */
 const zacht=!rust&&tel%3===0;
 if(zacht){const p=vlag.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,Math.sin(x*2.600-s*4.500)*.16*x)}p.needsUpdate=true;const v=[kuilvuur,...propKeer];v.forEach((g,j)=>g.userData.vlam.children.forEach((m,i)=>{m.scale.set(1+Math.sin(s*7+i*2+j)*.12,1+Math.sin(s*9+i*1.700+j)*.24,1+Math.cos(s*6+i)*.12)}));if(kuilvuur.userData.vlam.visible)gloed.intensity=(S.avond?2.200:.5)*(1+Math.sin(s*11)*.08+Math.sin(s*7.300)*.07);
  propG.children.forEach(g=>{const q=g.userData.shuttle;if(q){q.position.x=Math.sin(s*1.600)*1.900;q.position.y=2.100+Math.cos(s*3.200)*-.5+.5;q.rotation.z=1.570+(Math.cos(s*1.600)>0?-1:1)*1.200}})}
 if(wakker>0||zacht){gl.render(scene,cam);beeld()}if(wakker>0)wakker--}
hb.visible=mb1.visible=mb2.visible=bb.visible=false;
cam.position.set(30,90,90);ctl.target.copy(V(HEEL.x,HEEL.y));{const p=past(44);cam.position.setFromSpherical(new R3.Spherical(p*1.350,HEEL.pol*.8,HEEL.az-.7)).add(ctl.target)}heel(1500);kijk();bomen.forEach(b=>{b.s=b.t;zetBoom(b)});
/* de lus staat stil als de app of het tabblad dicht is, dat spaart de batterij */
let loopt=0,nr=0,aan=true;const stop=()=>{loopt=0},lus=i=>{if(i!==loopt)return;requestAnimationFrame(()=>lus(i));stap()};
const start=()=>{if(aan&&!loopt&&!document.hidden){const i=loopt=++nr;klok.getDelta();wek();requestAnimationFrame(()=>lus(i))}};document.addEventListener('visibilitychange',()=>document.hidden?stop():start());start();

/* ---------- tikken ---------- */
const straal=new R3.Raycaster(),muis=new R3.Vector2(),snij=new R3.Vector3();
const raak=(px,py)=>{const r=gl.domElement.getBoundingClientRect();muis.set((px-r.left)/r.width*2-1,-(py-r.top)/r.height*2+1);straal.setFromCamera(muis,cam);
 const open=S.plek&&VORM[S.plek].b;
 if(open){const kan=open==='haver'?['zaal','keuken']:open==='molen'?[S.plek]:['bever'];for(const k of kan){const v=VORM[k];if(straal.ray.intersectPlane(new R3.Plane(new R3.Vector3(0,1,0),-v.y),snij)){const x=snij.x+OX,y=OY-snij.z;if(binnen(v.p,x,y))return{plek:k,x,y}}}}
 const dichte=[[hs,'zaal','haver'],[ms1,'zolder','molen'],[ms2,'zolder','molen'],[bs,'bever','bever']].filter(q=>q[2]!==open);
 const t=[straal.intersectObject(land)[0]].concat(dichte.map(q=>{const h=straal.intersectObject(q[0],true)[0];return h&&{...h,plek:q[1]}})).filter(Boolean).sort((a,b)=>a.distance-b.distance)[0];
 if(!t)return null;if(t.plek)return{plek:t.plek};
 const x=t.point.x+OX,y=OY-t.point.z;if(!binnen(T.rand,x,y))return null;
 for(const k of['kuil','buiten','groot','klein','plein','oprit','bos'])if(binnen(VORM[k].p,x,y))return{plek:k,x,y};return{plek:null,x,y}};
let neer=null,tik=()=>{};const D=gl.domElement;
D.addEventListener('pointerdown',e=>{vlucht=null;if(neer)zelf=true;neer=neer?null:{x:e.clientX,y:e.clientY,t:performance.now()};wek()});
D.addEventListener('pointermove',e=>{if(neer&&Math.hypot(e.clientX-neer.x,e.clientY-neer.y)>9)zelf=true;wek(20)});D.addEventListener('wheel',()=>{vlucht=null;zelf=true;wek()},{passive:true});
D.addEventListener('pointercancel',()=>{neer=null});
D.addEventListener('pointerup',e=>{const n=neer;neer=null;wek();if(n&&Math.hypot(e.clientX-n.x,e.clientY-n.y)<9&&performance.now()-n.t<600)tik(raak(e.clientX,e.clientY))});
const pv=new R3.Vector3();
return{actief:v=>{aan=v;v?start():stop()},kies,heel,pas:()=>{if(!zelf)richt()},zetProps,noord:()=>{const s=new R3.Spherical().setFromVector3(cam.position.clone().sub(ctl.target));vlucht={t0:ctl.target.clone(),t1:ctl.target.clone(),s0:s,s1:new R3.Spherical(s.radius,.5,0),b:performance.now(),ms:rust?1:700};wek()},
 avond:v=>{S.avond=v;licht()},bomen:v=>{S.bomen=v;kijk();wek()},opTik:f=>{tik=f},opBeeld:f=>{beeld=f;wek()},wek,
 richting:()=>az(),plek:()=>S.plek,
 scherm:(x,y,h)=>{pv.set(x-OX,h,OY-y).project(cam);return{x:(pv.x+1)/2*breed,y:(1-pv.y)/2*hoog,ok:pv.z<1&&pv.x>-1.05&&pv.x<1.05&&pv.y>-1.1&&pv.y<1.1,b:breed,h:hoog}},
 stap,_:{gl,scene,cam,ctl,S,bomen}}};
}
