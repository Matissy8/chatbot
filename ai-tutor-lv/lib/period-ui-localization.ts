import type { Language } from "./i18n";
import { translate } from "./i18n";
import type { MusicalPeriodData } from "./music/period-types";

const words: Record<string, [string,string]> = {
 soprano:["soprano","сопрано"], alto:["alto","альт"], tenor:["tenor","тенор"], bass:["bass","бас"],
 "soprano_only":["soprano only","только сопрано"],"bass_only":["bass only","только бас"],"satb_period":["SATB period","период SATB"],
 "Soprāns":["Soprano","Сопрано"],"Alts":["Alto","Альт"],"Tenors":["Tenor","Тенор"],"Bass":["Bass","Бас"],
};
const phrase: Record<string,[string,string]> = {
 "1. teikuma beigās":["at the end of the first phrase","в конце первого предложения"],
 "perioda beigās":["at the end of the period","в конце периода"],
 "puskadence uz dominantes pamatstāvoklī (piem., K6/4–D vai T–D)":["half cadence on the root-position dominant (e.g. K6/4–D or T–D)","половинная каденция на доминанте в основном виде (например, K6/4–D или T–D)"],
 "pilnā autentiskā kadence D (vai D7)–T, abi akordi pamatstāvoklī, soprānā noslēdzas uz tonikas":["perfect authentic cadence D (or D7)–T, both chords in root position, soprano ending on the tonic","совершенная автентическая каденция D (или D7)–T, оба аккорда в основном виде, сопрано заканчивается на тонике"],
 "plagālā kadence S–T, abi akordi pamatstāvoklī":["plagal cadence S–T, both chords in root position","плагальная каденция S–T, оба аккорда в основном виде"],
 "pārtrauktā kadence D (vai D7)–VI, abi akordi pamatstāvoklī":["deceptive cadence D (or D7)–VI, both chords in root position","прерванная каденция D (или D7)–VI, оба аккорда в основном виде"]
};
function named(s:string,language:Language):string {
 if(language==="lv") return s;
 const i=language==="en"?0:1;
 return phrase[s]?.[i] ?? words[s]?.[i] ?? translate(language,s);
}
function range(s:string,language:Language) { return s.replace(/^[^ (]+/,w=>named(w,language)); }
type Render = (m:RegExpMatchArray, l:Language)=>[string,string];
const rules: Array<[RegExp,Render]> = [
 [/^(\d+)\. takts \((.*)\): nots (.+) atrodas ārpus balss diapazona\.$/,(m,l)=>["Bar "+m[1]+" ("+range(m[2],l)+"): note "+m[3]+" is outside the voice range.","Такт "+m[1]+" ("+range(m[2],l)+"): нота "+m[3]+" находится за пределами диапазона голоса."]],
 [/^(\d+)\. takts \((.*)\): aizliegta melodiskā palielinātā sekunda \((.*)\)\.$/,(m,l)=>["Bar "+m[1]+" ("+named(m[2],l)+"): prohibited melodic augmented second ("+m[3]+").","Такт "+m[1]+" ("+named(m[2],l)+"): недопустима мелодическая увеличенная секунда ("+m[3]+")."]],
 [/^(\d+)\. takts \((.*)\): aizliegts melodiskais tritons jeb palielinātā kvarta \((.*)\)\.$/,(m,l)=>["Bar "+m[1]+" ("+named(m[2],l)+"): prohibited melodic tritone or augmented fourth ("+m[3]+").","Такт "+m[1]+" ("+named(m[2],l)+"): недопустим мелодический тритон (увеличенная кварта) ("+m[3]+")."]],
 [/^(\d+)\. takts \((.*)\): melodiskais lēciens pārsniedz oktāvu \((\d+) pustoņi\)\.$/,(m,l)=>["Bar "+m[1]+" ("+named(m[2],l)+"): the melodic leap exceeds an octave ("+m[3]+" semitones).","Такт "+m[1]+" ("+named(m[2],l)+"): мелодический скачок превышает октаву (полутонов: "+m[3]+")."]],
 [/^Periodā jābūt tieši (\d+) taktīm \(4\+4 vai 8\+8\), bet ir (\d+)\.$/,m=>["The period must have exactly "+m[1]+" bars (4+4 or 8+8), but it has "+m[2]+".","В периоде должно быть ровно "+m[1]+" тактов (4+4 или 8+8), но сейчас их "+m[2]+"."]],
 [/^(\d+)\. takts periodā trūkst vai ir nepareizi sanumurēts\.$/,m=>["Bar "+m[1]+" is missing or incorrectly numbered.","Такт "+m[1]+" отсутствует или неверно пронумерован."]],
 [/^(\d+)\. takts ir atkārtots periodā\.$/,m=>["Bar "+m[1]+" is duplicated in the period.","Такт "+m[1]+" повторяется в периоде."]],
 [/^(\d+)\. taktī trūkst obligātās balss \((.*)\)\.$/,(m,l)=>["Bar "+m[1]+" is missing the required voice ("+named(m[2],l)+").","В такте "+m[1]+" отсутствует обязательный голос ("+named(m[2],l)+")."]],
 [/^(\d+)\. taktī \((.*)\) ilgumu summa ir (\d+)\/16, bet taktsmēram (.*) jābūt (\d+)\/16\.$/,(m,l)=>["Bar "+m[1]+" ("+named(m[2],l)+"): durations total "+m[3]+"/16; metre "+m[4]+" requires "+m[5]+"/16.","Такт "+m[1]+" ("+named(m[2],l)+"): сумма длительностей "+m[3]+"/16; размер "+m[4]+" требует "+m[5]+"/16."]],
 [/^(\d+)\. taktī režīmā "(.*)" nedrīkst būt balss "(.*)"\.$/,(m,l)=>["Bar "+m[1]+": the "+named(m[2],l)+" mode must not contain the "+named(m[3],l)+" voice.","Такт "+m[1]+": в режиме «"+named(m[2],l)+"» не должно быть голоса «"+named(m[3],l)+"»."]],
 [/^(\d+)\. taktī basa uzdevumā pie harmonijas maiņām ieteicams norādīt funkciju \(piem\., T5\/3, K6\/4, D7\)\.$/,m=>["Bar "+m[1]+": in a bass exercise, indicate the function at harmony changes (e.g. T5/3, K6/4, D7).","Такт "+m[1]+": в задании с басом при смене гармонии рекомендуется указывать функцию (например, T5/3, K6/4, D7)."]],
 [/^(\d+)\. taktī \(1\. teikuma beigās\) ieteicama pusbeigu kadence uz dominantes \(D vai K6\/4 -> D\)\.$/,m=>["Bar "+m[1]+" (end of the first phrase): a half cadence on the dominant is recommended (D or K6/4 → D).","Такт "+m[1]+" (конец первого предложения): рекомендуется половинная каденция на доминанте (D или K6/4 → D)."]],
 [/^Perioda pēdējai notij \((\d+)\. taktī\) jābūt tonikai \((.*)\), nevis (.*)\.$/,(m,l)=>["The period must end on the tonic (bar "+m[1]+", "+translate(l,m[2])+"), not "+m[3]+".","Последняя нота периода должна быть тоникой (такт "+m[1]+", "+translate(l,m[2])+"), а не "+m[3]+"."]],
 [/^Pārtrauktajā kadencē \((\d+)\. taktī\) pēc D vai D7 jāseko VI pakāpei\.$/,m=>["In the deceptive cadence (bar "+m[1]+"), D or D7 must be followed by scale degree VI.","В прерванной каденции (такт "+m[1]+") после D или D7 должна следовать VI ступень."]],
 [/^Pilnajā autentiskajā kadencē \((\d+)\. taktī\) basam jānoslēdzas uz tonikas pamattoņa\.$/,m=>["In the perfect authentic cadence (bar "+m[1]+"), the bass must end on the root of the tonic.","В совершенной автентической каденции (такт "+m[1]+") бас должен завершаться на основном тоне тоники."]],
 [/^Pilnīgākai noslēguma kadencei \((\d+)\. taktī\) soprānam vēlams nonākt uz tonikas prīmas\.$/,m=>["For a more complete final cadence (bar "+m[1]+"), the soprano should end on the tonic root.","Для более полной заключительной каденции (такт "+m[1]+") сопрано рекомендуется завершить на основном тоне тоники."]],
 [/^(\d+)\. taktī balsī (.*) nots (.*) neatbilst harmoniskajai funkcijai (.*)\.$/,(m,l)=>["Bar "+m[1]+": in the "+named(m[2],l)+" voice, note "+m[3]+" does not fit harmonic function "+m[4]+".","Такт "+m[1]+": в голосе «"+named(m[2],l)+"» нота "+m[3]+" не соответствует гармонической функции "+m[4]+"."]],
 [/^(\d+)\. taktī funkcijas (.*) basa apvērsums neatbilst norādītajai funkcijai\.$/,m=>["Bar "+m[1]+": the bass inversion of "+m[2]+" does not match the indicated function.","Такт "+m[1]+": обращение функции "+m[2]+" в басу не соответствует указанной функции."]],
 [/^(\d+)\. taktī konstatēta balsu krustošanās \((.*)\)\.$/,m=>["Bar "+m[1]+": voice crossing detected ("+m[2]+").","Такт "+m[1]+": обнаружено перекрещивание голосов ("+m[2]+")."]],
 [/^(\d+)\. taktī atstarpe starp soprānu un altu pārsniedz oktāvu \((\d+) pustoņi\)\.$/,m=>["Bar "+m[1]+": spacing between soprano and alto exceeds an octave ("+m[2]+" semitones).","Такт "+m[1]+": расстояние между сопрано и альтом превышает октаву (полутонов: "+m[2]+")."]],
 [/^(\d+)\. taktī atstarpe starp altu un tenoru pārsniedz oktāvu \((\d+) pustoņi\)\.$/,m=>["Bar "+m[1]+": spacing between alto and tenor exceeds an octave ("+m[2]+" semitones).","Такт "+m[1]+": расстояние между альтом и тенором превышает октаву (полутонов: "+m[2]+")."]],
 [/^(\d+)\. taktī atstarpe starp tenoru un basu pārsniedz divas oktāvas\.$/,m=>["Bar "+m[1]+": spacing between tenor and bass exceeds two octaves.","Такт "+m[1]+": расстояние между тенором и басом превышает две октавы."]],
 [/^(\d+)\. taktī aizliegtas paralēlas kvintas starp (.*) un (.*) \((.*)\)\.$/,(m,l)=>["Bar "+m[1]+": prohibited parallel fifths between "+named(m[2],l)+" and "+named(m[3],l)+" ("+m[4]+").","Такт "+m[1]+": недопустимые параллельные квинты между голосами «"+named(m[2],l)+"» и «"+named(m[3],l)+"» ("+m[4]+")."]],
 [/^(\d+)\. taktī aizliegtas (paralēlas prīmas|paralēlas oktāvas) starp (.*) un (.*)\.$/,(m,l)=>["Bar "+m[1]+": prohibited parallel "+(m[2].includes("prīmas")?"unisons":"octaves")+" between "+named(m[3],l)+" and "+named(m[4],l)+".","Такт "+m[1]+": недопустимые параллельные "+(m[2].includes("prīmas")?"примы":"октавы")+" между голосами «"+named(m[3],l)+"» и «"+named(m[4],l)+"»."]],
 [/^(\d+)\. taktī slēptā (oktāva|kvinta) malējās balsīs\.$/,m=>["Bar "+m[1]+": hidden "+(m[2]==="oktāva"?"octave":"fifth")+" in the outer voices.","Такт "+m[1]+": скрытая "+(m[2]==="oktāva"?"октава":"квинта")+" в крайних голосах."]],
 [/^(\d+)\. taktī \((.*)\): (D7|VII7) septīmai \((.*)\) jāatrisinās lejup par sekundes soli\.$/,(m,l)=>["Bar "+m[1]+" ("+named(m[2],l)+"): the seventh of "+m[3]+" ("+m[4]+") must resolve down by a second.","Такт "+m[1]+" ("+named(m[2],l)+"): септима "+m[3]+" ("+m[4]+") должна разрешаться вниз на секунду."]],
 [/^(\d+)\. taktī \((.*)\): vadošajam tonim \((.*)\) jāatrisinās augšup par pustoni tonikā\.$/,(m,l)=>["Bar "+m[1]+" ("+named(m[2],l)+"): the leading tone ("+m[3]+") must resolve up by a semitone to the tonic.","Такт "+m[1]+" ("+named(m[2],l)+"): вводный тон ("+m[3]+") должен разрешаться вверх на полутон в тонику."]],
 [/^Periodam jābūt tonalitātē (.*)\.$/,(m,l)=>["The period must be in "+translate(l,m[1])+".","Период должен быть в тональности "+translate(l,m[1])+"."]],
 [/^Basam (.*) jāatbilst kadencei: (.*)\.$/,(m,l)=>["The bass "+named(m[1],l)+" must match the cadence: "+named(m[2],l)+".","Бас "+named(m[1],l)+" должен соответствовать каденции: "+named(m[2],l)+"."]],
 [/^Jāskan (.*): (.*)\.$/,(m,l)=>["The following cadence is required "+named(m[1],l)+": "+named(m[2],l)+".","В периоде "+named(m[1],l)+" должна звучать "+named(m[2],l)+"."]],
];
export function localizePeriodIssue(message:string, language:Language):string{
 if(language==="lv")return message;
 const prefix="Neizdevās izveidot derīgu periodu.";
 if(message.startsWith(prefix+" "))return translate(language,prefix)+" "+localizePeriodIssue(message.slice(prefix.length+1),language);
 const exact=translate(language,message); if(exact!==message)return exact;
 for(const [pattern,render] of rules){const match=message.match(pattern);if(match)return render(match,language)[language==="en"?0:1];}
 return message;
}
export function localizePeriodTitle(period:MusicalPeriodData,language:Language):string {
 if(language==="lv")return period.title;
 if(period.title === period.keyNameLv+" · harmonijas vingrinājums")return translate(language,period.keyNameLv)+" · "+translate(language,"harmonijas vingrinājums");
 if(period.title === "C-dur · pārbaudīts SATB paraugs")return translate(language,"C-dur")+" · "+translate(language,"pārbaudīts SATB paraugs");
 return period.title;
}
export function localizePeriodDescription(period:MusicalPeriodData,language:Language):string{
 const base="Pēc izvēlētajiem iestatījumiem veidots un automātiski pārbaudīts harmonijas vingrinājums.";
 const extra="Basā iekļauts lejupejošs frīģiskais tetrahords.";
 if(period.descriptionLv===base+" "+extra)return translate(language,base)+" "+translate(language,extra);
 return translate(language,period.descriptionLv);
}
