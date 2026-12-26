/* Tabblad Kaart: plekken, activiteiten en bediening. Wordt pas geladen als iemand het tabblad opent.
   Opslag: config/kaart-{id} {titel, plek, soort, dag, tijd, wie:{Naam:true}, spullen, uitleg, x, y}. */
{
const APP=window.APP;
document.getElementById('p-kaart').innerHTML=`<div id="dagen" role="group" aria-label="Kies een dag"></div>
<div id="vlak">
  <div id="kaart" aria-label="3D-kaart van het kampterrein">
    <div id="laden">Kampterrein wordt opgebouwd…</div>
    <div id="lagen"></div>
    <div id="knoppen">
      <button id="k-heel" aria-label="Hele terrein tonen" title="Hele terrein"><svg class="i" viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>
      <button id="k-noord" aria-label="Noorden boven" title="Noorden boven"><svg class="i" id="naald" viewBox="0 0 24 24" style="stroke:none"><path d="M12 2l5 10H7z" fill="#d8251c"/><path d="M12 22l5-10H7z" fill="#9aa29c"/></svg></button>
      <button id="k-boom" aria-label="Bomen tonen" title="Bomen" aria-pressed="true"><svg class="i" viewBox="0 0 24 24"><path d="M12 22v-8M12 16a6 6 0 0 1-6-6 6 6 0 0 1 12 0 6 6 0 0 1-6 6z"/></svg></button>
      <button id="k-avond" aria-label="Avond" title="Avond" aria-pressed="false"><svg class="i" viewBox="0 0 24 24"><path d="M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z"/></svg></button>
    </div>
    <div id="balk" role="status" hidden><span></span><button data-k="stopzet">Annuleer</button></div>
  </div>
  <aside id="paneel" aria-label="Plekken en activiteiten"><button id="greep" aria-label="Lijst wegschuiven of tonen" aria-expanded="true"></button><div id="inhoud"></div></aside>
</div>`;
document.body.insertAdjacentHTML('beforeend',`<dialog id="d-act" aria-label="Activiteit"><form class="in" id="f-act" autocomplete="off">
  <div class="kopr"><div><h2 id="f-kop" tabindex="-1" style="outline:0">Nieuwe activiteit</h2></div><button type="button" class="sluit" data-k="sluit" aria-label="Sluiten"><svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
  <div><label for="f-titel">Wat gaan we doen?</label><input id="f-titel" maxlength="80" required placeholder="Bijvoorbeeld levend stratego"></div>
  <div><span class="lab">Soort</span><div class="chips" id="f-soort"></div></div>
  <div><label for="f-plek">Waar?</label><select id="f-plek"></select></div>
  <div><span class="lab">Welke dag? (mag leeg)</span><div class="chips" id="f-dag"></div></div>
  <div><label for="f-tijd">Hoe laat? (mag leeg)</label><input type="time" id="f-tijd"></div>
  <div><span class="lab">Wie leidt het?</span><div class="chips" id="f-wie"></div></div>
  <div><label for="f-spullen">Spullen</label><input id="f-spullen" maxlength="200" placeholder="Bijvoorbeeld lintjes, pionnen"></div>
  <div><label for="f-uitleg">Uitleg</label><textarea id="f-uitleg" maxlength="1000"></textarea></div>
  <button class="knop rood">Opslaan</button>
  <div class="twee" id="f-extra"><button type="button" class="knop" data-k="verzet">Verplaats op kaart</button><button type="button" class="weg" data-k="verwijder" style="text-align:center">Verwijderen</button></div>
</form></dialog>`);
const $=i=>document.getElementById(i);
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const {VORM,hoogte,binnen}=TERREINVORM;
const ic=p=>`<svg class="i" viewBox="0 0 24 24">${p}</svg>`;
const DAG=[['','Alles'],['za','Za 17'],['zo','Zo 18'],['ma','Ma 19'],['di','Di 20'],['wo','Wo 21']];
const dagnaam=d=>DAG.find(x=>x[0]===d&&d)?.[1]||'';
const SOORT={
  spel:['Spel','#d8251c','<path d="M6 21V4M6 4h12l-3 4 3 4H6"/>'],
  sport:['Sport','#12883a','<path d="M4 20a2.500 2.500 0 0 1 0-3.500L6.500 14l3.500 3.500L7.500 20A2.500 2.500 0 0 1 4 20zM6.500 14L12 3M10 17.500L21 12M8 15.500L18 6M12 3l6 3 3 6"/>'],
  maken:['Maken','#1f86c8','<path d="M4 20l1-5L16 4l4 4L9 19zM13 7l4 4"/>'],
  eten:['Eten','#b26b00','<path d="M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 21V3c-2.500 1-4 4-4 7 0 2 1.500 3 4 3"/>'],
  vuur:['Kampvuur','#d2540a','<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2.500-6 1.500 1 2 2 2 3 1.200-2 2-5 1.500-8z"/>'],
  slapen:['Slapen','#1d2f6f','<path d="M12 5L3 20h18zM12 5l-1.500-2M12 5l1.500-2M12 12l-4 8h8z"/>'],
  anders:['Anders','#7b3fb5','<path d="M12 3l2.600 5.800 6.200.7-4.600 4.200 1.300 6.200L12 16.800 6.500 19.900l1.300-6.200L3.200 9.500l6.200-.7z"/>']};
const so=s=>SOORT[s]?s:'anders';
const GEBOUW={haver:['Haverschuur',['zaal','keuken']],molen:['Molenhuis',['basis','zolder']]};
/* maten en inventaris komen van de verhuurder */
const PLEK={
 groot:{n:'Groot veld',f:'33 x 22 meter gras, met 2 doelen',i:[['Levend stratego','spel','Kaartjes, lintjes, 2 vlaggen'],['Vlaggenroof','spel','2 vlaggen, lintjes'],['Voetbal','sport','Bal, hesjes'],['Badminton op gras','sport','Net, rackets, buitenshuttles'],['Estafette','spel','Pionnen, estafettestokjes']]},
 klein:{n:'Klein veld',f:'Gras achter het Molenhuis, ruimte voor tenten',i:[['Tentenveld','slapen','Tenten, haringen, hamer'],['Touwtrekken','sport','Touw'],['Tikspelen','spel','Lintjes'],['Kubb','spel','Kubbset']]},
 kuil:{n:'Kampvuurkuil',f:'Bestrate kuil van ongeveer 7 meter breed, met een muurtje en een wal eromheen',let:'Kampvuurregels staan niet op de site van de verhuurder. Vraag ze na, zeker bij droogte.',i:[['Kampvuur','vuur','Hout, aansteker, emmers water'],['Marshmallows roosteren','vuur','Marshmallows, prikstokken'],['Kampverhaal','anders','Zaklamp'],['Broodjes bakken','eten','Deeg, stokken']]},
 plein:{n:'Plein',f:'Bestraat binnenplein tussen de gebouwen, met vlaggenmast',let:'Hier niet parkeren, dat mag niet van de brandweer.',i:[['Vlag hijsen','anders','Vlag'],['Badminton op het plein','sport','Net, stoepkrijt, rackets'],['Ochtendgymnastiek','sport','Muziekbox'],['Waterspelletjes','spel','Emmers, sponzen'],['Levend memory','spel','']]},
 zaal:{n:'Grote zaal',f:'18 x 8,5 meter, 110 stoelen en 11 tot 13 tafels',i:[['Bonte avond','anders','Muziek, microfoon'],['Eten met de hele groep','eten','Borden, bestek, bekers'],['Zaalbadminton','sport','Net, rackets, shuttles'],['Disco','anders','Muziekbox, lampen'],['Levend ganzenbord','spel','Dobbelsteen, opdrachten']]},
 keuken:{n:'Keuken',f:'2 fornuizen met 5 pitten, 2 koelkasten (1 met vriesvak), 2 spoelbakken',let:'Geen pannen, borden, oven of vaatwasser. Alles zelf meenemen.',i:[['Koken','eten','Pannen, messen, snijplanken'],['Pannenkoeken bakken','eten','Koekenpannen, beslag'],['Afwasploeg','anders','Afwasmiddel, theedoeken']]},
 basis:{n:'Molenhuis beneden',k:'Beneden',f:'12 x 7 meter, 7 tafels en 25 stoelen',i:[['Knutselen','maken','Papier, verf, scharen'],['Casinoavond','spel','Kaarten, fiches'],['Slaapzaal','slapen','Matjes, slaapzakken']]},
 zolder:{n:'Molenhuis zolder',k:'Zolder',f:'12 x 7 meter, 6 tafels en 21 stoelen',let:'Smalle draaitrap. Loop de vluchtweg na als hier geslapen wordt.',i:[['Slaapzaal','slapen','Matjes, slaapzakken'],['Spookverhalen','anders','Zaklamp'],['Bordspellen','spel','Bordspellen']]},
 bever:{n:'Beverruimte',f:'3 x 5 meter, met 2 toiletten en 2 douches ernaast',i:[['Rustige kamer','anders','EHBO-doos'],['Slaapplek leiding','slapen','Matjes'],['Knutselhoek','maken','Papier, stiften']]},
 bos:{n:'Bosrand',f:'Bomen langs het grote veld, op eigen terrein',let:'Aan de andere kant ligt een weg met auto’s. Spreek grenzen af.',i:[['Hutten bouwen','maken','Touw, zeil'],['Smokkelspel','spel','Kaartjes, lintjes'],['Verstoppertje','spel','']]},
 oprit:{n:'Oprit en parkeren',f:'Verharde oprit vanaf de weg',i:[['Aankomst en inchecken','anders','Deelnemerslijst, tafel'],['Ophalen','anders','Gevonden voorwerpen'],['Spullen uitladen','anders','Steekwagen']]},
 buiten:{n:'Zandverstuivingen',k:'Zandverstuivingen',f:'Bos met grote zandverstuivingen, ongeveer 20 minuten lopen',i:[['Speurtocht','spel','Opdrachten, pijlen'],['Zandverstuivingspel','spel','Lintjes, vlaggen'],['Avondwandeling','anders','Zaklampen, hesjes']]}};
const VOLG=['groot','klein','kuil','plein','zaal','keuken','basis','zolder','bever','bos','oprit','buiten'];

const S={act:[]};
const U={plek:null,dag:'',punt:null,zet:null,form:null,stand:'half',nieuw:null,avond:false,bomen:true};
let K=null;

/* ---------- opslaan ---------- */
const toast=APP.toast,PAD='config/kaart-';
const bewaar=(id,op,data)=>APP.bewaar(PAD+id,op,data);

/* ---------- waar staat wat ---------- */
const namen=a=>a.wie&&typeof a.wie==='object'?Object.keys(a.wie).filter(n=>a.wie[n]===true).sort():[];
const getal=v=>typeof v==='number'&&isFinite(v);
const zien=a=>!U.dag||!a.dag||a.dag===U.dag;
const orde=(a,b)=>DAG.findIndex(d=>d[0]===(a.dag||''))-DAG.findIndex(d=>d[0]===(b.dag||''))||(a.tijd||'99').localeCompare(b.tijd||'99')||(a.titel||'').localeCompare(b.titel||'');
const inPlek=k=>S.act.filter(a=>a.plek===k&&zien(a)).sort(orde);
function opKaart(){          /* eigen plek, of netjes verdeeld over het vak */
  const uit=[];
  for(const k of VOLG){const v=VORM[k],l=S.act.filter(a=>a.plek===k).sort((a,b)=>a.id.localeCompare(b.id));let n=0;
    for(const a of l){let x=a.x,y=a.y;
      if(!getal(x)||!getal(y)){const i=n++;const f=Math.min(.82,Math.sqrt((l.length>1?i+.7:0)/6)*.78),h=i*2.400+.9;x=v.m[0]+Math.cos(h)*v.r*f;y=v.m[1]+Math.sin(h)*v.r*f;for(let t=0;t<6&&!binnen(v.p,x,y);t++){x=(x+v.m[0])/2;y=(y+v.m[1])/2}}
      if(zien(a))uit.push({...a,soort:so(a.soort),x,y,h:v.y??hoogte(x,y)})}}
  return uit}

/* ---------- kaartlaag: borden en pinnen ---------- */
let borden=[],pinnen=[];
const lagen=$('lagen');
function tekenLaag(){
  lagen.replaceChildren();borden=[];pinnen=[];if(!K)return;
  const pl=U.plek,open=pl&&VORM[pl].b,l=opKaart();
  const bord=(naam,n,x,y,h,plek,pr)=>{if(plek===pl)return;/* naam staat al in het paneel */const b=document.createElement('button');b.className='bord'+(plek===pl?' nu':'');b.textContent=naam;if(n){const l=[plek].concat(VORM[plek].b&&open!==VORM[plek].b?(GEBOUW[VORM[plek].b]?.[1]||[]):[]).filter((q,i,z)=>z.indexOf(q)===i).flatMap(inPlek),t=document.createElement('span');l.slice(0,3).forEach(a=>{const i=document.createElement('i');i.style.background=SOORT[so(a.soort)][1];i.innerHTML=ic(SOORT[so(a.soort)][2]);t.append(i)});if(l.length>3){const i=document.createElement('i');i.style.background='#14181a';i.textContent='+'+(l.length-3);t.append(i)}b.append(t)}b.dataset.k='plek';b.dataset.v=plek;b.setAttribute('aria-label',`${naam}, ${n} ${n===1?'activiteit':'activiteiten'}`);lagen.append(b);borden.push({e:b,x,y,h,pr})};
  for(const k of VOLG){const v=VORM[k],b=v.b;
    if(b==='haver'||b==='molen'){if(open===b){if(b==='haver')bord(PLEK[k].n,inPlek(k).length,...v.m,3.6,k,k===pl?9:6)}else if(GEBOUW[b][1][0]===k){const n=GEBOUW[b][1].reduce((s,q)=>s+inPlek(q).length,0),f=b==='haver'?[82,45,3.500]:[46.5,52.5,8];bord(GEBOUW[b][0],n,...f,b==='molen'?'zolder':'zaal',b==='molen'?7.800:7)}}
    else bord(PLEK[k].k||PLEK[k].n,inPlek(k).length,...v.m,(v.b?open===v.b?3:6.200:hoogte(...v.m)+(k==='buiten'?3.600:k==='kuil'?4:k==='plein'?.4:3.200)),k,k===pl?9:{groot:6,kuil:8,plein:7.5,klein:4,bever:3,buiten:2,oprit:1,bos:3}[k])}
    l.forEach(a=>{const b=VORM[a.plek].b;if(a.plek!==pl)return;/* andere plekken: icoontjes op het bord */
    const e=document.createElement('button'),i=document.createElement('i');e.className='pin'+(a.id===U.nieuw?' nieuw':'');e.style.setProperty('--k',SOORT[a.soort][1]);i.innerHTML=ic(SOORT[a.soort][2]);e.append(i);e.setAttribute('aria-label',a.titel||'Activiteit');{const s=document.createElement('span');s.textContent=(a.tijd?a.tijd+' ':'')+(a.titel||'');e.append(s)}e.dataset.k='open';e.dataset.id=a.id;lagen.append(e);pinnen.push({e,t:e.lastChild,w:e.lastChild.offsetWidth,x:a.x,y:a.y,h:a.h+(b?1.900:3.700),nu:a.plek===pl})});
  U.nieuw=null;
  if(U.punt&&!U.zet){const e=document.createElement('button');e.className='hier';e.innerHTML=ic('<path d="M12 5v14M5 12h14"/>')+'Hier toevoegen';e.dataset.k='hier';lagen.append(e);borden.push({e,x:U.punt.x,y:U.punt.y,h:(VORM[U.plek]?.y??hoogte(U.punt.x,U.punt.y))+.3,pr:99,hier:true})}
  K.zetProps(l.filter(a=>{const b=VORM[a.plek].b;return !b||(open===b&&(b!=='molen'||a.plek===pl))}));
  borden.sort((a,b)=>b.pr-a.pr);borden.forEach(b=>{b.w=b.e.offsetWidth;b.hh=b.e.offsetHeight});K.wek()}
function plaats(){
  const bezet=[],namen=[];
  for(const p of pinnen){const s=K.scherm(p.x,p.y,p.h);p.e.style.display=s.ok?'':'none';if(s.ok){p.e.style.transform=`translate(${(s.x-17).toFixed(1)}px,${(s.y-38).toFixed(1)}px)`;p.e.style.zIndex=Math.round(s.y);const q=[s.x-p.w/2,s.y-1,s.x+p.w/2,s.y+22],v=!namen.some(n=>q[0]<n[2]&&q[2]>n[0]&&q[1]<n[3]&&q[3]>n[1]);p.t.style.visibility=v?'':'hidden';if(v)namen.push(q)}}
  for(const b of borden){const s=K.scherm(b.x,b.y,b.h);let x=s.x-b.w/2,y=s.y-b.hh-(b.hier?12:0),v=s.ok;if(v){x=Math.max(6,Math.min(s.b-b.w-6,x));if(!b.hier){if(x+b.w>s.b-62&&y<216)x=Math.min(x,s.b-62-b.w)}v=b.hier||y>4&&!bezet.some(q=>x<q[2]+4&&x+b.w>q[0]-4&&y<q[3]+4&&y+b.hh>q[1]-4);if(v)bezet.push([x,y,x+b.w,y+b.hh])}
    b.e.style.visibility=v?'':'hidden';if(v){b.e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;b.e.style.zIndex=3000+b.pr}}
  $('naald').style.transform=`rotate(${K.richting()}rad)`}

/* ---------- paneel ---------- */
const actRij=(a,plek)=>`<li><button data-k="open" data-id="${E(a.id)}" style="--k:${SOORT[so(a.soort)][1]}"><i>${ic(SOORT[so(a.soort)][2])}</i><span><b>${E(a.titel||'Zonder naam')}</b><small>${E([dagnaam(a.dag),a.tijd,plek?PLEK[a.plek]?.n:'',namen(a).join(', ')].filter(Boolean).join(', ')||'Nog geen dag gekozen')}</small></span><span></span></button></li>`;
const PLUS=ic('<path d="M12 5v14M5 12h14"/>');
function tekenPaneel(){
  const e=$('inhoud'),k=U.plek;
  $('dagen').innerHTML=DAG.map(([d,n])=>`<button data-k="dag" data-v="${d}" aria-pressed="${U.dag===d}">${n}</button>`).join('');
  
  if(!k){const n=S.act.filter(zien).length,met=VOLG.filter(q=>inPlek(q).length),zonder=VOLG.filter(q=>!inPlek(q).length);
    e.innerHTML=`<div class="kopr"><div><h2>${n?`${n} ${n===1?'activiteit':'activiteiten'}${U.dag?' op '+dagnaam(U.dag).toLowerCase():''}`:'Welk spel doen we waar?'}</h2><p class="klein">${U.dag?'Activiteiten zonder dag staan er elke dag bij.':'Tik op een plek op de kaart of in de lijst.'}</p></div></div>
    <button class="knop rood" data-k="nieuw">${PLUS}Activiteit toevoegen</button>
    ${U.dag&&n?`<ul class="rijen">${S.act.filter(zien).sort(orde).map(a=>actRij(a,true)).join('')}</ul>`:''}
    <ul class="rijen">${[...met,...zonder].map(q=>{const l=inPlek(q);return `<li><button data-k="plek" data-v="${q}"><i style="--kk:var(--groen-diep)"><strong class="${l.length?'':'nul'}">${l.length}</strong></i><span><b>${PLEK[q].n}</b><small>${l.length?E(l.map(a=>a.titel).join(', ')):PLEK[q].f}</small></span>${ic('<path d="M9 5l7 7-7 7"/>')}</button></li>`}).join('')}</ul>`;return}
  const p=PLEK[k],l=inPlek(k),b=GEBOUW[VORM[k].b],heb=new Set(l.map(a=>(a.titel||'').toLowerCase())),idee=p.i.map((x,i)=>[...x,i]).filter(x=>!heb.has(x[0].toLowerCase()));
  e.innerHTML=`<div class="kopr"><button class="rond" data-k="plek" data-v="" aria-label="Terug naar hele terrein">${ic('<path d="M15 5l-7 7 7 7"/>')}</button><div><h2>${p.n}</h2><p class="klein">${p.f}</p></div></div>
  ${b?`<div class="kamers">${b[1].map(q=>`<button data-k="plek" data-v="${q}" aria-pressed="${q===k}">${PLEK[q].k||PLEK[q].n}</button>`).join('')}</div>`:''}
  ${l.length?`<ul class="rijen">${l.map(a=>actRij(a)).join('')}</ul>`:''}
  <button class="knop rood" data-k="nieuw">${PLUS}Hier iets toevoegen</button>
  ${idee.length?`<div class="blok"><h3>Ideeën voor deze plek</h3><div class="chips">${idee.map(x=>`<button class="chip" data-k="idee" data-v="${x[3]}" style="--k:${SOORT[x[1]][1]}">${ic(SOORT[x[1]][2])}${x[0]}</button>`).join('')}</div></div>`:''}
  ${p.let?`<p class="let">${p.let}</p>`:''}
  ${VORM[k].b?'<p class="klein">De buitenkant klopt met de kaartgegevens. Waar kamers en meubels binnen precies staan, is geschat.</p>':''}`}
function teken(){tekenPaneel();tekenLaag()}

/* ---------- kiezen en toevoegen ---------- */
function naarPlek(k){U.plek=k||null;U.punt=null;$('inhoud').scrollTop=0;K?.kies(U.plek);teken()}
const chipF=()=>{const f=U.form;$('f-soort').innerHTML=Object.keys(SOORT).map(k=>`<button type="button" class="chip" data-k="fsoort" data-v="${k}" style="--k:${SOORT[k][1]}" aria-pressed="${f.soort===k}">${ic(SOORT[k][2])}${SOORT[k][0]}</button>`).join('');$('f-dag').innerHTML=DAG.slice(1).map(([d,n])=>`<button type="button" class="chip" data-k="fdag" data-v="${d}" aria-pressed="${f.dag===d}">${n}</button>`).join('');$('f-wie').innerHTML=[...new Set([...APP.leiding(),'Iedereen',...f.wie])].map(n=>`<button type="button" class="chip" data-k="fwie" data-v="${E(n)}" aria-pressed="${f.wie.includes(n)}">${E(n)}</button>`).join('')};
const VELDEN=['titel','plek','tijd','spullen','uitleg'];
function formulier(a,id){
  U.form={id:id||null,soort:so(a.soort||'spel'),dag:a.dag??U.dag,x:a.x??null,y:a.y??null,plek0:a.plek,wie:namen(a)};
  $('f-plek').innerHTML=VOLG.map(k=>`<option value="${k}">${PLEK[k].n}</option>`).join('');
  VELDEN.forEach(v=>{$('f-'+v).value=a[v]||''});if(!a.plek)$('f-plek').value='groot';
  $('f-kop').textContent=id?'Activiteit':'Nieuwe activiteit';$('f-extra').hidden=!id;chipF();const d=$('d-act');if(!d.open)d.showModal();d.scrollTop=0;if(!id&&!a.titel)$('f-titel').focus();else $('f-kop').focus?.()}
const nieuwId=()=>'a'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
$('f-act').addEventListener('submit',async e=>{e.preventDefault();const f=U.form,titel=$('f-titel').value.trim();if(!f||!titel)return;
  const plek=$('f-plek').value,zelfde=plek===f.plek0,data={titel,plek,soort:f.soort,dag:f.dag||'',tijd:$('f-tijd').value,wie:Object.fromEntries(f.wie.map(n=>[n,true])),spullen:$('f-spullen').value.trim(),uitleg:$('f-uitleg').value.trim(),x:zelfde?f.x:null,y:zelfde?f.y:null};
  const id=f.id||nieuwId();U.nieuw=f.id?null:id;$('d-act').close();U.form=null;U.punt=null;if(U.dag&&data.dag&&data.dag!==U.dag)U.dag=data.dag;
  if(U.plek!==plek)naarPlek(plek);else teken();if(await bewaar(id,'set',data)&&!f.id)toast(`${titel} staat op de kaart`)});
$('d-act').addEventListener('close',()=>{U.form=null});
function zetStand(id){U.zet=id;$('balk').hidden=!id;lagen.classList.toggle('door',!!id);if(id){const a=S.act.find(q=>q.id===id);$('balk').firstElementChild.textContent=`Tik waar ${a?.titel||'het'} moet komen`}}
const A={
  dag:b=>{U.dag=b.dataset.v;U.punt=null;teken()}, plek:b=>{zetStand(null);if(U.stand==='hoog'||U.stand==='dicht'&&b.closest('#inhoud')&&b.dataset.v)zetHoogte('half');naarPlek(b.dataset.v)}, sluit:b=>b.closest('dialog').close(),
  nieuw:()=>formulier({plek:U.plek}), hier:()=>formulier({plek:U.plek,x:U.punt.x,y:U.punt.y}),
  idee:b=>{const i=PLEK[U.plek].i[+b.dataset.v];formulier({titel:i[0],soort:i[1],spullen:i[2],plek:U.plek,x:U.punt?.x,y:U.punt?.y})},
  open:b=>{const a=S.act.find(q=>q.id===b.dataset.id);if(!a)return;zetStand(null);if(U.plek!==a.plek&&PLEK[a.plek])naarPlek(a.plek);formulier(a,a.id)},
  fsoort:b=>{U.form.soort=b.dataset.v;chipF()}, fwie:b=>{const f=U.form,n=b.dataset.v;f.wie=f.wie.includes(n)?f.wie.filter(x=>x!==n):[...f.wie,n];chipF()}, fdag:b=>{U.form.dag=U.form.dag===b.dataset.v?'':b.dataset.v;chipF()},
  verzet:()=>{const id=U.form.id;$('d-act').close();U.punt=null;zetHoogte('dicht');teken();zetStand(id)}, stopzet:()=>zetStand(null),
  verwijder:async()=>{const id=U.form.id,a=S.act.find(q=>q.id===id);$('d-act').close();if(!a)return;const{id:_,...d}=a;if(await bewaar(id,'delete'))toast('Verwijderd',()=>bewaar(id,'set',d))}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b)A[b.dataset.k]?.(b)});
