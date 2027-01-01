import type { Lesson, Question } from "./learning-path-lessons";

type Item = [prompt: string, answer: string, wrong: string[], feedback: string, metadata?: {rhythm?:string[];meter?:string;inputKind?:'number'}];
type Triplet = [skill: string, practice: Item, check: Item, retry: Item];
function lesson(theory: string[], triplets: Triplet[]): Lesson {
  const phase = (index: 1|2|3, prefix: string) => triplets.map((t,i):Question => {
    const item = t[index]; return { id: prefix+(i+1), skill: t[0], prompt:item[0]+(index===1&&item[4]?.rhythm?" ("+item[4].rhythm.join(" + ")+")":""), answer:item[1], options:[item[1],...item[2]], feedback:item[3], ...(item[4]??{}), ...(index===1?{inputKind:undefined}:{}) };
  });
  return { theory, practice:phase(1,"p"), check:phase(2,"c"), retry:phase(3,"r") };
}
function item(prompt:string,answer:string,wrong:string[],feedback:string,metadata?:Item[4]):Item {return [prompt,answer,wrong,feedback,metadata];}
const durations:Record<string,number> = { "vesela note":8,"pusnote":4,"ceturtdaļnote":2,"astotdaļnote":1,"punktēta pusnote":6,"punktēta ceturtdaļnote":3,"pusnotiska pauze":4,"ceturtdaļpauze":2,"astotdaļpauze":1 };
function total(values:string[], unit:"astotdaļnotīs"|"ceturtdaļnotīs" = "astotdaļnotīs"):Item {
  const n=values.reduce((sum,v)=>sum+durations[v],0)/(unit==="ceturtdaļnotīs"?2:1);
  const fmt=(v:number)=>String(v).replace(".",",");
  return item("Kāds ir attēlotā ritma kopējais ilgums "+unit+"?",fmt(n),(unit==="astotdaļnotīs"?[Math.max(0,n-1),n+1,n+2]:[Math.max(0,n-.5),n+.5,n+1]).map(fmt),"Ilgumus saskaita. Viena ceturtdaļnote ilgst divas astotdaļnotis; pauze skaitās tikpat, cik attiecīgā note.",{rhythm:values,inputKind:"number"});
}
function missing(meter:number, values:string[]):Item {
  const n=meter*2-values.reduce((sum,v)=>sum+durations[v],0);
  const more=[1,2,3,4,6,8].filter(v=>v!==n).slice(0,3);
  return item(meter+"/4 taktī attēlota ritma daļa. Cik astotdaļnošu ilguma vēl trūkst?",String(n),more.map(String),"Taktī kopā vajag "+(meter*2)+" astotdaļnošu ilgumu; atņem doto notu un paužu kopējo ilgumu.",{rhythm:values,meter:meter+"/4",inputKind:"number"});
}
const scaleInfo="Dabiskā mažora toņu un pustoņu secība: tonis, tonis, pustonis, tonis, tonis, tonis, pustonis. I, III un V pakāpe ir noturīgas.";
const minorInfo="Harmoniskajā minorā paaugstina VII pakāpi; melodiskajā minorā klasiskā izpratnē augšup paaugstina VI un VII pakāpi, lejup tās ir kā dabiskajā minorā.";
const keysInfo="Diēzu tonalitātēs zīmes krājas secībā Fa♯, Do♯, Sol♯, Re♯; bemolu tonalitātēs Si♭, Mi♭, La♭, Re♭. Paralēlajām tonalitātēm ir vienādas atslēgas zīmes.";
export const theoryExtra:Record<string,Lesson> = {
"theory:duration":lesson(["Note norāda skaņas ilgumu, pauze – klusuma ilgumu. Vesela note = divas pusnotis = četras ceturtdaļnotis = astoņas astotdaļnotis.","Punkts aiz nots pagarina tās ilgumu par pusi. Skaitot takti, jāņem vērā arī pauzes."],[
["whole",total(["vesela note"]),total(["pusnote","pusnote"]),total(["ceturtdaļnote","ceturtdaļnote","ceturtdaļnote","ceturtdaļnote"])],
["half",total(["pusnote"],"ceturtdaļnotīs"),total(["pusnote","ceturtdaļnote"],"ceturtdaļnotīs"),total(["ceturtdaļnote","pusnote","astotdaļnote"],"ceturtdaļnotīs")],
["quarter",total(["ceturtdaļnote"]),total(["ceturtdaļnote","astotdaļnote"]),total(["astotdaļnote","ceturtdaļnote","astotdaļnote"])],
["rest",total(["ceturtdaļpauze","ceturtdaļnote"]),total(["pusnotiska pauze","astotdaļnote"]),total(["astotdaļpauze","pusnote","astotdaļnote"])],
["dot",total(["punktēta ceturtdaļnote"]),total(["punktēta pusnote"]),total(["punktēta ceturtdaļnote","astotdaļnote"])]
]),
"theory:alterations":lesson(["Vienā tonī ir divi pustoņi. Starp blakus pamatskaņām Mi–Fa un Si–Do ir pustonis; pārējie blakus pamatskaņu attālumi ir tonis.","Diēzs (♯) paaugstina par pustoni, bemols (♭) pazemina, bekars (♮) atceļ iepriekšējo alterācijas zīmi."],[
["tone",item("Cik pustoņu ir vienā tonī?","2",["1","3","4"],"Tonis = 2 pustoņi."),item("Cik pustoņu ir divos toņos?","4",["2","3","5"],"2 × 2 = 4 pustoņi."),item("Cik toņu ir sešos pustoņos?","3",["2","4","6"],"6 ÷ 2 = 3 toņi.")],
["natural",item("Kuras blakus pamatskaņas šķir pustonis?","Mi–Fa",["Do–Re","Fa–Sol","Sol–La"],"Mi–Fa un Si–Do ir dabiskie pustoņi."),item("Kurā pārī ir pustonis?","Si–Do",["Re–Mi","La–Si","Do–Re"],"Si–Do ir pustonis."),item("Kurā pārī ir vesels tonis?","La–Si",["Mi–Fa","Si–Do"],"La–Si attālums ir divi pustoņi.")],
["sharp",item("Ko dara diēzs?","Paaugstina par pustoni",["Pazemina par pustoni","Pagarina noti"],"Diēzs paaugstina skaņas augstumu par vienu pustoni."),item("Do paaugstina par pustoni. Kā to pieraksta?","Do♯",["Do♭","Do♮","Re"],"Paaugstinātu Do raksta Do♯."),item("Ko iegūst no Fa, lietojot ♯?","Fa♯",["Fa♭","Fa♮","Sol"],"♯ paaugstina Fa par pustoni.")],
["flat",item("Ko dara bemols?","Pazemina par pustoni",["Paaugstina par pustoni","Paspilgtina skanējumu"],"Bemols pazemina skaņu par pustoni."),item("Si pazemina par pustoni. Kā to pieraksta?","Si♭",["Si♯","Si♮","La"],"Pazeminātu Si raksta Si♭."),item("Ko iegūst no Mi, lietojot ♭?","Mi♭",["Mi♯","Mi♮","Fa"],"♭ pazemina Mi par pustoni.")],
["natural-sign",item("Ko norāda bekars (♮)?","Atceļ alterācijas zīmi",["Pagarina par pusi","Pazemina par toni"],"Bekars atceļ diēzu vai bemolu."),item("Taktī iepriekš bija Fa♯, nākamajai Fa ir ♮. Kā tā skan?","Fa",["Fa♯","Fa♭","Sol"],"Bekars šai Fa atceļ diēzu."),item("Taktī iepriekš bija Si♭. Nākamajai Si ir bekars. Kura skaņa tā ir?","Si",["Si♭","Si♯","La"],"Bekars atceļ iepriekšējo Si bemolu.")]
]),
"theory:meter":lesson(["Taktsmēra augšējais skaitlis rāda, cik norādītā ilguma vienību ir pilnā taktī. Apakšējais skaitlis norāda vienības veidu. 2/4 taktī kopējais ilgums ir divas ceturtdaļnotis.","3/4 ir trīs un 4/4 četras ceturtdaļnotis pilnā taktī. Jebkurai dažādu nošu un paužu kombinācijai jāveido šis ilgums."],[
["top",item("Ko parāda augšējais skaitlis 2/4 taktsmērā?","Divas ceturtdaļnotis taktī",["Divas taktis","Divas sekundes"],"Augšējais skaitlis norāda vienību skaitu."),item("Cik ceturtdaļnošu ilgst pilna 3/4 takts?","3",["2","4","6"],"3/4 takts ilgst 3 ceturtdaļnotis."),item("Cik ceturtdaļnošu ilgst pilna 4/4 takts?","4",["2","3","8"],"4/4 takts ilgst 4 ceturtdaļnotis.")],
["bottom",item("Ko norāda apakšējais skaitlis 4 taktsmērā 3/4?","Ceturtdaļnoti",["Četras taktis","Pusnoti"],"4 apzīmē ceturtdaļnoti."),item("Kāda ir norādītā vienība 2/4 taktsmērā?","Ceturtdaļnote",["Pusnote","Astotdaļnote","Vesela note"],"Apakšējais 4 norāda ceturtdaļnoti."),item("Kurā taktsmērā vienība ir astotdaļnote?","3/8",["3/4","2/4","4/4"],"Apakšējais 8 norāda astotdaļnoti.")],
["two",missing(2,["ceturtdaļnote"]),missing(2,["astotdaļnote","astotdaļpauze","astotdaļnote"]),missing(2,["punktēta ceturtdaļnote"])],
["three",missing(3,["pusnote"]),missing(3,["ceturtdaļnote","astotdaļnote"]),missing(3,["ceturtdaļpauze","punktēta ceturtdaļnote"])],
["four",missing(4,["pusnote","ceturtdaļnote"]),missing(4,["punktēta pusnote","astotdaļnote"]),missing(4,["ceturtdaļnote","ceturtdaļpauze","astotdaļnote"])]
]),
"theory:major":lesson(["Do mažora skaņu secība ir Do–Re–Mi–Fa–Sol–La–Si–Do. Gamma ir skaņkārtas skaņu virkne pakāpju secībā.",scaleInfo],[
["tonic",item("Kura ir Do mažora I pakāpe?","Do",["Re","Sol","Si"],"I pakāpe ir tonika, tonalitātes pamatskaņa."),item("Kura ir Sol mažora tonika?","Sol",["Do","La","Fa♯"],"Sol mažora pamatskaņa ir Sol."),item("Kura ir Fa mažora I pakāpe?","Fa",["Do","Si♭","Sol"],"Fa mažora tonika ir Fa.")],
["scale",item("Kura ir Do mažora III pakāpe?","Mi",["Re","Fa","Sol"],"Skaiti no Do: Do, Re, Mi."),item("Kura ir Sol mažora V pakāpe?","Re",["Si","Do","Mi"],"Skaiti: Sol, La, Si, Do, Re."),item("Kura ir Fa mažora IV pakāpe?","Si♭",["Si","La","Do"],"Fa, Sol, La, Si♭ ir pirmās četras Fa mažora pakāpes.")],
["spacing",item("Kāds attālums ir Do mažora III–IV pakāpei?","Pustonis",["Tonis","Divi toņi"],scaleInfo),item("Kurā pakāpju pārī dabiskā mažorā ir pustonis?","VII–I",["I–II","II–III","IV–V"],scaleInfo),item("Kāds ir attālums starp IV un V pakāpi dabiskā mažorā?","Tonis",["Pustonis","Trīs pustoņi"],scaleInfo)],
["stable",item("Kuras ir noturīgās mažora pakāpes?","I, III, V",["II, IV, VI","IV, VI, VII"],scaleInfo),item("Kuras ir Do mažora noturīgās skaņas?","Do, Mi, Sol",["Re, Fa, La","Mi, Fa, Si"],scaleInfo),item("Kuras ir Sol mažora noturīgās skaņas?","Sol, Si, Re",["La, Do, Mi","Sol, Do, Fa♯"],scaleInfo)],
["leading",item("Kura pakāpe tiecas uz I pakāpi no apakšas?","VII",["II","IV","VI"],"Mažorā VII pakāpe ir pustoni zem tonikas."),item("Uz kuru skaņu Do mažorā tiecas Si (VII)?","Do",["Mi","Sol","Fa"],"Si–Do ir pustonis uz augšu."),item("Uz kuru skaņu Sol mažorā tiecas Fa♯ (VII)?","Sol",["Mi","La","Re"],"Fa♯–Sol ir pustonis uz augšu.")]
]),
"theory:minor":lesson(["La dabiskā minora skaņas ir La–Si–Do–Re–Mi–Fa–Sol–La.",minorInfo],[
["natural",item("Kura ir la minora tonika?","La",["Do","Sol","Mi"],"La minora I pakāpe ir La."),item("Kura ir la dabiskā minora VII pakāpe?","Sol",["Sol♯","Fa","Mi"],"Dabiskajā la minorā Sol nav paaugstināts."),item("Kura ir la dabiskā minora VI pakāpe?","Fa",["Fa♯","Sol","Si"],"La, Si, Do, Re, Mi, Fa, Sol, La.")],
["harmonic",item("Kuru pakāpi paaugstina harmoniskajā minorā?","VII",["VI","III","II"],minorInfo),item("Kura skaņa la harmoniskajā minorā ir paaugstināta?","Sol♯",["Fa♯","Do♯","Re♯"],minorInfo),item("Kura ir re harmoniskā minora VII pakāpe?","Do♯",["Do","Si♭","Re♯"],"Re dabiskā minora VII ir Do; harmoniskajā minorā to paaugstina.")],
["melodic-up",item("Kuras pakāpes paaugstina melodiskajā minorā augšup?","VI un VII",["III un IV","II un V","Tikai VII"],minorInfo),item("Kuras skaņas paaugstina la melodiskajā minorā augšup?","Fa♯ un Sol♯",["Do♯ un Re♯","Sol♯ vienu pašu","Si♭ un Mi♭"],minorInfo),item("Kuras skaņas paaugstina re melodiskajā minorā augšup attiecībā pret re dabisko minoru?","Si un Do♯",["Si♭ un Do","Fa♯ un Sol♯","Mi♭ un La♭"],"Re dabiskajā minorā VI ir Si♭, VII Do; augšup tās paaugstina.")],
["melodic-down",item("Kā melodiskā minora VI, VII skan lejup tradicionālajā gammā?","Kā dabiskajā minorā",["Vienmēr paaugstinātas","Vienmēr pazeminātas par toni"],minorInfo),item("La melodiskais minors lejup: La, ___, Fa, Mi...","Sol",["Sol♯","Fa♯","Si"],minorInfo),item("Re melodiskais minors lejup: Re, Do, ___, La...","Si♭",["Si","Do♯","La♭"],minorInfo)],
["recognition",item("La minors: La–Si–Do–Re–Mi–Fa–Sol♯–La. Kurš veids?","Harmoniskais",["Dabiskais","Melodiskais augšup"],"Tikai VII ir paaugstināta."),item("La minors: La–Si–Do–Re–Mi–Fa♯–Sol♯–La. Kurš veids?","Melodiskais augšup",["Harmoniskais","Dabiskais"],"VI un VII ir paaugstinātas."),item("La minors: La–Si–Do–Re–Mi–Fa–Sol–La. Kurš veids?","Dabiskais",["Harmoniskais","Melodiskais augšup"],"VI un VII nav paaugstinātas.")]
]),
"theory:interval":lesson(["Intervāls ir attālums starp divām skaņām. Intervāla pakāpju skaitu nosaka, ieskaitot abas gala skaņas. Do–Mi ir terca, jo Do, Re, Mi ir trīs pakāpes.","Kvalitāti nosaka pustoņu skaits: m2=1, l2=2, m3=3, l3=4, t4=5, t5=7, t8=12. Nosaukums ir atkarīgs gan no pakāpēm, gan no pustoņiem."],[
["number",item("Cik pakāpes aptver Do–Fa augšup?","4",["3","5","6"],"Do–Re–Mi–Fa: četras pakāpes, kvarta."),item("Cik pakāpes aptver Re–La augšup?","5",["4","6","7"],"Re, Mi, Fa, Sol, La: piecas pakāpes."),item("Cik pakāpes aptver Mi–Sol augšup?","3",["2","4","5"],"Mi, Fa, Sol: terca.")],
["second",item("Kāds intervāls ir Mi–Fa augšup?","Mazā sekunda",["Lielā sekunda","Mazā terca"],"Divas pakāpes, viens pustonis."),item("Kāds intervāls ir Do–Re augšup?","Lielā sekunda",["Mazā sekunda","Lielā terca"],"Divas pakāpes un divi pustoņi."),item("Kāds intervāls ir Si–Do augšup?","Mazā sekunda",["Lielā sekunda","Tīrā prīma"],"Si–Do ir divas pakāpes un viens pustonis.")],
["third",item("Kāds intervāls ir Do–Mi augšup?","Lielā terca",["Mazā terca","Tīrā kvarta"],"Trīs pakāpes un četri pustoņi."),item("Kāds intervāls ir Re–Fa augšup?","Mazā terca",["Lielā terca","Mazā sekunda"],"Trīs pakāpes un trīs pustoņi."),item("Kāds intervāls ir Fa–La augšup?","Lielā terca",["Mazā terca","Tīrā kvinta"],"Fa–Sol–La: trīs pakāpes, četri pustoņi.")],
["perfect",item("Kāds intervāls ir Do–Sol augšup?","Tīrā kvinta",["Tīrā kvarta","Lielā seksta"],"Piecas pakāpes un septiņi pustoņi."),item("Kāds intervāls ir Re–Sol augšup?","Tīrā kvarta",["Tīrā kvinta","Mazā terca"],"Četras pakāpes un pieci pustoņi."),item("Kāds intervāls ir Mi–Si augšup?","Tīrā kvinta",["Tīrā kvarta","Mazā seksta"],"Piecas pakāpes un septiņi pustoņi.")],
["octave",item("Cik pustoņu ir tīrā oktāvā?","12",["7","8","10"],"Tīrā oktāva aptver 8 pakāpes un 12 pustoņus."),item("Kāds intervāls no Do4 uz Do5?","Tīrā oktāva",["Tīrā prīma","Tīrā kvinta"],"Tā pati skaņas klase nākamajā oktāvā."),item("Kāds intervāls no Re4 uz Re4?","Tīrā prīma",["Tīrā oktāva","Mazā sekunda"],"Tīrā prīmā ir viens un tas pats augstums.")]
]),
"theory:key-signatures":lesson(["Atslēgas zīmes norāda skaņas, kas tonalitātē regulāri jāalterē. Do mažoram un la minoram nav atslēgas zīmju. Sol mažoram ir viens diēzs (Fa♯), Fa mažoram viens bemols (Si♭).",keysInfo],[
["zero",item("Cik atslēgas zīmju ir Do mažoram?","0",["1","2","3"],keysInfo),item("Cik zīmju ir la minoram?","0",["1","2","3"],"Do mažors un la minors ir paralēlās tonalitātes bez atslēgas zīmēm."),item("Kurš pāris ir bez atslēgas zīmēm?","Do mažors un la minors",["Sol mažors un mi minors","Fa mažors un re minors"],"Do mažors un la minors ir bez zīmēm.")],
["sharp",item("Kura ir Sol mažora atslēgas zīme?","Fa♯",["Do♯","Si♭","Fa♭"],keysInfo),item("Kuras zīmes ir Re mažoram?","Fa♯, Do♯",["Fa♯, Sol♯","Si♭, Mi♭","Do♯, Re♯"],keysInfo),item("Kuras trīs zīmes ir La mažoram?","Fa♯, Do♯, Sol♯",["Fa♯, Re♯, Sol♯","Si♭, Mi♭, La♭","Do♯, Re♯, Mi♯"],keysInfo)],
["flat",item("Kura ir Fa mažora atslēgas zīme?","Si♭",["Mi♭","Fa♯","La♭"],keysInfo),item("Kuras zīmes ir Si♭ mažoram?","Si♭, Mi♭",["Mi♭, La♭","Fa♯, Do♯","Si♭, La♭"],keysInfo),item("Kuras trīs zīmes ir Mi♭ mažoram?","Si♭, Mi♭, La♭",["Si♭, Re♭, La♭","Fa♯, Do♯, Sol♯","Mi♭, La♭, Re♭"],keysInfo)],
["parallel",item("Kurš ir Do mažora paralēlais minors?","la minors",["do minors","mi minors","re minors"],"Paralēlajām tonalitātēm ir vienādas atslēgas zīmes."),item("Kurš ir Sol mažora paralēlais minors?","mi minors",["sol minors","la minors","si minors"],"Sol mažoram un mi minoram atslēgā ir Fa♯."),item("Kurš ir Fa mažora paralēlais minors?","re minors",["fa minors","la minors","mi minors"],"Fa mažoram un re minoram atslēgā ir Si♭.")],
["count",item("Cik diēzu ir Re mažoram?","2",["1","3","4"],keysInfo),item("Cik bemolu ir Mi♭ mažoram?","3",["1","2","4"],keysInfo),item("Cik diēzu ir Mi mažoram?","4",["2","3","5"],keysInfo)]
])
};
