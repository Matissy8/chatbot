import assert from "node:assert/strict";
import { test } from "node:test";
import { pickLocalVoice } from "../lib/speech-voice.ts";

test("device playback picks a matching local voice even if a remote match comes first", () => {
  for (const [language, locale] of [["lv","lv-LV"],["en","en-US"],["ru","ru-RU"]]) {
    const remote = { name: "Remote", lang: locale, localService: false };
    const local = { name: "Local", lang: locale.replace("-", "_"), localService: true };
    assert.equal(pickLocalVoice([remote, local], language), local);
    assert.equal(pickLocalVoice([remote, { lang: locale }, { lang: "de-DE", localService: true }], language), undefined);
  }
});
test("prefer exact locale over another local dialect", () => {
  const local = { lang: "en-US", localService: true };
  assert.equal(pickLocalVoice([{lang: "en-GB", localService: true}, local], "en"), local);
});
