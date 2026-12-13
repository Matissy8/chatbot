"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";

const VIDEO_ID = "fuPrcnpIRx8";
const ORCHESTRA_URL =
  "https://www.hr-sinfonieorchester.de/media/videos/konzert-video-archiv/beethoven-5-sinfonie,video-beethoven-sinfonie-5-100.html";

const OPTIONS = [
  { id: "short-short-short-long", label: "Trīs īsas skaņas un viena gara" },
  { id: "long-short-short-short", label: "Viena gara skaņa un trīs īsas" },
  { id: "three-equal", label: "Trīs vienāda garuma skaņas" },
] as const;

const CORRECT_ID = "short-short-short-long";
type AnswerId = (typeof OPTIONS)[number]["id"];

export interface MusicLiteratureClipConfig {
  embeddingEnabled?: boolean;
  startSeconds?: number;
  endSeconds?: number;
}

function isValidSecond(value?: number): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function formatSeconds(totalSeconds: number): string {
  return `${Math.floor(totalSeconds / 60)}:${String(totalSeconds % 60).padStart(2, "0")}`;
}

export function MusicLiteratureExercise({ clip }: { clip?: MusicLiteratureClipConfig }) {
  const [playerOpen, setPlayerOpen] = useState(false);
  const [audioFailed, setAudioFailed] = useState(false);
  const [selected, setSelected] = useState<AnswerId | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const headingId = useId();
  const audioDescriptionId = useId();
  const playerId = useId();
  const radioName = useId();
  const firstRadio = useRef<HTMLInputElement>(null);

  const start = clip?.startSeconds;
  const end = clip?.endSeconds;
  const range = isValidSecond(start) && isValidSecond(end) && end > start ? { start, end } : null;
  const watchUrl = new URL("https://www.youtube.com/watch");
  watchUrl.searchParams.set("v", VIDEO_ID);
  const embedParams = new URLSearchParams({ autoplay: "0" });
  if (range) {
    watchUrl.searchParams.set("t", `${range.start}s`);
    embedParams.set("start", String(range.start));
    embedParams.set("end", String(range.end));
  }

  function checkAnswer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (selected !== null && !submitted) setSubmitted(true);
  }

  function reset() {
    setSelected(null);
    setSubmitted(false);
    requestAnimationFrame(() => firstRadio.current?.focus());
  }

  return (
    <section aria-labelledby={headingId} lang="lv" className="mx-auto w-full max-w-2xl">
      <Card>
        <CardHeader>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Mūzikas literatūra
          </p>
          <h2 id={headingId} className="text-lg font-semibold leading-snug sm:text-xl">
            Ludvigs van Bēthovens: 5. simfonija do minorā, op. 67
          </h2>
          <CardDescription>
            I daļa: <span lang="it">Allegro con brio</span>
          </CardDescription>
        </CardHeader>

        <form onSubmit={checkAnswer}>
          <CardContent className="space-y-5 pb-4">
            <div className="space-y-3 rounded-lg border bg-muted/30 p-3 sm:p-4">
              <p>Klausies pirmās daļas sākuma motīvu.</p>
              <audio
                aria-label="Atskaņot Bēthovena simfonijas sākuma motīvu"
                aria-describedby={audioDescriptionId}
                controls
                preload="none"
                className="w-full min-w-0"
                src="/maestro-audio/beethoven5-opening.mp3"
                onError={() => setAudioFailed(true)}
              />
              <p id={audioDescriptionId} className="text-xs text-muted-foreground">
                Maestro sintezēts fragments. Zemāk vari noklausīties arī orķestra ierakstu.
              </p>
              {audioFailed && (
                <p role="status" className="text-sm text-destructive">
                  Fragmentu neizdevās atskaņot. Vari noklausīties orķestra ierakstu, izmantojot saiti zemāk.
                </p>
              )}
              {range && (
                <p className="text-xs text-muted-foreground">
                  Fragments: {formatSeconds(range.start)}–{formatSeconds(range.end)}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <a className="underline underline-offset-4" href={watchUrl.toString()} target="_blank" rel="noopener noreferrer">
                  Atvērt pakalpojumā YouTube
                </a>
                <a className="underline underline-offset-4" href={ORCHESTRA_URL} target="_blank" rel="noopener noreferrer">
                  Orķestra oficiālais ieraksts
                </a>
              </div>
              <p className="text-xs text-muted-foreground">
                Ierakstā spēlē Frankfurtes Radio simfoniskais orķestris, diriģē Andrés Orozco-Estrada.
              </p>

              {clip?.embeddingEnabled && (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    aria-expanded={playerOpen}
                    aria-controls={playerId}
                    onClick={() => setPlayerOpen((open) => !open)}
                  >
                    {playerOpen ? "Noņemt atskaņotāju" : "Ielādēt YouTube atskaņotāju"}
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    Ielādējot atskaņotāju, pārlūks savienosies ar YouTube. Ja klips neatskaņojas, izmanto saiti.
                  </p>
                  <div id={playerId} hidden={!playerOpen}>
                    {playerOpen && (
                      <iframe
                        allow="encrypted-media; fullscreen; picture-in-picture"
                        allowFullScreen
                        className="aspect-video w-full rounded-md border"
                        referrerPolicy="strict-origin-when-cross-origin"
                        src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?${embedParams}`}
                        title="Bēthovena 5. simfonija, Frankfurtes Radio simfoniskais orķestris"
                      />
                    )}
                  </div>
                </>
              )}
            </div>

            <fieldset className="space-y-2">
              <legend className="mb-2 text-base font-semibold">
                Kāds ritmiskais zīmējums dzirdams pirmās daļas sākumā?
              </legend>
              {OPTIONS.map((option, index) => {
                const chosen = selected === option.id;
                const correct = submitted && option.id === CORRECT_ID;
                const wrong = submitted && chosen && !correct;
                return (
                  <label key={option.id} className={`flex min-h-11 cursor-pointer flex-wrap items-center gap-2 rounded-lg border bg-background p-3 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring ${correct || (chosen && !submitted) ? "border-primary" : ""} ${wrong ? "border-destructive" : ""}`}>
                    <input
                      ref={index === 0 ? firstRadio : undefined}
                      className="size-4 shrink-0 accent-primary focus-visible:ring-2 focus-visible:ring-ring"
                      type="radio"
                      name={radioName}
                      value={option.id}
                      checked={chosen}
                      disabled={submitted}
                      onChange={() => setSelected(option.id)}
                    />
                    <span>{option.label}</span>
                    {correct && <span className="text-xs font-semibold">Pareizā atbilde</span>}
                    {wrong && <span className="text-xs font-semibold">Tava atbilde</span>}
                  </label>
                );
              })}
            </fieldset>

            <div aria-live="polite" aria-atomic="true">
              {submitted && (
                <div className="space-y-1 rounded-lg border bg-muted/40 p-3">
                  <p className="font-semibold">{selected === CORRECT_ID ? "Pareizi!" : "Nepareizi."}</p>
                  <p>Motīvā dzird trīs īsas notis un vienu garu noti, ko paildzina fermāta.</p>
                </div>
              )}
            </div>
          </CardContent>

          <CardFooter>
            {submitted ? (
              <Button key="retry" type="button" variant="outline" onClick={reset}>Mēģināt vēlreiz</Button>
            ) : (
              <Button key="submit" type="submit" disabled={selected === null}>Pārbaudīt atbildi</Button>
            )}
          </CardFooter>
        </form>
      </Card>
    </section>
  );
}
