import type { Flashcard } from "./flashcards-catalog";
import type { Language } from "./i18n";
import { display, displayRun, key, spell, mod, type Pitch } from "./flashcard-curriculum-tools";

export type CardCopy = Pick<Flashcard, "term" | "definition" | "example">;
type Foreign = Exclude<Language,"lv">;
const c=(term:string,definition:string,example:string):CardCopy=>({term,definition,example});
const dual=(lang:Foreign,en:CardCopy,ru:CardCopy)=>lang==="en"?en:ru;
const note=(id:string)=>key(id[0].toUpperCase(),id.slice(1).split("").reduce((n,s)=>n+(s==="s"?1:-1),0));
const scale=(root:Pitch,pattern:number[])=>pattern.map((n,i)=>spell(root,i,n));
const major=[0,2,4,5,7,9,11,12],natural=[0,2,3,5,7,8,10,12],harmonic=[0,2,3,5,7,8,11,12],melodic=[0,2,3,5,7,9,11,12];
const chord=(root:Pitch,pattern:number[])=>pattern.map((n,i)=>spell(root,i*2,n));
const d=display;
const run=displayRun;
const intervals:Record<string,[string,string,number,number]>={
 t1:["perfect unison","чистая прима",1,0],m2:["minor second","малая секунда",2,1],l2:["major second","большая секунда",2,2],
 m3:["minor third","малая терция",3,3],l3:["major third","большая терция",3,4],pm4:["diminished fourth","уменьшённая кварта",4,4],
 t4:["perfect fourth","чистая кварта",4,5],pl4:["augmented fourth","увеличенная кварта",4,6],pm5:["diminished fifth","уменьшённая квинта",5,6],
 t5:["perfect fifth","чистая квинта",5,7],m6:["minor sixth","малая секста",6,8],l6:["major sixth","большая секста",6,9],
 m7:["minor seventh","малая септима",7,10],l7:["major seventh","большая септима",7,11],t8:["perfect octave","чистая октава",8,12],
};
const noteValues:Record<number,[string,string,string]>={
 1:["thirty-second note","тридцать вторая нота","1/32"],2:["sixteenth note","шестнадцатая нота","1/16"],3:["dotted sixteenth note","шестнадцатая нота с точкой","3/32"],
 4:["eighth note","восьмая нота","1/8"],6:["dotted eighth note","восьмая нота с точкой","3/16"],8:["quarter note","четвертная нота","1/4"],12:["dotted quarter note","четвертная нота с точкой","3/8"],
 16:["half note","половинная нота","1/2"],24:["dotted half note","половинная нота с точкой","3/4"],32:["whole note","целая нота","1"],48:["dotted whole note","целая нота с точкой","3/2"],64:["double whole note","бревис","2"]
};
const qualities:Record<string,[string,string,string,string,number[]]>={
 major:["major triad","мажорное трезвучие","major third and perfect fifth","большая терция и чистая квинта",[0,4,7]],
 minor:["minor triad","минорное трезвучие","minor third and perfect fifth","малая терция и чистая квинта",[0,3,7]],
 dim:["diminished triad","уменьшённое трезвучие","minor third and diminished fifth","малая терция и уменьшённая квинта",[0,3,6]],
 aug:["augmented triad","увеличенное трезвучие","major third and augmented fifth","большая терция и увеличенная квинта",[0,4,8]],
 maj7:["major seventh chord","большой мажорный септаккорд","major triad with a major seventh","мажорное трезвучие с большой септимой",[0,4,7,11]],
 dom7:["dominant-type seventh chord","малый мажорный септаккорд","major triad with a minor seventh","мажорное трезвучие с малой септимой",[0,4,7,10]],
 min7:["minor seventh chord","малый минорный септаккорд","minor triad with a minor seventh","минорное трезвучие с малой септимой",[0,3,7,10]],
 dim7:["fully diminished seventh chord","уменьшённый септаккорд","diminished triad with a diminished seventh","уменьшённое трезвучие с уменьшённой септимой",[0,3,6,9]]
};
const frac=(n:number)=>n%1? (n*2)+"/64":n+"/32";
const num=(n:number,lang:Foreign)=>String(Math.round(n*1000)/1000).replace(".",lang==="ru"?",":".");
const semis=(n:number)=>n===1?"полутон":n>=2&&n<=4?"полутона":"полутонов";
const degrees=(n:number)=>n===1?"ступень":n>=2&&n<=4?"ступени":"ступеней";
const article=(s:string)=>/^[aeiou]/i.test(s)?"an":"a";
const ordinal=(n:number)=>n===1?"first":n===2?"second":n===3?"third":n===4?"fourth":n===5?"fifth":String(n);
const ruord=(n:number)=>n===1?"первой":n===2?"второй":n===3?"третьей":n===4?"четвёртой":"пятой";
export function generatedCardCopy(card:Flashcard,lang:Foreign):CardCopy|undefined {
 const id=card.id.replace(/^curr-/,""); if(!card.id.startsWith("curr-"))return;
 let m:RegExpMatchArray|null;
 if((m=id.match(/^staff-(treble|bass|alto|tenor)-(below\d+|\d+)$/))){
  const names:Record<string,[string,string,number,string,string]>={treble:["treble clef","скрипичном ключе",30,"G of the first octave is on the second line","соль первой октавы находится на второй линейке"],bass:["bass clef","басовом ключе",18,"F of the small octave is on the fourth line","фа малой октавы находится на четвёртой линейке"],alto:["alto clef","альтовом ключе",24,"C of the first octave is on the third line","до первой октавы находится на третьей линейке"],tenor:["tenor clef","теноровом ключе",22,"C of the first octave is on the fourth line","до первой октавы находится на четвёртой линейке"]};
  const [en,ru,bottom,eref,rref]=names[m[1]],pos=m[2].startsWith("below")?-Number(m[2].slice(5)):Number(m[2]),idx=bottom+pos,oct=Math.floor(idx/7),pitch=mod(idx,7);
  const eo=["sub-contra octave","contra octave","great octave","small octave","first octave","second octave","third octave"][oct],ro=["субконтроктавы","контроктавы","большой октавы","малой октавы","первой октавы","второй октавы","третьей октавы"][oct];
  const sol=["do","re","mi","fa","sol","la","si"][pitch],rus=["до","ре","ми","фа","соль","ля","си"][pitch],letter=["C","D","E","F","G","A","H"][pitch]+oct;
  const ep=pos===-4?"on the second ledger line below the staff":pos===-2?"on the first ledger line below the staff":pos===-1?"just below the first line":pos===9?"just above the fifth line":pos===10?"on the first ledger line above the staff":pos%2===0?"on the "+ordinal(pos/2+1)+" line from the bottom":"in the "+ordinal((pos+1)/2)+" space from the bottom";
  const rp=pos===-4?"на второй добавочной линейке снизу":pos===-2?"на первой добавочной линейке снизу":pos===-1?"сразу под первой линейкой":pos===9?"сразу над пятой линейкой":pos===10?"на первой добавочной линейке сверху":pos%2===0?"на "+ruord(pos/2+1)+" линейке снизу":"в "+(["","первом","втором","третьем","четвёртом"][(pos+1)/2])+" промежутке снизу";
  return dual(lang,c("Which natural note is "+ep+" in the "+en+"?",sol[0].toUpperCase()+sol.slice(1)+" of the "+eo+" ("+letter+").","Reference: "+eref+"; every adjacent line or space moves by one diatonic step."),c("Какая нота без знаков альтерации находится "+rp+" в "+ru+"?",rus[0].toUpperCase()+rus.slice(1)+" "+ro+" ("+letter+").","Ориентир: "+rref+"; переход на соседнюю линейку или в промежуток меняет название звука на одну ступень."));
 }
 if((m=id.match(/^fill-(\d+)-(\d+)-(\d+)$/))){
  const [a,b,n]=m.slice(1).map(Number),total=a*32/b,left=total-n,parts:number[]=[];let rem=left;
  for(const k of [48,32,24,16,12,8,6,4,3,2,1])while(rem>=k){parts.push(k);rem-=k}
  return dual(lang,c("What single note duration is missing from this "+a+"/"+b+" bar? It already contains: "+parts.map(k=>noteValues[k][0]).join(" + ")+".","Missing: "+noteValues[n][0]+", lasting "+noteValues[n][2]+" of a whole note.","Counting in 1/32 units, the complete bar is "+total+"; the given sum is "+left+"."),c("Какой одной длительности не хватает в такте "+a+"/"+b+"? Уже записаны: "+parts.map(k=>noteValues[k][1]).join(" + ")+".","Не хватает длительности "+noteValues[n][2]+" целой ноты: "+noteValues[n][1]+".","В единицах по 1/32 полный такт содержит "+total+", сумма данных длительностей — "+left+"."));
 }
 if((m=id.match(/^timing-(\d+)-(\d+)$/))){
  const [bpm,n]=m.slice(1).map(Number);
  return dual(lang,c("The metronome marks ♩ = "+bpm+". How many seconds "+(n===1?"does one quarter-note beat last":"do "+n+" quarter-note beats last")+" at this constant tempo?","About "+num(60*n/bpm,lang)+" s.","One quarter-note beat lasts 60 ÷ "+bpm+" seconds; multiply by "+n+"."),c("Метроном показывает ♩ = "+bpm+". Сколько секунд "+(n===1?"длится одна четвертная доля":"длятся "+n+" четвертные доли")+" в этом неизменном темпе?","Примерно "+num(60*n/bpm,lang)+" с.","Длительность одной четвертной доли: 60 ÷ "+bpm+" с; умножь на "+n+"."));
 }
 if((m=id.match(/^dotted-(\d+)-([0-3])$/))){
  const [n,k]=m.slice(1).map(Number),[en,ru]=noteValues[n],small=noteValues[n/2];
  if(k===0)return dual(lang,c("Two tied notes of the same pitch last "+article(en)+" "+en+" plus "+article(small[0])+" "+small[0]+". How can the same total length be written as one note, where rhythmic grouping permits?",article(en)[0].toUpperCase()+article(en).slice(1)+" "+en+" with one dot.","A dot adds exactly half the original value. The notation may depend on the position in the bar."),c("Две связанные лигой ноты одной высоты: "+ru+" и "+small[1]+". Как записать ту же общую длительность одной нотой, если позволяет группировка?",ru[0].toUpperCase()+ru.slice(1)+" с одной точкой.","Точка прибавляет половину исходной длительности. Запись может зависеть от места в такте."));
  if(k===3)return dual(lang,c("How much extra duration is added by a second dot to a dotted "+en+"?",frac(n/4)+" of a whole note.","The second dot adds one quarter of the original undotted value, not another half."),c("На сколько увеличивается длительность, если к ноте «"+ru+"» с одной точкой добавить вторую?","На "+frac(n/4)+" целой ноты.","Вторая точка прибавляет четверть исходной длительности ноты, а не ещё половину."));
  const total=n*(k===1?1.5:1.75);
  const expr=k===1?n+" + "+n/2:n+" + "+n/2+" + "+n/4;
  return dual(lang,c("What is the duration of "+article(en)+" "+en+" with "+(k===1?"one dot":"two dots")+" if a whole note equals 32 units?",frac(total)+" of a whole note.","The total in 1/32 units is "+expr+"."),c("Какова длительность ноты «"+ru+"» с "+(k===1?"одной точкой":"двумя точками")+", если целая нота равна 32 единицам?",frac(total)+" целой ноты.","Сумма в единицах по 1/32: "+expr+"."));
 }
 if((m=id.match(/^interval-([a-h][sf]*)-([a-z]+\d+)$/))){
  const root=note(m[1]),[en,ru,size,s]=intervals[m[2]]??[];
  if(!en)return;
  const pair=d(root)+"–"+d(spell(root,size-1,s));
  return dual(lang,c("Name the written ascending interval "+pair+" (a simple interval, no larger than an octave).",en[0].toUpperCase()+en.slice(1)+" ("+m[2]+").","Count both endpoints: "+size+" note names and "+s+" semitone"+(s===1?"":"s")+"."),c("Назови восходящий интервал "+pair+" по нотной записи (простой, не больше октавы).",ru[0].toUpperCase()+ru.slice(1)+" ("+m[2]+").","Считая обе крайние ноты, получаем "+size+" "+degrees(size)+"; расстояние составляет "+s+" "+semis(s)+"."));
 }
 if((m=id.match(/^build-([a-h][sf]*)-([a-z]+\d+)-(up|down)$/))){
  const root=note(m[1]),[en,ru,size,s]=intervals[m[2]]??[];
  if(!en)return;
  const up=m[3]==="up",target=d(spell(root,(size-1)*(up?1:-1),s*(up?1:-1)));
  return dual(lang,c("From "+d(root)+", build "+(up?"an ascending":"a descending")+" "+en+" ("+m[2]+"). Name the other note.","The other note is "+target+".","Count "+size+" note names including both endpoints, then adjust the other note to a distance of "+s+" semitones."),c("От звука "+d(root)+" построй интервал «"+ru+"» ("+m[2]+") "+(up?"вверх":"вниз")+". Назови второй звук.","Второй звук — "+target+".","Сначала отсчитай "+size+" "+degrees(size)+" с обеими крайними нотами, затем подбери высоту второго звука на расстоянии "+s+" "+semis(s)+"."));
 }
 if((m=id.match(/^major-([a-h][sf]*)-(scale|signature|leading|relative|third-sixth|semitones)$/))){
  const root=note(m[1]),t=d(root),n=scale(root,major),f=m[2];
  if(f==="scale")return dual(lang,c("Write the ascending "+t+" major scale, including the upper tonic.",run(n)+".","Natural major step pattern in semitones: 2–2–1–2–2–2–1."),c("Запиши гамму "+t+" мажора вверх до верхней тоники.",run(n)+".","Строение натурального мажора в полутонах: 2–2–1–2–2–2–1."));
  if(f==="signature"){
   const signs=n.slice(0,7).filter(v=>v.accidental!==0),order=(signs[0]?.accidental??0)>0?[3,0,4,1,5,2,6]:[6,2,5,1,4,0,3],list=signs.sort((a,b)=>order.indexOf(a.letter)-order.indexOf(b.letter)).map(d).join(", ");
   return dual(lang,c("What is the key signature of "+t+" major?",list?"Key signature: "+list+".":"No key signature accidentals.","Key signatures ensure the natural major step pattern; write them in standard order."),c("Какие ключевые знаки в "+t+" мажоре?",list?"Ключевые знаки: "+list+".":"Ключевых знаков нет.","Ключевые знаки обеспечивают строение натурального мажора; записывай их в общепринятом порядке."));
  }
  if(f==="leading")return dual(lang,c("Name the leading tone of "+t+" major and its usual resolution direction.",d(n[6])+" normally rises to "+t+".","Degrees VII and I are a semitone apart."),c("Назови вводный тон "+t+" мажора и обычное направление его разрешения.",d(n[6])+" обычно разрешается вверх в "+t+".","VII и верхняя I ступени находятся на расстоянии полутона."));
  if(f==="relative")return dual(lang,c("Which relative natural minor has the same key signature as "+t+" major?",d(n[5])+" minor.","Start on degree VI of the major scale and use the same key signature."),c("Какой параллельный натуральный минор имеет те же ключевые знаки, что "+t+" мажор?",d(n[5])+" минор.","Начни с VI ступени мажора и сохрани те же ключевые знаки."));
  if(f==="third-sixth")return dual(lang,c("What are degrees III and VI of "+t+" major?","III: "+d(n[2])+"; VI: "+d(n[5])+".","Count the scale degrees upwards: "+run(n)+"."),c("Какие звуки соответствуют III и VI ступеням "+t+" мажора?","III: "+d(n[2])+"; VI: "+d(n[5])+".","Отсчитай ступени вверх в гамме "+run(n)+"."));
  return dual(lang,c("Between which adjacent notes of "+t+" major are the scale's semitones?",d(n[2])+"–"+d(n[3])+" and "+d(n[6])+"–"+d(n[7])+".","They occur between degrees III–IV and VII–I."),c("Между какими соседними звуками "+t+" мажора находятся полутоны?",d(n[2])+"–"+d(n[3])+" и "+d(n[6])+"–"+d(n[7])+".","Это III–IV и VII–I ступени."));
 }
 if((m=id.match(/^minor-([a-h][sf]*)-(natural|harmonic|melodic|leading-distance)$/))){
  const root=note(m[1]),t=d(root),n=scale(root,natural),h=scale(root,harmonic),mel=scale(root,melodic),f=m[2];
  if(f==="natural")return dual(lang,c("Write the ascending "+t+" natural minor scale to the octave.",run(n)+".","Natural minor semitone pattern: 2–1–2–2–1–2–2."),c("Запиши гамму натурального минора от "+t+" вверх до октавы.",run(n)+".","Строение натурального минора в полутонах: 2–1–2–2–1–2–2."));
  if(f==="harmonic")return dual(lang,c("Write the ascending "+t+" harmonic minor scale to the octave.",run(h)+".","Compared with natural minor, degree VII is raised: "+d(n[6])+" becomes "+d(h[6])+"."),c("Запиши гамму гармонического минора от "+t+" вверх до октавы.",run(h)+".","По сравнению с натуральным минором VII ступень повышается: "+d(n[6])+" становится "+d(h[6])+"."));
  if(f==="melodic")return dual(lang,c("Write the ascending "+t+" melodic minor scale in the classical tradition.",run(mel)+".","Compared with natural minor, raise degree VI to "+d(mel[5])+" and VII to "+d(mel[6])+". Traditionally the descending form uses natural minor."),c("Запиши гамму мелодического минора от "+t+" вверх в классической традиции.",run(mel)+".","По сравнению с натуральным минором повысь VI ступень до "+d(mel[5])+" и VII до "+d(mel[6])+". При движении вниз традиционно восстанавливается натуральный минор."));
  return dual(lang,c("Between which two notes of "+t+" harmonic minor is the augmented second?",d(h[5])+" and "+d(h[6])+".","From VI to raised VII there are three semitones and two note names."),c("Между какими звуками гармонического "+t+" минора образуется увеличенная секунда?",d(h[5])+" и "+d(h[6])+".","От VI до повышенной VII ступени — три полутона и два названия нот."));
 }
 if((m=id.match(/^build-chord-([a-h][sf]*)-(major|minor|dim|aug|maj7|dom7|min7|dim7)$/))){
  const root=note(m[1]),[en,ru,er,rr,pat]=qualities[m[2]],tones=run(chord(root,pat));
  return dual(lang,c("Build a "+en+" in root position from "+d(root)+"; name all notes.",tones+".","Structure above the root: "+er+". Spell the chord in thirds."),c("Построй от "+d(root)+" аккорд «"+ru+"» в основном виде. Назови все звуки.",tones+".","Строение от основного тона: "+rr+". Расположи названия нот по терциям."));
 }
 if((m=id.match(/^inversion-([a-h][sf]*)-(six|six-four|four-three|two)$/))){
  const inv:Record<string,[string,number,string,string]>={six:["major",1,"First inversion of a triad (6)","Секстаккорд (6)"],"six-four":["minor",2,"Second inversion of a triad (6/4)","Квартсекстаккорд (6/4)"],"four-three":["dom7",2,"Second inversion of a seventh chord (4/3)","Терцквартаккорд (4/3)"],two:["dom7",3,"Third inversion of a seventh chord (4/2)","Секундаккорд (2)"]};
  const [q,i,ea,ra]=inv[m[2]],[en,ru,,,pat]=qualities[q],root=note(m[1]),n=chord(root,pat),sorted=run([...n.slice(i),...n.slice(0,i)]),bass=d(n[i]);
  return dual(lang,c("Which inversion of the "+en+" built on "+d(root)+" has "+bass+" in the bass?",ea+".","The bass is the chord's "+["root","third","fifth","seventh"][i]+"; one voicing from the bass is "+sorted+"."),c("Какое обращение аккорда «"+ru+"» от "+d(root)+" получается при басе "+bass+"?",ra+".","В басу находится "+["основной тон","терция","квинта","септима"][i]+" аккорда; один из вариантов расположения снизу: "+sorted+"."));
 }
 if((m=id.match(/^function-([a-h][sf]*)-(tonic1|subdom|dominant7|dominant43)$/))){
  const root=note(m[1]),t=d(root),n=scale(root,major),dom=chord(n[4],[0,4,7,10]),f=m[2];
  if(f==="tonic1")return dual(lang,c("In "+t+" major, which note is in the bass of the first-inversion tonic triad, and what is its function?",d(n[2])+" is in the bass; tonic in first inversion (T6).","Root-position triad: "+run([n[0],n[2],n[4]])+"."),c("Какой звук в басу трезвучия I ступени "+t+" мажора в первом обращении и какова его функция?","В басу "+d(n[2])+"; тоника в первом обращении (T6).","Основной вид трезвучия: "+run([n[0],n[2],n[4]])+"."));
  if(f==="subdom")return dual(lang,c("Which notes form the root-position subdominant triad in "+t+" major?",run([n[3],n[5],n[7]])+".","Stack thirds above degree IV: IV–VI–I."),c("Какие звуки образуют субдоминантовое трезвучие "+t+" мажора в основном виде?",run([n[3],n[5],n[7]])+".","Построй терции над IV ступенью: IV–VI–I."));
  if(f==="dominant7")return dual(lang,c("Arrange the notes of V7 (D7) in "+t+" major in thirds above its root.",run(dom)+".","Stack scale degrees V, VII, II and IV."),c("Запиши звуки D7 "+t+" мажора по терциям от основного тона вверх.",run(dom)+".","Последовательно расположи V, VII, II и IV ступени."));
  return dual(lang,c("In "+t+" major, the dominant seventh chord has "+d(dom[2])+" in the bass. Which inversion is it?","Second inversion (V4/3, or D43).",d(dom[2])+" is the fifth of the dominant seventh chord and degree II in this key."),c("В "+t+" мажоре в басу D7 находится "+d(dom[2])+". Какое обозначение обращения следует использовать?","D43 — доминантовый терцквартаккорд.",d(dom[2])+" — квинта доминантсептаккорда, II ступень данной тональности."));
 }
 if((m=id.match(/^resolve-([a-h][sf]*)-dominant$/))){
  const root=note(m[1]),t=d(root),n=scale(root,major),dom=chord(n[4],[0,4,7,10]);
  return dual(lang,c("In "+t+" major, how do the third "+d(dom[1])+" and seventh "+d(dom[3])+" of V7 usually resolve to the tonic?",d(dom[1])+" → "+t+" upwards; "+d(dom[3])+" → "+d(n[2])+" downwards.","The leading tone (VII) tends towards I; the dominant seventh (IV) resolves to III."),c("Как обычно разрешаются терция "+d(dom[1])+" и септима "+d(dom[3])+" доминантсептаккорда в тонику "+t+" мажора?",d(dom[1])+" → "+t+" вверх; "+d(dom[3])+" → "+d(n[2])+" вниз.","Вводный тон (VII) тяготеет к I, а септима доминанты (IV) разрешается в III."));
 }
 if((m=id.match(/^cadence-([a-h][sf]*)-dominant-to-tonic$/))){
  const root=note(m[1]),t=d(root),n=scale(root,major);
  return dual(lang,c("A phrase in "+t+" major ends with a "+d(n[4])+" major triad followed by a "+t+" major triad. What is the harmonic progression?","V–I (D–T): the basic progression of an authentic cadence.","The precise cadence category also depends on inversion, soprano and formal context."),c("Фраза в "+t+" мажоре заканчивается трезвучиями "+d(n[4])+" мажора и "+t+" мажора. Какова гармоническая последовательность?","D–T (V–I): основа автентической каденции.","Точный вид каденции зависит также от обращений, сопрано и формального контекста."));
 }
 if((m=id.match(/^minor-func-([a-h][sf]*)-(fourth|v7|leadingtriad|dominant-diff)$/))){
  const root=note(m[1]),t=d(root),n=scale(root,harmonic),low=scale(root,natural),f=m[2];
  if(f==="fourth")return dual(lang,c("What notes form the minor subdominant triad (s) in "+t+" minor?",run([n[3],n[5],n[7]])+".","The IV–VI–I triad in natural and harmonic minor is minor."),c("Какие звуки входят в минорное субдоминантовое трезвучие (s) в "+t+" миноре?",run([n[3],n[5],n[7]])+".","Трезвучие IV–VI–I в натуральном и гармоническом миноре минорное."));
  if(f==="v7")return dual(lang,c("Name the notes of the dominant seventh chord in "+t+" harmonic minor.",run([n[4],n[6],n[1],n[3]])+".","To obtain a major third above degree V, degree VII is raised from "+d(low[6])+" to "+d(n[6])+"."),c("Назови звуки D7 в гармоническом "+t+" миноре.",run([n[4],n[6],n[1],n[3]])+".","Чтобы над V ступенью получилась большая терция, VII ступень повышается с "+d(low[6])+" до "+d(n[6])+"."));
  if(f==="leadingtriad")return dual(lang,c("Which notes form the leading-tone triad (VII) in "+t+" harmonic minor?",run([n[6],n[1],n[3]])+"; a diminished triad.","Two minor thirds form a diminished fifth between the root and fifth."),c("Какие звуки образуют трезвучие VII ступени в гармоническом "+t+" миноре?",run([n[6],n[1],n[3]])+"; уменьшённое трезвучие.","Две малые терции образуют уменьшённую квинту между основным тоном и квинтой."));
  return dual(lang,c("Which note changes in the dominant triad when moving from "+t+" natural minor to harmonic minor?",d(low[6])+" becomes "+d(n[6])+"; the chord's third changes.","In natural minor the V triad is "+run([low[4],low[6],low[1]])+"; in harmonic minor it is "+run([n[4],n[6],n[1]])+"."),c("Какой звук меняется в трезвучии V ступени при переходе из натурального "+t+" минора в гармонический?",d(low[6])+" становится "+d(n[6])+"; меняется терция аккорда.","В натуральном миноре трезвучие V: "+run([low[4],low[6],low[1]])+"; в гармоническом: "+run([n[4],n[6],n[1]])+"."));
 }
 if((m=id.match(/^transpose-(bb-trumpet|alto-sax|f-horn|piccolo)-([a-h][sf]*)(\d)$/))){
  const inst:Record<string,[string,string,number,number,string,string]>={"bb-trumpet":["B-flat trumpet in standard treble-clef notation","труба си-бемоль в обычной записи в скрипичном ключе",-1,-2,"a major second lower","на большую секунду ниже"],"alto-sax":["E-flat alto saxophone in standard transposing notation","альт-саксофон ми-бемоль в обычной транспонированной записи",-5,-9,"a major sixth lower","на большую сексту ниже"],"f-horn":["F horn in standard transposing treble-clef notation","валторна фа в обычной транспонированной записи в скрипичном ключе",-4,-7,"a perfect fifth lower","на чистую квинту ниже"],piccolo:["piccolo in standard notation","флейта-пикколо в обычной записи",7,12,"an octave higher","на октаву выше"]};
  const [en,ru,step,semitone,er,rr]=inst[m[1]],root=note(m[2]),o=Number(m[3]),target=d(spell(root,step,semitone))+(o+Math.floor((root.letter+step)/7));
  return dual(lang,c("What concert pitch sounds on "+en+" when "+d(root)+o+" is written? C4 is middle C.","Concert pitch: "+target+".","The instrument sounds "+er+" than written."),c("Какой концертный звук соответствует следующей записи: "+ru+", нота "+d(root)+o+"? C4 — до первой октавы.","Звучит "+target+".","В этой записи инструмент звучит "+rr+" записанной ноты."));
 }
}
