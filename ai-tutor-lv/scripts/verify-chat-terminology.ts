import assert from "node:assert/strict";
import { LATVIAN_MUSIC_TERMINOLOGY_RULES, getLatvianTerminologyReply } from "../lib/music/chat-terminology";
import { generateTutorReply, LATVIAN_STYLE_RULES } from "../lib/ai-provider";

async function main() {
  const cases: ReadonlyArray<readonly [string, RegExp]> = [
    ["sm4 vai pm4?", /\*\*pm4\*\*.*nevis sm4/],
    ["Kā pareizi raksta: pm4 vai sm4?", /\*\*pm4\*\*.*nevis sm4/],
    ["sm4", /pamazināta kvarta \(4 pustoņi\)/],
    ["Ko nozīmē pm4 intervāls?", /pamazināta kvarta \(4 pustoņi\)/],
    ["Kas ir pl4?", /palielināta kvarta \(6 pustoņi\).*F–H/u],
    ["Ko nozīmē pm5?", /pamazināta kvinta \(6 pustoņi\).*H–F/u],
    ["Kas ir tritons?", /pl4.*pm5/],
    ["Paskaidro paplašināto kvartu", /palielināta kvarta/],
    ["Kas ir t4?", /tīra kvarta \(5 pustoņi\)/],
    ["Kas ir t1?", /tīra prīma \(0 pustoņu\)/],
    ["Kas ir m2?", /maza sekunda \(1 pustonis\)/],
    ["Kas ir l3?", /liela terca \(4 pustoņi\)/],
    ["Kā apzīmē palielinātu sekundu?", /pl2.*3 pustoņi/],
  ];
  for (const [question, answer] of cases) assert.match(getLatvianTerminologyReply(question) ?? "", answer, question);

  const untargeted = [
    "What is pm4?", "Kas ir pm4? Atbildi angliski.",
    "Citē precīzi: «sm4»", "Koda mainīgais ir `sm4`",
    "Kā uzbūvēt pm4 no Re un atrisināt to tonalitātē?",
    "Vai šis telefons saucas m3?", "pl40",
  ];
  for (const question of untargeted) assert.equal(getLatvianTerminologyReply(question), undefined, question);
  assert.match(LATVIAN_MUSIC_TERMINOLOGY_RULES, /prīma, sekunda, terca/);
  assert.match(LATVIAN_STYLE_RULES, /pm4 = pamazināta kvarta, 4/);
  assert.match(LATVIAN_STYLE_RULES, /H apzīmē si, B apzīmē si bemolu/);

  const guest = (content: string, language: "lv" | "en" | "ru" = "lv") =>
    generateTutorReply({ messages: [{ role: "user", content }], language, allowProviders: false });
  assert.match(await guest("Vai pm4 vai sm4 ir pareizi uzrakstīts?"), /pm4/);
  assert.match(await guest("Explain the rhythm in 6/8", "en"), /A time signature/);
  assert.match(await guest("Kas ir 6/8 taktsmērs?"), /divās grupās pa trim/);
  assert.match(await guest("Kas ir dominantes septakords?"), /Dominantes septakords/);
  assert.doesNotMatch(await guest("Kas ir ievadseptakords?"), /Dominantes septakords/);
  console.log(`Chat terminology: ${cases.length + untargeted.length + 8} assertions passed.`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
