// draait backend/Code.gs echt, met nagebootste Google-diensten
const fs=require('fs'),vm=require('vm'),http=require('http'),crypto=require('crypto'),path=require('path');
const R=path.join(__dirname,'../../')+'/';
class Blad{constructor(n){this.n=n;this.r=[]}setName(n){this.n=n;return this}setFrozenRows(){}getLastRow(){let i=this.r.length;while(i&&!(this.r[i-1]||[]).some(x=>x!==''&&x!=null))i--;return i}deleteRow(i){this.r.splice(i-1,1)}
 getRange(a,b,h=1,w=1){if(typeof a==='string'){const m=/^([A-Z])(\d*)(?::([A-Z])(\d*))?$/.exec(a);const c=x=>x.charCodeAt(0)-64;b=c(m[1]);const e=m[3]?c(m[3]):b;const r1=+m[2]||1,r2=m[3]?+m[4]||r1:r1;h=r2-r1+1;w=e-b+1;a=r1}
  const s=this,o={setNumberFormat:()=>o,setFontWeight:()=>o,setValue:v=>o.setValues([[v]]),setValues:v=>{v.forEach((x,i)=>{const y=s.r[a-1+i]??=[];x.forEach((z,j)=>y[b-1+j]=z)});return o},getValues:()=>Array.from({length:h},(_,i)=>Array.from({length:w},(_,j)=>s.r[a-1+i]?.[b-1+j]??''))};return o}}
const SS={};const mk=(id,bl)=>SS[id]={bl,getId:()=>id,getUrl:()=>'url',getSheets:()=>bl,insertSheet:n=>{const x=new Blad(n);bl.push(x);return x},getSheetByName:n=>bl.find(x=>x.n===n)||null,getSpreadsheetTimeZone:()=>'Europe/Amsterdam'};
const prop={},cache={};
let NU='',antw=201;const push=[],trig=[];
const UrlFetchApp={fetch:(u,o)=>{const m=/^vapid t=([^,]+), k=(.+)$/.exec(o.headers.Authorization),[a,b,c]=m[1].split('.'),k=Buffer.from(m[2],'base64url');
 const key=crypto.createPublicKey({format:'jwk',key:{kty:'EC',crv:'P-256',x:k.subarray(1,33).toString('base64url'),y:k.subarray(33).toString('base64url')}});
 push.push({u,geldig:crypto.verify('sha256',Buffer.from(a+'.'+b),{key,dsaEncoding:'ieee-p1363'},Buffer.from(c,'base64url')),claims:JSON.parse(Buffer.from(b,'base64url'))});return{getResponseCode:()=>antw}}};
const tb={timeBased:()=>tb,everyDays:()=>tb,atHour:()=>tb,nearMinute:()=>tb,inTimezone:()=>tb,create:()=>trig.push({getHandlerFunction:()=>'stuurMeldingen'})};
const ctx={UrlFetchApp,BigInt,ScriptApp:{getProjectTriggers:()=>[...trig],deleteTrigger:t=>trig.splice(trig.indexOf(t),1),newTrigger:()=>tb},console,JSON,Date,Logger:{log(){}} ,PropertiesService:{getScriptProperties:()=>({getProperty:k=>prop[k]??null,setProperty:(k,v)=>prop[k]=v})},CacheService:{getScriptCache:()=>({get:k=>cache[k]??null,put:(k,v)=>cache[k]=v,remove:k=>delete cache[k]})},LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
 SpreadsheetApp:{create:()=>mk('S',[new Blad('x')]),openById:i=>SS[i],flush(){}},ContentService:{MimeType:{JSON:1},createTextOutput:t=>({t,setMimeType(){return this}})},
 Utilities:{DigestAlgorithm:{SHA_256:'sha256',MD5:'md5'},Charset:{UTF_8:1},getUuid:()=>crypto.randomUUID(),sleep(){},computeHmacSha256Signature:(t,k)=>[...crypto.createHmac('sha256',k).update(t).digest()].map(x=>x>127?x-256:x),base64EncodeWebSafe:b=>{if(b.some(x=>x>127||x<-128))throw Error('byte');return Buffer.from(b.map(x=>x&255)).toString('base64').replace(/\+/g,'-').replace(/\//g,'_')},computeDigest:(a,t)=>[...crypto.createHash(a).update(t).digest()].map(x=>x>127?x-256:x),base64Encode:b=>Buffer.from(b.map(x=>x&255)).toString('base64'),
  formatDate:(d,z,f)=>{if(f==='yyyy-MM-dd'&&NU)return NU;const p=Object.fromEntries(new Intl.DateTimeFormat('nl-NL',{timeZone:'Europe/Amsterdam',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(d).map(x=>[x.type,x.value]));return f==='yyyy-MM-dd'?`${p.year}-${p.month}-${p.day}`:`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}`}}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(R+'backend/Code.gs','utf8'),ctx);vm.runInContext('start()',ctx);{const oud=ctx.start.toString();const t0=Date.now();vm.runInContext('start()',ctx);console.log('start 2x, triggers',trig.length,Object.keys(prop).join())}
const F=new Blad('Formulierreacties 1');F.r=[['Tijdstempel','Voornaam','Achternaam','Geb'],[vm.runInContext("new Date('2026-12-05T00:16:28+01:00')",ctx),'Kind ','Een ','GEHEIM'],[vm.runInContext("new Date('2026-12-26T18:00:01+01:00')",ctx),'<b>Nieuw</b>','Kind','GEHEIM']];mk('F',[F]);
const ins=SS.S.getSheetByName('Instellingen');ins.r[1][1]='F';const D=SS.S.getSheetByName('Data');
const zaad=JSON.parse(fs.readFileSync(path.join(__dirname,'zaad.json')));for(const k in zaad)D.r.push([k,JSON.stringify(zaad[k])]);
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
let traag=0,stuk=false;
http.createServer((q,s)=>{let b='';q.on('data',x=>b+=x).on('end',()=>{
 if(q.url==='/api')return setTimeout(()=>{if(stuk){s.writeHead(500);return s.end('x')}s.end(ctx.doPost({postData:{contents:b}}).t)},traag);
 if(q.url==='/test'){const o=JSON.parse(b||'{}');if('nu'in o)NU=o.nu;if('alles'in o)(ins.r[3]??=[])[1]=o.alles;if('antw'in o)antw=o.antw;if(o.dag){push.length=0;const t=Date.now();ctx.stuurMeldingen();return s.end(JSON.stringify({push,ms:Date.now()-t,rijen:SS.S.getSheetByName('Meldingen').r.filter(Boolean)}))}if('stuk'in o)stuk=o.stuk;if(o.code)ins.r[0][1]=o.code;return s.end(JSON.stringify({code:ins.r[0][1],rijen:D.r.filter(r=>r&&r[0]).map(r=>r)}))}
 let f=q.url.split('?')[0];if(f==='/')f='/index.html';if(f==='/config.js'){s.setHeader('content-type','text/javascript');return s.end("window.KAMP_API='/api'")}
 try{s.setHeader('content-type',T[path.extname(f)]||'text/plain');s.end(fs.readFileSync(R+f))}catch{s.writeHead(404);s.end()}})}).listen(8124);
