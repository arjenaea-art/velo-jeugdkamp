/* De teksten van Pluim, de shuttle die je aan je taken herinnert. Wordt gebruikt door de app en door de meldingen (sw.js).
   {n} = naam, {t} = taak, {w} = van wie de taak is, {a} = aantal. Eerst de kop, dan de tekst. Aanvullen mag: hoe meer, hoe minder vaak dezelfde. */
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
  /* voor wie alle taken in de gaten houdt */
  ander3:[
    ['Spionnenbericht 🕵️','“{t}” van {w} moet over 3 dagen af. Jij weet dit niet van mij.'],
    ['Nog 3 dagen voor {w} 👀','“{t}” staat nog open. Ik kijk mee. Jij nu ook, {n}.'],
    ['Even klikken, {n} 🤫','“{t}” is nog niet af. Nog 3 dagen. Vraag maar aan {w}.'],
    ['Bericht voor kampbaas {n} 📋','“{t}” van {w}: nog 3 dagen. Een vriendelijk appje mag.'],
    ['Niet jouw taak, wel jouw kamp','“{t}” ligt bij {w}. Nog 3 dagen.'],
    ['Het vuur wacht op {w} 🔥','“{t}” moet er over 3 dagen op. Blaas jij even mee, {n}?'],
    ['Coach {n}, time-out! 🏸','Nog 3 dagen voor “{t}” van {w}. Peptalk nodig?']],
  ander1:[
    ['Morgen al, en niet voor jou 🚨','“{t}” van {w} moet morgen af. Tijd voor een appje, {n}.'],
    ['{n}, pak de megafoon 📣','“{t}” moet morgen af. Roep richting {w}.'],
    ['Matchpoint voor {w} 🏸','“{t}” moet morgen klaar zijn. Jij bent de coach, {n}.'],
    ['Ik sta op de stoep bij {w}','“{t}” moet morgen af. Kom je ook, {n}? Ik heb twee slaapzakken. ⛺'],
    ['Kampbaas-alarm ⏰','“{t}” van {w} staat nog open. Morgen is de deadline.'],
    ['Ik noem geen namen, {n}','Maar “{t}” moet morgen af en het rijmt op {w}.'],
    ['Ik ben niet boos op {w}','Teleurgesteld ook niet. Nog niet. “{t}” moet morgen af.']],
  niemand3:[
    ['Deze is van niemand, {n} 👻','“{t}” moet over 3 dagen af en heeft nog geen naam. Wie krijgt hem?'],
    ['Gratis af te halen 🎁','“{t}”. Zo goed als nieuw, nog van niemand. Nog 3 dagen.'],
    ['Vrijwilliger gezocht 🙋','“{t}” moet over 3 dagen af. Ik zou het doen, maar ik heb geen armen.']],
  niemand1:[
    ['Morgen! En van niemand 🚨','“{t}” moet morgen af en heeft nog geen naam. Dat wordt dan jij, {n}.'],
    ['Stilte op de baan 🦗','“{t}” moet morgen af en niemand heeft hem. {n}?'],
    ['Wie niet kiest, is gekozen','“{t}” moet morgen af en is van niemand. Gefeliciteerd, {n}.']],
  meer:[
    ['{n}, ik heb een lijstje 📋',''],
    ['Het zijn er {a}, {n} 👀',''],
    ['Ga even zitten, {n}',''],
    ['{a} blokken hout voor het vuur 🔥','']],
  proef:[['Hoi {n}, ik ben Pluim 🏸','Ik meld me 3 dagen en 1 dag voor je deadlines. Negeren mag. Ik onthoud alles.']],
  proefalles:[['Hoi kampbaas {n}, ik ben Pluim 🏸','Ik meld me 3 dagen en 1 dag voor elke deadline, ook die van de rest. Niemand ontsnapt.']],
  stil:[['Ik wilde iets zeggen 🪶','Maar ik kom er niet op. Kijk even in de app of er een deadline aankomt.']]
};
/* geeft een lijst berichten: tot 3 taken elk een eigen melding, daarboven één melding met een lijstje */
function pluimBerichten(j){
  const kies=(l,s)=>{let h=2166136261;for(const c of s){h^=c.codePointAt(0);h=Math.imul(h,16777619)}h^=h>>>15;return l[(h>>>0)%l.length]};
  const n=j?.naam||'jij',en=l=>l.length>1?l.slice(0,-1).join(', ')+' en '+l[l.length-1]:l[0]||'niemand';
  const maak=(p,mood,o={})=>{const[kop,tekst]=p.map(x=>x.replace(/\{([ntwa])\}/g,(_,k)=>({n,t:o.titel,w:en(o.wie||[]),a:o.aantal})[k]??''));return{kop,tekst,mood,taak:o.id||''}};
  if(j?.soort==='proef')return[maak(PLUIM[j.alles?'proefalles':'proef'][0],'blij')];
  const T=j?.taken||[];if(!T.length)return[maak(PLUIM.stil[0],'blij')];
  const mood=t=>t.over===1?'streng':'blij',SOORT={eigen:['drie','morgen'],samen:['samen3','samen1'],ander:['ander3','ander1'],niemand:['niemand3','niemand1']};
  if(T.length<=3)return T.map(t=>maak(kies(PLUIM[(SOORT[t.van]||SOORT.eigen)[t.over===1?1:0]],n+t.id+t.over),mood(t),t));
  const r=T.slice(0,10).map(t=>`${t.over===1?'Morgen':'3 dagen'}: ${t.titel}${j.alles?` (${t.van==='niemand'?'nog niemand':en(t.wie||[])})`:''}`);if(T.length>10)r.push(`En nog ${T.length-10}.`);
  return[{...maak(kies(PLUIM.meer,n+j.dag),mood(T[0]),{aantal:T.length}),tekst:r.join('\n')}]
}
