import assert from "node:assert/strict";
import { test } from "node:test";
import { getAzureSpeechConfig, readSpeechRequest, speechMarkup, synthesizeSpeech } from "../lib/azure-speech.ts";
import { getMessageSpeechText, splitCloudSpeech } from "../lib/speech-text.ts";

const req = (body) => new Request("http://localhost/api/tts", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

test("opt in is required; region is constrained to an Azure region label", () => {
  const values = { NEXT_PUBLIC_AZURE_TTS_ENABLED: "1", AZURE_SPEECH_REGION: "westeurope", AZURE_SPEECH_KEY: "placeholder" };
  assert.deepEqual(getAzureSpeechConfig(values), { region: "westeurope", key: "placeholder" });
  assert.equal(getAzureSpeechConfig({ ...values, NEXT_PUBLIC_AZURE_TTS_ENABLED: "0" }), null);
  assert.equal(getAzureSpeechConfig({ ...values, AZURE_SPEECH_REGION: "foo.example.org" }), null);
});

test("request requires an allowlisted voice, a bounded body, and valid speech text", async () => {
  assert.deepEqual(await readSpeechRequest(req({ voice: "female", text: " Ā \u0000B " })), { voice: "female", text: "Ā B", language: "lv" });
  for (const body of [{ voice: "other", text: "Ā" }, { voice: "male", text: " " }, { voice: "male", text: "x".repeat(4_001) }, { voice: "male", text: "x".repeat(40_001) }]) {
    assert.equal(await readSpeechRequest(req(body)), null);
  }
});

test("Microsoft gets escaped SSML and only a fixed voice and host", async () => {
  const text = '<break time="5s"/> & <test>';
  assert.ok(speechMarkup(text, "female").includes('name="lv-LV-EveritaNeural"'));
  const config = { region: "westeurope", key: "placeholder" };
  const audio = await synthesizeSpeech(config, text, "male", async (url, init) => {
    assert.equal(url, "https://westeurope.tts.speech.microsoft.com/cognitiveservices/v1");
    assert.ok(init.body.includes('name="lv-LV-NilsNeural"'));
    assert.ok(init.body.includes("&lt;break time=&quot;5s&quot;/&gt; &amp; &lt;test&gt;"));
    assert.equal(init.redirect, "error");
    return new Response(new Uint8Array([0x49, 0x44, 0x33]), { headers: { "Content-Type": "audio/mpeg" } });
  });
  assert.equal(audio.byteLength, 3);
  await assert.rejects(() => synthesizeSpeech(config, "hi", "male", async () => new Response("No audio")));
});

test("selection plays only within the target message and no selection reads full text", () => {
  const inside = {};
  const outside = {};
  const root = { contains: (node) => node === inside };
  const select = (startContainer, endContainer) => ({
    rangeCount: 1, isCollapsed: false, getRangeAt: () => ({ startContainer, endContainer }), toString: () => " atlasīts ",
  });
  assert.equal(getMessageSpeechText(root, select(inside, inside), "visa atbilde"), "atlasīts");
  assert.equal(getMessageSpeechText(root, select(inside, outside), "visa atbilde"), "");
  assert.equal(getMessageSpeechText(root, select(outside, outside), "visa atbilde"), "");
  assert.equal(getMessageSpeechText(root, null, "visa atbilde"), "visa atbilde");
  assert.equal(getMessageSpeechText(root, { isCollapsed: true }, "visa atbilde"), "visa atbilde");
});

test("whole long messages split losslessly without cutting emoji", () => {
  const content = "x".repeat(3999) + "🎶" + "z".repeat(4001);
  const chunks = splitCloudSpeech(content);
  assert.ok(chunks.every((chunk) => chunk.length <= 4000));
  assert.equal(chunks.join(""), content);
});

test("all six voices use the correct SSML locale and reject a foreign language code", async () => {
  const cases = {
    lv: ["lv-LV", "Everita", "Nils"],
    en: ["en-US", "Jenny", "Guy"],
    ru: ["ru-RU", "Svetlana", "Dmitry"],
  };
  for (const [language, [locale, female, male]] of Object.entries(cases)) {
    for (const [voice, name] of [["female", female], ["male", male]]) {
      const input = await readSpeechRequest(req({ voice, language, text: "Sample" }));
      assert.equal(input.language, language);
      const markup = speechMarkup(input.text, input.voice, input.language);
      assert.ok(markup.includes('xml:lang="' + locale + '"'));
      assert.ok(markup.includes('name="' + locale + "-" + name + 'Neural"'));
    }
  }
  assert.equal(await readSpeechRequest(req({ voice: "male", language: "de", text: "Sample" })), null);
});