/* paneel: sleep omlaag om de hele kaart te zien, omhoog voor de lange lijst */
const pn=$('paneel'),STAND=['dicht','half','hoog'];
function zetHoogte(s){const anders=s!==U.stand;U.stand=s;pn.classList.remove('sleept');pn.style.height='';pn.classList.toggle('hoog',s==='hoog');pn.classList.toggle('dicht',s==='dicht');$('greep').setAttribute('aria-expanded',s!=='dicht');if(s==='dicht')$('inhoud').scrollTop=0;if(anders){window.GEVOEL?.tril('licht');setTimeout(()=>K?.pas(),310)}}
let sl=null,net=0;const smal=()=>innerWidth<900;
const pak=y=>{sl={y,h:pn.offsetHeight,l:y,t:performance.now(),v:0,los:false}};
const sleep=y=>{if(!sl)return;if(!sl.los&&Math.abs(y-sl.y)<6)return;if(!sl.los){sl.los=true;pn.classList.add('sleept')}const n=performance.now();sl.v=sl.v*.5+(y-sl.l)/Math.max(1,n-sl.t)*.5;sl.l=y;sl.t=n;const m=$('vlak').offsetHeight;pn.style.height=Math.max(60,Math.min(m*.82,sl.h+sl.y-y))+'px'};
const los=()=>{const s=sl;sl=null;if(!s||!s.los)return;net=performance.now();const m=$('vlak').offsetHeight,h=pn.offsetHeight,maten=[72,m*.43,m*.78];let i=maten.map(q=>Math.abs(q-h)).reduce((b,q,k,z)=>q<z[b]?k:b,0);if(Math.abs(s.v)>.45&&performance.now()-s.t<90){const o=maten.findIndex(q=>q>h);i=s.v>0?Math.max(0,(o<0?3:o)-1):o<0?2:o}zetHoogte(STAND[i])};
pn.addEventListener('pointerdown',e=>{if(!smal()||e.button||!e.target.closest('#greep,.kopr'))return;pak(e.clientY)});
addEventListener('pointermove',e=>{if(sl&&!sl.vinger)sleep(e.clientY)});addEventListener('pointerup',()=>{if(sl&&!sl.vinger)los()});addEventListener('pointercancel',()=>{if(sl&&!sl.vinger)los()});
/* ook vanuit de lijst zelf: bovenaan omlaag trekken */
const inh=$('inhoud');let v0=null;
inh.addEventListener('touchstart',e=>{v0=smal()&&!sl&&e.touches.length===1&&inh.scrollTop<=0&&!e.target.closest('.fotos')?e.touches[0].clientY:null},{passive:true});
inh.addEventListener('touchmove',e=>{const y=e.touches[0].clientY;if(sl?.vinger){e.preventDefault();sleep(y)}else if(v0!=null&&!sl&&Math.abs(y-v0)>5){if(y>v0||U.stand==='dicht'){pak(v0);sl.vinger=true;e.preventDefault();sleep(y)}v0=null}},{passive:false});
for(const t of['touchend','touchcancel'])inh.addEventListener(t,()=>{v0=null;if(sl?.vinger)los()});
/* na slepen geen klik; een tik op het smalle balkje opent het paneel */
pn.addEventListener('click',e=>{if(performance.now()-net<250){e.stopPropagation();e.preventDefault();return}if(U.stand==='dicht'&&smal()&&!e.target.closest('button'))zetHoogte('half')},true);
$('greep').onclick=()=>zetHoogte(U.stand==='half'?'dicht':'half');
$('k-heel').onclick=()=>{zetStand(null);naarPlek(null)};$('k-noord').onclick=()=>K?.noord();
const zetAvond=()=>{K?.avond(U.avond);$('kaart').classList.toggle('avond',U.avond);$('k-avond').setAttribute('aria-pressed',U.avond)};
$('k-avond').onclick=()=>{U.avond=!U.avond;zetAvond()};
$('k-boom').onclick=()=>{U.bomen=!U.bomen;K?.bomen(U.bomen);$('k-boom').setAttribute('aria-pressed',U.bomen)};
const rond=v=>Math.round(v*10)/10;
function opTik(t){
  if(t?.plek)window.GEVOEL?.tril('licht');
  if(!t){return}
  if(U.zet){if(!t.plek||!getal(t.x)){toast('Tik op een gekleurde plek of open eerst het gebouw.');return}const id=U.zet;zetStand(null);zetHoogte('half');if(U.plek!==t.plek)naarPlek(t.plek);bewaar(id,'update',{plek:t.plek,x:rond(t.x),y:rond(t.y)});return}
  if(!t.plek)return;
  if(t.plek!==U.plek)return naarPlek(t.plek);
  if(getal(t.x)){U.punt={x:rond(t.x),y:rond(t.y)};tekenLaag()}}

/* ---------- start ---------- */
tekenPaneel();
setTimeout(()=>{try{K=maakTerrein($('kaart'));K.opTik(opTik);K.opBeeld(plaats);$('laden').remove();window.KAART=K;if(!document.body.classList.contains('kaartaan'))K.actief(false)}catch(e){console.error(e);K=null;$('laden').textContent='De 3D-kaart werkt niet op dit apparaat. De lijst werkt wel.'}teken()},30);
window.claude.use('db').then(db=>db.collection('config').onSnapshot(s=>{S.act=s.docs.filter(d=>d.id.startsWith('kaart-')).map(d=>({...d.data(),id:d.id.slice(6)}));teken()}));
}
