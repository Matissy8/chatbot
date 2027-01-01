import type { Lesson, Question, Tone } from "./learning-path-lessons";

type Factory=(id:string,skill:string,variant:number)=>Question;
const mk=(id:string,skill:string,prompt:string,answer:string,wrong:string[],feedback:string,audio?:Tone[]):Question=>({id,skill,prompt,answer,options:[answer,...wrong],feedback,...(audio?{audio}:{})});
function lesson(theory:string[], factories:[string,Factory][]):Lesson {
  const phase=(prefix:string,variant:number)=>factories.map(([skill,f],i)=>f(prefix+(i+1),skill,variant));
  return {theory,practice:phase("p",0),check:phase("c",1),retry:phase("r",2)};
}
const seq=(notes:number[],base=0,spacing=.45):Tone[]=>notes.map((midi,i)=>({midi,at:base+i*spacing,duration:.3}));
function compareMelody(patterns:number[][],deltas:number[]):Factory {
  return (id,skill,v)=>{ const a=patterns[v];const b=[...a];if(deltas[v]!==0)b[1]+=deltas[v];const same=deltas[v]===0;
    return mk(id,skill,"Noklausies divas īsas skaņu virknes. Vai otrajai ir tieši tādi paši skaņu augstumi tādā pašā secībā?",same?"Jā":"Nē",[same?"Nē":"Jā"],
      same?"Abu virkņu skaņu augstumi un secība ir vienādi.":"Otrās virknes vidējā skaņa atšķiras no pirmās virknes vidējās skaņas.",[...seq(a),...seq(b,1.9)]);};
}
function compareRhythm(aList:number[][],bList:number[][]):Factory {
  return (id,skill,v)=>{const a=aList[v],b=bList[v],same=a.every((t,i)=>t===b[i]);
    return mk(id,skill,"Noklausies divas sitienu grupas. Vai sitieni atkārtojas tieši tādā pašā ritmā?",same?"Jā":"Nē",[same?"Nē":"Jā"],same?"Abās grupās sitienu laiki ir vienādi.":"Vismaz viena sitiena laiks otrajā grupā atšķiras.",[...a.map(at=>({midi:76,at,duration:.12})),...b.map(at=>({midi:76,at:2.4+at,duration:.12}))]);};
}
function meter(n:number,tempos:number[]):Factory {
  return (id,skill,v)=>{const beat=tempos[v];return mk(id,skill,"Augstākā skaņa apzīmē takts sākumu. Cik pulsa sitienu ir taktī?",String(n),[2,3,4,5].filter(x=>x!==n).map(String),"Skaiti uzsvērto sākuma skaņu un visus sitienus pirms nākamās sākuma skaņas.",Array.from({length:n*2+1},(_,i)=>({midi:i%n===0?84:72,at:i*beat,duration:.12})));};
}
const stepLabels=["Solis uz augšu","Solis uz leju","Lēciens uz augšu","Lēciens uz leju","Tā pati skaņa"];
function step(pairs:[number,number][]):Factory {
  return (id,skill,v)=>{const [a,b]=pairs[v],d=b-a;const answer=d===0?stepLabels[4]:d>0?(d<=2?stepLabels[0]:stepLabels[2]):(d>=-2?stepLabels[1]:stepLabels[3]);return mk(id,skill,"Kā mainās skaņas augstums?",answer,stepLabels.filter(x=>x!==answer),d===0?"Augstums nemainās.":Math.abs(d)<=2?"Starp blakus pamatskaņām virzāmies pa soli.":"Izlaižot vienu vai vairākas pamatskaņas, veidojas lēciens.",seq([a,b]));};
}
const majors=[0,2,4,5,7,9,11];
function degree(deg:number,roots:number[]):Factory {
  return (id,skill,v)=>{const root=roots[v];const scale=[...majors,12].map(n=>root+n);
    return mk(id,skill,"Noklausies mažora gammu, tad vienu skaņu. Kura ir pēdējās skaņas pakāpe?",String(deg),["1","2","3","4","5","6","7"].filter(x=>Number(x)!==deg),"Pakāpes skaita no tonikas augšup; noskaitot "+deg+". pakāpi, iegūst šo skaņu.",[...seq(scale,0,.32),...seq([root+majors[deg-1]],3.35,.4)]);};
}
function beatPattern(patterns:number[][]):Factory {
  return (id,skill,v)=>{const beats=patterns[v];const labels=(x:number)=>x===.5?"♪ (astotdaļnots)":x===1?"♩ (ceturtdaļnots)":x===1.5?"♩. (punktēta ceturtdaļnots)":x===2?"𝅗𝅥 (pusnots)":"?";
    const format=(values:number[])=>values.map(labels).join(" + ");const right=format(beats);const beat=.54;let time=0;
    const audio=beats.map(n=>{const t={midi:72,at:time,duration:n*beat*.86};time+=n*beat;return t;});
    const units=beats.reduce((sum,n)=>sum+Math.round(n*2),0);
    const candidates:number[][]=[];
    function enumerate(remaining:number,parts:number[]):void {
      if(remaining===0){if(parts.length>=2&&parts.length<=6)candidates.push(parts.map(n=>n/2));return;}
      if(parts.length>=6)return;
      for(const value of [1,2,3,4]) if(value<=remaining)enumerate(remaining-value,[...parts,value]);
    }
    enumerate(units,[]);
    const distractors=candidates.filter(values=>format(values)!==right).sort((a,b)=>Math.abs(a.length-beats.length)-Math.abs(b.length-beats.length)).slice(v*2,v*2+3).map(format);
    if(!distractors.length)throw Error("Rhythm distractors unavailable");
    return mk(id,skill,"Kurš ritma pieraksts atbilst atskaņotajām skaņām?",right,distractors,"Salīdzini skaņu ilgumus ar ceturtdaļnoti: astotdaļnots ilgst pusi, pusnots – divreiz ilgāk.",audio);};
}
const intervals:Record<number,string>={0:"Tīrā prīma",2:"Lielā sekunda",3:"Mazā terca",4:"Lielā terca",5:"Tīrā kvarta",7:"Tīrā kvinta",12:"Tīrā oktāva"};
function hearInterval(semitones:number,roots:number[],harmonic=false):Factory {
  return (id,skill,v)=>{const a=roots[v],b=a+semitones;const name=intervals[semitones];return mk(id,skill,"Kāds "+(harmonic?"harmoniskais":"melodiskais")+" intervāls skan?",name,Object.values(intervals).filter(x=>x!==name).slice(v,v+4),"Pustoņu skaits šajā piemērā: "+semitones+". Pareizais intervāla nosaukums: "+name.toLowerCase()+".",harmonic?[{midi:a,at:0,duration:.7},{midi:b,at:0,duration:.7}]:seq([a,b]));};
}
function stable(degs:number[],roots:number[]):Factory {
  return (id,skill,v)=>{const root=roots[v],degree=degs[v];const isStable=[1,3,5].includes(degree);
    // I–IV–V–I chord cadence establishes a major tonality; then a single degree.
    const chords=[[0,4,7],[5,9,12],[7,11,14],[0,4,7]];
    const audio=chords.flatMap((c,i)=>c.map(n=>({midi:root+n,at:i*.55,duration:.45}))).concat([{midi:root+majors[degree-1],at:2.65,duration:.65}]);
    return mk(id,skill,"Noklausies tonalitāti un pēdējo vienu skaņu. Vai pēdējā skaņa ir noturīga?",isStable?"Noturīga":"Nenoturīga",[isStable?"Nenoturīga":"Noturīga"],"Pēdējā skaņa ir "+degree+". pakāpe. Mažorā noturīgas ir I, III un V.",audio);};
}
function textTriplet(items:[string,string,string[],string][]):Factory {return(id,skill,v)=>mk(id,skill,items[v][0],items[v][1],items[v][2],items[v][3]);}
function chord(minor:boolean,roots:number[],arpeggio:boolean,inversion:number=0):Factory {
  return (id,skill,v)=>{const root=roots[v];const intervals=[0,minor?3:4,7];for(let i=0;i<inversion;i++)intervals.push(intervals.shift()!+12);
    const notes=intervals.map(n=>root+n);return mk(id,skill,"Vai skan mažora vai minora trijskanis?",minor?"Minora":"Mažora",[minor?"Mažora":"Minora"],minor?"Minora trijskaņa pamatizkārtojumā ir mazā terca un tīrā kvinta.":"Mažora trijskaņa pamatizkārtojumā ir lielā terca un tīrā kvinta.",arpeggio?seq(notes):notes.map(midi=>({midi,at:0,duration:.8})));};
}
export const solfegeExtra:Record<string,Lesson> = {
"solfedzo:note-repeat":lesson(["Klausies īsu skaņu vai sitienu grupu, iegaumē to un salīdzini ar otro grupu. Pēc atskaņošanas vari mēģināt to nodziedāt vai izplaukšķināt pats; skaņas vai plaukšķu izpildījumu šis uzdevums vēl nevērtē."],[
["melody-same",compareMelody([[60,62,64],[62,64,67],[65,67,69]],[0,0,0])],
["melody-change",compareMelody([[60,64,62],[67,65,64],[62,65,69]],[2,-2,2])],
["melody-descend",compareMelody([[67,65,64],[69,67,65],[64,62,60]],[0,-2,0])],
["rhythm-same",compareRhythm([[0,.35,1],[0,.6,.9],[0,.4,.8]],[[0,.35,1],[0,.6,.9],[0,.4,.8]])],
["rhythm-difference",compareRhythm([[0,.3,.9],[0,.5,1],[0,.6,1.2]],[[0,.6,.9],[0,.3,1],[0,.3,1.2]])]
]),
"solfedzo:simple-meter":lesson(["Pulsa sitienus var grupēt taktīs. 2/4 nozīmē divus ceturtdaļnošu sitienus pilnā taktī, 3/4 trīs, 4/4 četrus.","Šajā vingrinājumā augstāka skaņa norāda takts pirmo sitienu. Skaiti, cik sitienu ir līdz nākamajai augstajai skaņai."],[
["two",meter(2,[.68,.46,.54])],["three",meter(3,[.62,.45,.53])],["four",meter(4,[.55,.47,.39])],
["short-two",meter(2,[.42,.37,.31])],["long-three",meter(3,[.8,.72,.7])]
]),
"solfedzo:step-leap":lesson(["Melodija var virzīties pa blakus pamatskaņām (soli) vai lēkt pāri vienai vai vairākām skaņām (lēcienu). Solis var būt tonis vai pustonis. Šajos piemēros skan tikai pamatskaņas, tāpēc solis un lēciens šajos konkrētajos piemēros ir viennozīmīgi.","Skaņas var kāpt, krist vai palikt tādā pašā augstumā."],[
["up-step",step([[60,62],[64,65],[67,69]])],["down-step",step([[67,65],[65,64],[69,67]])],["up-leap",step([[60,64],[62,67],[65,72]])],["down-leap",step([[67,60],[69,65],[72,64]])],["repeat",step([[62,62],[65,65],[69,69]])]
]),
"solfedzo:scale":lesson(["Gamma ir skaņkārtas skaņu virkne pakāpju secībā. Do mažorā I–V pakāpes ir Do, Re, Mi, Fa, Sol. Katras tonalitātes I pakāpe ir tās tonika.","Klausies gammu, atceries sākuma skaņu un nosaki pēdējās skaņas vietu gammā. Vispirms strādā ar pirmajām piecām pakāpēm."],[
["tonic",degree(1,[60,62,65])],["second",degree(2,[60,65,67])],["third",degree(3,[65,67,60])],["fourth",degree(4,[60,67,65])],["fifth",degree(5,[60,62,67])]
]),
"solfedzo:rhythm-notes":lesson(["Ja par pulsa vienību izvēlēta ceturtdaļnots, tad ceturtdaļnots ilgst vienu sitienu, astotdaļnots pusi un pusnots divus sitienus. Punkts pie ceturtdaļnots pievieno pusi tās ilguma.","Šeit klausies oriģinālas īsas ritma grupas. Pulsa temps ir aptuveni 111 sitieni minūtē (ceturtdaļnots). Salīdzini skaņu ilgumus un izvēlies atbilstošo pierakstu. Vēl nemērām paša izpildījuma precizitāti."],[
["quarter-eighth",beatPattern([[1,.5,.5],[.5,1,.5],[.5,.5,1]])],["half-quarter",beatPattern([[2,1],[1,2],[2,1,1]])],["eighth",beatPattern([[.5,.5,1,1],[1,.5,.5,1],[1,1,.5,.5]])],["dotted",beatPattern([[1.5,.5,1],[1,1.5,.5],[.5,1.5,1]])],["mixed",beatPattern([[1,2,.5,.5],[.5,.5,2,1],[2,1,.5,.5]])]
]),
"solfedzo:interval-begin":lesson(["Melodiskā intervālā skaņas skan secīgi; harmoniskā – reizē. Dzirdē bez tonalitātes vai nošu raksta nosakām ierasto nosaukumu no piedāvātajiem variantiem, ne enharmonisko pierakstu. Ieklausies attālumā starp skaņām.","Sāksim ar lielo sekundu, mazo un lielo tercu, tīro kvartu, kvintu un oktāvu. Ja nepieciešams, atgriezies intervālu teorijas sadaļā."],[
["second",hearInterval(2,[60,65,67])],["minor-third",hearInterval(3,[60,62,65])],["major-third",hearInterval(4,[60,64,65])],["fourth",hearInterval(5,[60,62,67])],["fifth",hearInterval(7,[60,65,67],true)],["octave",hearInterval(12,[55,57,60],true)]
]),
"solfedzo:keys-degrees":lesson(["Mažora I, III un V pakāpe ir noturīgas, pārējās pakāpes nenoturīgas. I pakāpe ir tonika, ko vari uztvert kā atgriešanos mājās.","Klausies īsu harmonisku sākumu, kas izveido tonalitāti, un tad vienu skaņu. Nosaki, vai tā ir noturīga vai nenoturīga."],[
["tonic",stable([1,1,1],[60,62,65])],["third-or-fifth",stable([3,5,3],[60,65,67])],["second",stable([2,4,2],[60,62,65])],["sixth",stable([6,6,6],[65,67,60])],["leading",stable([7,7,7],[67,60,65])]
]),
"solfedzo:compound-meter":lesson(["3/8 taktī ir trīs astotdaļnošu ilgums. 6/8 taktī ir sešu astotdaļnošu ilgums, ko parasti izjūt divās grupās pa trim astotdaļnotīm.","Punktēta ceturtdaļnots ilgst trīs astotdaļnotis. 6/8 parasti ir divi punktētas ceturtdaļnots pulsa sitieni."],[
["units",textTriplet([["Cik astotdaļnošu ilgst pilna 3/8 takts?","3",["2","4","6"],"3/8 ir trīs astotdaļnošu ilgums."],["Cik astotdaļnošu ilgst pilna 6/8 takts?","6",["3","4","8"],"6/8 ir sešu astotdaļnošu ilgums."],["Kurā taktsmērā ietilpst tieši trīs astotdaļnotis?","3/8",["6/8","3/4","4/4"],"3/8 takts ilgst 3 astotdaļnotis."]])],
["groups",textTriplet([["Kā parasti grupē sešas astotdaļnotis 6/8?","3 + 3",["2 + 2 + 2","4 + 2","5 + 1"],"6/8 parasti ir divas trīs astotdaļnošu grupas."],["Cik galveno pulsa sitienu parasti izjūt 6/8?","2",["3","4","6"],"Katra trīs astotdaļnošu grupa veido vienu pulsa sitienu."],["Cik astotdaļnošu ir vienā 6/8 pulsa grupā?","3",["2","4","6"],"6/8 parasti izjūt kā 3 + 3."]])],
["dotted",textTriplet([["Cik astotdaļnošu ilgst punktēta ceturtdaļnots?","3",["2","4","6"],"Ceturtdaļa ir divas astotdaļas un punkts pievieno vēl vienu."],["Cik punktētu ceturtdaļnošu ietilpst 6/8?","2",["1","3","6"],"3 + 3 = 6 astotdaļas."],["Cik punktētu ceturtdaļnošu ietilpst 3/8?","1",["2","3","6"],"Viena punktēta ceturtdaļnots ir 3 astotdaļas."]])],
["fill",textTriplet([["3/8 ir divas astotdaļnotis. Cik astotdaļnošu trūkst?","1",["2","3","4"],"3 − 2 = 1."],["6/8 ir punktēta ceturtdaļnots un viena astotdaļnots. Cik astotdaļnošu trūkst?","2",["1","3","4"],"6 − (3 + 1) = 2."],["6/8 ir divas ceturtdaļnotis. Cik astotdaļnošu trūkst?","2",["1","3","4"],"6 − 4 = 2."]])],
["compare",textTriplet([["Kādi ir parastie divi galvenie pulsa sitieni 6/8 taktsmērā?","Punktētas ceturtdaļnotis",["Ceturtdaļnotis","Pusnotis","Astotdaļnotis"],"Kopā 3 + 3 astotdaļas."],["3/4 un 6/8 ir vienāds kopējais ilgums. Kas parasti atšķiras?","Pulsa grupējums",["Kopējais astotdaļnošu ilgums","Notu skaits vienmēr ir vienāds"],"3/4 parasti ir trīs grupas pa divi, 6/8 – divas grupas pa trim."],["Kā parasti grupē astotdaļnotis 3/4 taktsmērā?","2 + 2 + 2",["3 + 3","4 + 2","5 + 1"],"Trīs ceturtdaļnošu pulsa sitieni, katrā divas astotdaļas."]])]
]),
"solfedzo:triad":lesson(["Trijskanis sastāv no trim pa tercām sakārtojamām akorda skaņām. Mažora trijskanis pamatizkārtojumā veido lielo tercu un tīro kvintu no pamatskaņas; minora trijskanis veido mazo tercu un tīro kvintu.","Vispirms klausies vienlaikus skanošas skaņas, pēc tam atšķir mažoru un minoru, kad tās atskaņo secīgi."],[
["major-block",chord(false,[60,62,65],false)],["minor-block",chord(true,[57,60,64],false)],["major-arpeggio",chord(false,[60,65,67],true)],["minor-arpeggio",chord(true,[57,62,65],true)],["inversion-major",chord(false,[60,62,65],false,1)],["inversion-minor",chord(true,[57,62,64],false,1)]
])
};
