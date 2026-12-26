/* De teksten van Pluim, de shuttle die je aan je taken herinnert. Wordt gebruikt door de app en door de meldingen (sw.js).
   {n} = naam, {t} = taak. Eerst de kop, dan de tekst. Aanvullen mag: hoe meer, hoe minder vaak dezelfde. */
const PLUIM={
  drie:[
    ['{n}, nog 3 dagen 👀','“{t}” wacht op je. Ik ook. Ik knipper niet.'],
    ['Het vuur heeft honger 🔥','Het lust wel een “{t}”. Nog 3 dagen, {n}.'],
    ['Dit is de vriendelijke melding 🏸','Nog 3 dagen voor “{t}”. De volgende is minder vriendelijk.'],
    ['Ik heb je naam geoefend','{n}. {n}. {n}. Zo, en nu “{t}”. Nog 3 dagen.'],
    ['Nog 72 uur, {n} ⏳','Eén uurtje “{t}”, dan 71 uur opscheppen dat het klaar is.'],
    ['Psst, {n} 🤫','“{t}” moet over 3 dagen af. Ik zeg het nu zacht. Dat blijft niet zo.'],
    ['Jouw service, {n} 🏸','“{t}” ligt klaar. Nog 3 dagen om hem over het net te krijgen.'],
    ['Goed nieuws en slecht nieuws','Goed: je hebt nog 3 dagen. Slecht: “{t}” doet zichzelf niet.'],
    ['Ken je deze nog, {n}?','“{t}”. Jij ging dat doen. Nog 3 dagen.'],
    ['Ik heb een agenda gekocht 📅','Er staat één ding in: “{t}”, over 3 dagen. Met jouw naam erbij, {n}.'],
    ['Even warmlopen, {n}','Nog 3 dagen voor “{t}”. Dit was de warming-up.'],
    ['Een shuttle vergeet niets 🪶','“{t}”, over 3 dagen. Ik zou het zelf doen, maar ik heb geen armen.']],
  morgen:[
    ['MORGEN, {n} 🚨','“{t}” moet morgen af. Ik heb niet geslapen.'],
    ['Matchpoint, {n} 🏸','“{t}” moet morgen klaar zijn. Niet in het net slaan.'],
    ['Ik sta voor je deur','Morgen moet “{t}” af. Ik heb een slaapzak bij me. ⛺'],
    ['Geen druk, {n}','Grapje. Heel veel druk. “{t}” moet morgen klaar zijn.'],
    ['Het kampvuur gaat bijna uit 🔥','En iedereen weet van wie “{t}” was, {n}.'],
    ['Ik ben niet boos, {n}','Ik ben een shuttle. Maar “{t}” moet morgen wel af.'],
    ['Laatste kans op een pluim 🪶','Rond “{t}” voor morgen af, dan krijg je er een. Van mij.'],
    ['{n}, we moeten praten','Over “{t}”. Morgen is de deadline. Ik heb thee gezet. ☕'],
    ['Dit is de minder vriendelijke melding','“{t}”. Morgen. {n}. Hup.'],
    ['Zelfs de marshmallows zijn klaar','Alleen “{t}” nog niet. Morgen is de deadline, {n}.'],
    ['Ik tel tot morgen, {n}','“{t}”. Eén… twee… ik kan niet zo goed tellen. Schiet op.'],
    ['Niet schrikken 👻','Wel een beetje. “{t}” moet morgen af, {n}.']],
  samen3:[
    ['Deze is van iedereen','Dus ook van jou, {n}. “{t}” moet over 3 dagen af.'],
    ['Iedereen kijkt naar elkaar 👀','Begin jij aan “{t}”, {n}? Nog 3 dagen.'],
    ['Teamsport, {n} 🏸','“{t}” doen we samen. Nog 3 dagen, en ja, jij bent ook team.']],
  samen1:[
    ['Iedereen dacht dat iemand het deed','“{t}” moet morgen af. Ben jij iemand, {n}?'],
    ['Morgen, allemaal! 🚨','“{t}” is van iedereen. Dus niet van niemand.'],
    ['Groepsopdracht-alarm ⏰','“{t}” moet morgen af. Wees niet degene die alleen het voorblad deed, {n}.']],
  meer:[
    ['{n}, ik heb een lijstje 📋',''],
    ['Het zijn er {a}, {n} 👀',''],
    ['Ga even zitten, {n}',''],
    ['{a} blokken hout voor het vuur 🔥','']],
  proef:[['Hoi {n}, ik ben Pluim 🏸','Ik meld me 3 dagen en 1 dag voor je deadlines. Negeren mag. Ik onthoud alles.']],
  stil:[['Ik wilde iets zeggen 🪶','Maar ik kom er niet op. Kijk even in de app of er een deadline aankomt.']]
};
function pluimTekst(j){
  const kies=(l,s)=>{let h=2166136261;for(const c of s){h^=c.codePointAt(0);h=Math.imul(h,16777619)}h^=h>>>15;return l[(h>>>0)%l.length]};
  const n=j?.naam||'jij',vul=(p,t='',a='')=>p.map(x=>x.replaceAll('{n}',()=>n).replaceAll('{t}',()=>t).replaceAll('{a}',()=>a));
  const maak=(p,mood,taak='')=>({kop:p[0],tekst:p[1],mood,taak});
  if(j?.soort==='proef')return maak(vul(PLUIM.proef[0]),'blij');
  const T=j?.taken||[];if(!T.length)return maak(vul(PLUIM.stil[0]),'blij');
  const morgen=T.some(t=>t.over===1),mood=morgen?'streng':'blij';
  if(T.length===1){const t=T[0];return maak(vul(kies(t.samen?(t.over===1?PLUIM.samen1:PLUIM.samen3):(t.over===1?PLUIM.morgen:PLUIM.drie),n+t.id+t.over),t.titel),mood,t.id)}
  const r=T.slice(0,4).map(t=>`${t.over===1?'Morgen':'Over 3 dagen'}: ${t.titel}`);if(T.length>4)r.push(`En nog ${T.length-4}.`);
  return{...maak(vul(kies(PLUIM.meer,n+j.dag),'',T.length),mood),tekst:r.join('\n')}
}
