"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useVoicePreference } from "@/lib/hooks/useVoicePreference";
import { canChooseAzureVoice, type VoicePreference } from "@/lib/voice-preference";

const copy = {
  lv: { title: "Atbilžu nolasīšana", label: "Noklusējuma balss", device: "Ierīces balss", female: "Microsoft Azure: sieviešu balss", male: "Microsoft Azure: vīriešu balss", help: "Izvēle attiecas uz latviešu, angļu un krievu valodu un saglabājas šajā pārlūkā. Pie katras atbildes vari izvēlēties citu balsi. Azure saņem tikai nolasāmo tekstu, kad nospied «Nolasīt».", error: "Šajā pārlūkā neizdevās saglabāt balss izvēli." },
  en: { title: "Read-aloud", label: "Default voice", device: "Device voice", female: "Microsoft Azure: female voice", male: "Microsoft Azure: male voice", help: "This setting applies to Latvian, English, and Russian and is saved in this browser. You can choose a different voice on each reply. Azure only receives the text to read when you press Play.", error: "The voice preference could not be saved in this browser." },
  ru: { title: "Чтение ответов вслух", label: "Голос по умолчанию", device: "Голос устройства", female: "Microsoft Azure: женский голос", male: "Microsoft Azure: мужской голос", help: "Настройка действует для латышского, английского и русского языков и сохраняется в этом браузере. Для каждого ответа можно выбрать другой голос. Azure получает только текст для чтения после нажатия кнопки.", error: "Не удалось сохранить голос в этом браузере." },
};

export function VoiceReadAloudSettings({ accountId, isGuest, language }: {
  accountId: string | null; isGuest: boolean; language: keyof typeof copy;
}) {
  const enabled = canChooseAzureVoice(accountId, isGuest, process.env.NEXT_PUBLIC_AZURE_TTS_ENABLED);
  const { preference, save } = useVoicePreference(enabled ? accountId : null);
  const [failed, setFailed] = useState(false);
  if (!enabled) return null;
  const labels = copy[language];
  return <Card>
    <CardHeader><CardTitle>{labels.title}</CardTitle></CardHeader>
    <CardContent className="space-y-2">
      <label className="block text-sm font-medium" htmlFor="settings-read-aloud">{labels.label}</label>
      <select id="settings-read-aloud" value={preference} aria-describedby="settings-read-aloud-help"
        className="min-h-11 w-full rounded-md border border-input bg-background px-3 text-sm sm:w-auto"
        onChange={(event) => setFailed(!save(event.target.value as VoicePreference))}>
        <option value="device">{labels.device}</option>
        <option value="female">{labels.female}</option>
        <option value="male">{labels.male}</option>
      </select>
      <p id="settings-read-aloud-help" className="text-sm text-muted-foreground">{labels.help}</p>
      {failed && <p role="status" className="text-sm text-destructive">{labels.error}</p>}
    </CardContent>
  </Card>;
}
