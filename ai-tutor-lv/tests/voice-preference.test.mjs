import assert from "node:assert/strict";
import { test } from "node:test";
import { canChooseAzureVoice, parseVoicePreference, resolveVoicePreference, voicePreferenceKey } from "../lib/voice-preference.ts";
import { detectTextLanguage } from "../lib/music/detect-language.ts";
import { speechMarkup } from "../lib/azure-speech.ts";

test("voice settings are account scoped and gated by sign-in, guest status, and config", () => {
  assert.notEqual(voicePreferenceKey("first"), voicePreferenceKey("second"));
  assert.equal(canChooseAzureVoice("first", false, "1"), true);
  assert.equal(canChooseAzureVoice(null, false, "1"), false);
  assert.equal(canChooseAzureVoice("guest-preview", true, "1"), false);
  assert.equal(canChooseAzureVoice("first", false, undefined), false);
  assert.equal(canChooseAzureVoice("first", false, "0"), false);
  assert.equal(resolveVoicePreference(false, "female", "male"), "device");
  assert.equal(resolveVoicePreference(true, "female"), "female");
  assert.equal(resolveVoicePreference(true, "female", "device"), "device");
  assert.equal(resolveVoicePreference(true, "female", "male"), "male");
  assert.equal(parseVoicePreference("nonsense"), "device");
});

test("common different-language answers use the saved gender with the correct Azure locale", () => {
  const cases = [
    ["Tas ir mazs intervals.", "lv", "Everita", "Nils"],
    ["A major third.", "en", "Jenny", "Guy"],
    ["Большая терция.", "ru", "Svetlana", "Dmitry"],
  ];
  for (const [phrase, expected, female, male] of cases) {
    const language = detectTextLanguage(phrase, "lv");
    assert.equal(language, expected);
    assert.ok(speechMarkup(phrase, "female", language).includes(female));
    assert.ok(speechMarkup(phrase, "male", language).includes(male));
  }
});
