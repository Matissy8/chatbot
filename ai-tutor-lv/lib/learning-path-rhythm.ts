export type RhythmPattern = { id:string; title:string; meter:string; figures:string[] };
const values:Record<string,{beats:number;sound:boolean}>={
  "ceturtdaļnots":{beats:1,sound:true},"astotdaļnots":{beats:.5,sound:true},
  "pusnots":{beats:2,sound:true},"punktēta ceturtdaļnots":{beats:1.5,sound:true},
  "ceturtdaļpauze":{beats:1,sound:false},"astotdaļpauze":{beats:.5,sound:false},"sešpadsmitdaļnots":{beats:.25,sound:true},"sešpadsmitdaļpauze":{beats:.25,sound:false}
};
const patterns:Record<string,RhythmPattern[]> = {
  "solfedzo:high-rhythm":[
    {id:"sixteenth",title:"Sešpadsmitdaļnošu grupa",meter:"4/4",figures:["ceturtdaļnots","astotdaļnots","sešpadsmitdaļnots","sešpadsmitdaļnots","ceturtdaļnots","ceturtdaļnots"]},
    {id:"dotted-sixteenth",title:"Punktējums un sešpadsmitdaļnotis",meter:"4/4",figures:["punktēta ceturtdaļnots","astotdaļnots","sešpadsmitdaļnots","sešpadsmitdaļnots","astotdaļnots","ceturtdaļnots"]},
    {id:"sixteenth-rest",title:"Ritms ar īsu pauzi",meter:"4/4",figures:["ceturtdaļpauze","astotdaļnots","sešpadsmitdaļpauze","sešpadsmitdaļnots","ceturtdaļnots","ceturtdaļnots"]},
    {id:"five-four",title:"Piecu sitienu takts",meter:"5/4",figures:["ceturtdaļnots","astotdaļnots","astotdaļnots","punktēta ceturtdaļnots","astotdaļnots","ceturtdaļnots"]}
  ],
  "solfedzo:pulse":[{id:"straight",title:"Četri vienmērīgi pulsa sitieni",meter:"4/4",figures:["ceturtdaļnots","ceturtdaļnots","ceturtdaļnots","ceturtdaļnots"]}],
  "solfedzo:simple-meter":[
    {id:"two",title:"Divdaļu takts",meter:"2/4",figures:["ceturtdaļnots","ceturtdaļnots"]},
    {id:"three",title:"Trīsdaļu takts",meter:"3/4",figures:["ceturtdaļnots","ceturtdaļnots","ceturtdaļnots"]},
    {id:"four",title:"Četrdaļu takts",meter:"4/4",figures:["ceturtdaļnots","astotdaļnots","astotdaļnots","ceturtdaļnots","ceturtdaļnots"]}
  ],
  "solfedzo:rhythm-notes":[
    {id:"rest",title:"Astotdaļnotis un pauze",meter:"4/4",figures:["ceturtdaļnots","astotdaļnots","astotdaļnots","ceturtdaļpauze","ceturtdaļnots"]},
    {id:"dot",title:"Punktēts ritms",meter:"4/4",figures:["punktēta ceturtdaļnots","astotdaļnots","pusnots"]},
    {id:"opening-rest",title:"Sākums pēc pauzes",meter:"4/4",figures:["ceturtdaļpauze","ceturtdaļnots","astotdaļnots","astotdaļnots","ceturtdaļnots"]}
  ],
};
export const tapPatternsForLesson=(lessonId:string)=>patterns[lessonId]??[];
export function planRhythm(pattern:RhythmPattern,bpm:number){
  if(!Number.isFinite(bpm)||bpm<40||bpm>180)throw Error("Invalid tempo");
  let beat=0;const onsets:number[]=[];
  for(const name of pattern.figures){const val=values[name];if(!val)throw Error("Unknown rhythm figure");if(val.sound)onsets.push(beat);beat+=val.beats;}
  const [numerator,denominator]=pattern.meter.split("/").map(Number);
  if(denominator!==4||beat!==numerator)throw Error("Rhythm does not fill the bar");
  const beatMs=60000/bpm;
  const minimumSpacing=onsets.slice(1).reduce((min,x,i)=>Math.min(min,x-onsets[i]),Infinity)*beatMs;
  return {beatMs,expected:onsets.map(x=>x*beatMs),duration:beat*beatMs,tolerance:Math.min(150,Math.max(65,beatMs*.18),minimumSpacing*.45)};
}
type Match={expectedIndex:number;tapIndex:number;offset:number};
type Candidate={matches:Match[];error:number};
function best(a:Candidate,b:Candidate){return a.matches.length>b.matches.length||a.matches.length===b.matches.length&&a.error<=b.error?a:b;}
export function scoreRhythm(expected:number[],taps:number[],tolerance:number){
  if(!Number.isFinite(tolerance)||tolerance<0||expected.some(x=>!Number.isFinite(x))||taps.some(x=>!Number.isFinite(x)))throw Error("Invalid timings");
  if(expected.some((x,i)=>i>0&&x<expected[i-1])||taps.some((x,i)=>i>0&&x<taps[i-1]))throw Error("Timings must be chronological");
  const dp:Candidate[][]=Array.from({length:expected.length+1},()=>Array.from({length:taps.length+1},()=>({matches:[],error:0})));
  for(let i=1;i<=expected.length;i++)for(let j=1;j<=taps.length;j++){
    let candidate=best(dp[i-1][j],dp[i][j-1]);const offset=taps[j-1]-expected[i-1];
    if(Math.abs(offset)<=tolerance){const before=dp[i-1][j-1];candidate=best(candidate,{matches:[...before.matches,{expectedIndex:i-1,tapIndex:j-1,offset}],error:before.error+Math.abs(offset)});}
    dp[i][j]=candidate;
  }
  const last=dp[expected.length][taps.length];return {matched:last.matches.length,missed:expected.length-last.matches.length,extra:taps.length-last.matches.length,meanError:last.matches.length?Math.round(last.error/last.matches.length):null,matches:last.matches};
}
