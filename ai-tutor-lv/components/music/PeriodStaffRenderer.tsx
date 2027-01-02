"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { translate } from "@/lib/i18n";
import { localizePeriodIssue,localizePeriodTitle,localizePeriodDescription } from "@/lib/period-ui-localization";
import { useAppSession } from "@/components/providers/app-provider";
import {
  Accidental,
  Annotation,
  Barline,
  Beam,
  Dot,
  Formatter,
  Renderer,
  Stave,
  StaveConnector,
  StaveNote,
  Stem,
  Voice,
} from "vexflow";
import { Play, Square, AlertTriangle, CheckCircle2 } from "lucide-react";
import {
  DURATION_TICKS,
  TIME_SIGNATURE_TICKS,
  mapLatvianKeyToVexFlow,
  periodDurationToVexFlow,
  resolveMeasureAccidentals,
  toMidi,
  toVexFlowKey,
  type MusicalPeriodData,
  type PeriodNote,
  type ValidationReport,
  type VoiceName,
} from "@/lib/music/period-types";
import { useChordVolume } from "@/lib/hooks/useChordVolume";
import { ChordVolumeControl } from "@/components/music/ChordVolumeControl";

interface PeriodStaffRendererProps {
  period: MusicalPeriodData;
  validation?: ValidationReport;
  highlightedMeasures?: number[];
}

const ERROR_COLOR = "#dc2626";

function buildVexFlowVoice(
  notes: PeriodNote[],
  clef: "treble" | "bass",
  stemDirection: number,
  keySig: string,
  timeSignature: string,
  attachAnnotations: boolean,
  measureHasError: boolean
) {
  const accidentals = resolveMeasureAccidentals(notes, keySig);
  const tickables: StaveNote[] = [];
  const beamCandidates: StaveNote[] = [];

  notes.forEach((n, idx) => {
    const vfKey = n.isRest
      ? clef === "bass"
        ? "d/3"
        : "b/4"
      : toVexFlowKey(n.step, n.octave);

    const durationSpec = periodDurationToVexFlow(n.duration, Boolean(n.isRest));
    const staveNote = new StaveNote({
      keys: [vfKey],
      duration: durationSpec.vexDuration,
      clef,
    });
    staveNote.setStemDirection(stemDirection);

    if (n.duration.endsWith(".")) {
      Dot.buildAndAttach([staveNote], { all: true });
    }

    if (measureHasError) {
      staveNote.setStyle({ fillStyle: ERROR_COLOR, strokeStyle: ERROR_COLOR });
    }

    const acc = accidentals[idx];
    if (acc && !n.isRest) {
      staveNote.addModifier(new Accidental(acc), 0);
    }

    if (attachAnnotations && (n.harmonicFunction || n.figuredBass)) {
      const labelText = [n.harmonicFunction, n.figuredBass]
        .filter(Boolean)
        .join(" ");
      const ann = new Annotation(labelText)
        .setVerticalJustification(Annotation.VerticalJustify.BOTTOM)
        .setJustification(Annotation.HorizontalJustify.CENTER)
        .setFont("Arial", 10, "bold");
      staveNote.addModifier(ann, 0);
    }

    tickables.push(staveNote);

    if (
      !n.isRest &&
      (n.duration === "8" || n.duration === "8." || n.duration === "16")
    ) {
      beamCandidates.push(staveNote);
    }
  });

  const [numBeatsStr, beatValueStr] = timeSignature.split("/");
  const voice = new Voice({
    numBeats: Number(numBeatsStr) || 4,
    beatValue: Number(beatValueStr) || 4,
  });
  voice.setStrict(false);
  voice.addTickables(tickables);

  const beams =
    beamCandidates.length >= 2
      ? Beam.generateBeams(beamCandidates, { stemDirection })
      : [];

  return { voice, beams, tickables };
}

export function PeriodStaffRenderer({
  period,
  validation,
  highlightedMeasures,
}: PeriodStaffRendererProps) {
  const { language } = useAppSession();
  const tr = (text: string) => translate(language,text);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const stopTimersRef = useRef<number[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const componentId = useId();
  const { volume, effectiveVolume, isMuted, setVolume, toggleMute } =
    useChordVolume();

  // A string key keeps the effect from re-running when the parent passes a fresh array with the same measures.
  const errorMeasureKey = useMemo(() => {
    const measures = new Set<number>([
      ...(highlightedMeasures ?? []),
      ...(validation?.errors.map((e) => e.measureNumber) ?? []),
    ]);
    return Array.from(measures).sort((a, b) => a - b).join(",");
  }, [highlightedMeasures, validation]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = "";

    const errorMeasureSet = new Set<number>(
      errorMeasureKey ? errorMeasureKey.split(",").map(Number) : []
    );

    const isGrandStaff = period.mode === "satb_period";
    const singleClef: "treble" | "bass" =
      period.mode === "bass_only" ? "bass" : "treble";

    const barsPerSystem = 4;
    const systemsCount = Math.ceil(period.measures.length / barsPerSystem);

    const leftMargin = 20;
    const firstBarExtra = 78;
    const regularBarWidth = 215;
    const systemWidth =
      leftMargin + firstBarExtra + barsPerSystem * regularBarWidth + 20;

    const systemHeight = isGrandStaff ? 225 : 135;
    const totalHeight = systemsCount * systemHeight + 30;

    try {
      const renderer = new Renderer(container, Renderer.Backends.SVG);
      renderer.resize(systemWidth, totalHeight);
      const ctx = renderer.getContext();

      const vfKey = mapLatvianKeyToVexFlow(
        period.keyNameLv,
        period.vexflowKeySignature
      );

      for (let sysIdx = 0; sysIdx < systemsCount; sysIdx++) {
        const startIdx = sysIdx * barsPerSystem;
        const sysMeasures = period.measures.slice(
          startIdx,
          startIdx + barsPerSystem
        );
        const yTop = 25 + sysIdx * systemHeight;
        const yBass = yTop + 95;

        let cursorX = leftMargin;

        sysMeasures.forEach((measure, barIdxInSys) => {
          const isFirstInSystem = barIdxInSys === 0;
          const isVeryFirstBar = sysIdx === 0 && barIdxInSys === 0;
          const isVeryLastBar =
            sysIdx === systemsCount - 1 &&
            barIdxInSys === sysMeasures.length - 1;
          const isSentenceEnd = measure.measureNumber === period.lengthBars / 2;

          const barWidth = isFirstInSystem
            ? regularBarWidth + firstBarExtra
            : regularBarWidth;
          const hasError = errorMeasureSet.has(measure.measureNumber);

          const staveTop = new Stave(cursorX, yTop, barWidth);

          if (isFirstInSystem) {
            staveTop.addClef(isGrandStaff ? "treble" : singleClef);
            staveTop.addKeySignature(vfKey);
            if (isVeryFirstBar) {
              staveTop.addTimeSignature(period.timeSignature);
            }
          }

          if (isVeryLastBar) {
            staveTop.setEndBarType(Barline.type.END);
          } else if (isSentenceEnd) {
            staveTop.setEndBarType(Barline.type.DOUBLE);
          }

          staveTop.setContext(ctx).draw();

          let staveBass: Stave | null = null;
          if (isGrandStaff) {
            staveBass = new Stave(cursorX, yBass, barWidth);
            if (isFirstInSystem) {
              staveBass.addClef("bass");
              staveBass.addKeySignature(vfKey);
              if (isVeryFirstBar) {
                staveBass.addTimeSignature(period.timeSignature);
              }
            }
            if (isVeryLastBar) {
              staveBass.setEndBarType(Barline.type.END);
            } else if (isSentenceEnd) {
              staveBass.setEndBarType(Barline.type.DOUBLE);
            }
            staveBass.setContext(ctx).draw();

            if (isFirstInSystem) {
              new StaveConnector(staveTop, staveBass)
                .setType("brace")
                .setContext(ctx)
                .draw();
              new StaveConnector(staveTop, staveBass)
                .setType("single")
                .setContext(ctx)
                .draw();
            }

            if (isVeryLastBar) {
              new StaveConnector(staveTop, staveBass)
                .setType("boldDoubleRight")
                .setContext(ctx)
                .draw();
            } else {
              new StaveConnector(staveTop, staveBass)
                .setType("singleRight")
                .setContext(ctx)
                .draw();
            }
          }

          const formatter = new Formatter();
          const voicesToFormat: Voice[] = [];
          const drawJobs: Array<{
            voice: Voice;
            stave: Stave;
            beams: Beam[];
            tickables: StaveNote[];
            voiceName: VoiceName;
          }> = [];

          if (period.mode === "soprano_only" && measure.soprano?.length) {
            const built = buildVexFlowVoice(
              measure.soprano,
              "treble",
              Stem.UP,
              vfKey,
              period.timeSignature,
              true,
              hasError
            );
            formatter.joinVoices([built.voice]);
            voicesToFormat.push(built.voice);
            drawJobs.push({ ...built, stave: staveTop, voiceName: "soprano" });
          } else if (period.mode === "bass_only" && measure.bass?.length) {
            const built = buildVexFlowVoice(
              measure.bass,
              "bass",
              Stem.DOWN,
              vfKey,
              period.timeSignature,
              true,
              hasError
            );
            formatter.joinVoices([built.voice]);
            voicesToFormat.push(built.voice);
            drawJobs.push({ ...built, stave: staveTop, voiceName: "bass" });
          } else if (isGrandStaff && staveBass) {
            const topVoices: Voice[] = [];
            const bottomVoices: Voice[] = [];

            if (measure.soprano?.length) {
              const sBuilt = buildVexFlowVoice(
                measure.soprano,
                "treble",
                Stem.UP,
                vfKey,
                period.timeSignature,
                false,
                hasError
              );
              topVoices.push(sBuilt.voice);
              voicesToFormat.push(sBuilt.voice);
              drawJobs.push({ ...sBuilt, stave: staveTop, voiceName: "soprano" });
            }
            if (measure.alto?.length) {
              const aBuilt = buildVexFlowVoice(
                measure.alto,
                "treble",
                Stem.DOWN,
                vfKey,
                period.timeSignature,
                false,
                hasError
              );
              topVoices.push(aBuilt.voice);
              voicesToFormat.push(aBuilt.voice);
              drawJobs.push({ ...aBuilt, stave: staveTop, voiceName: "alto" });
            }
            if (measure.tenor?.length) {
              const tBuilt = buildVexFlowVoice(
                measure.tenor,
                "bass",
                Stem.UP,
                vfKey,
                period.timeSignature,
                false,
                hasError
              );
              bottomVoices.push(tBuilt.voice);
              voicesToFormat.push(tBuilt.voice);
              drawJobs.push({ ...tBuilt, stave: staveBass, voiceName: "tenor" });
            }
            if (measure.bass?.length) {
              const bBuilt = buildVexFlowVoice(
                measure.bass,
                "bass",
                Stem.DOWN,
                vfKey,
                period.timeSignature,
                true,
                hasError
              );
              bottomVoices.push(bBuilt.voice);
              voicesToFormat.push(bBuilt.voice);
              drawJobs.push({ ...bBuilt, stave: staveBass, voiceName: "bass" });
            }

            if (topVoices.length > 0) formatter.joinVoices(topVoices);
            if (bottomVoices.length > 0) formatter.joinVoices(bottomVoices);
          }

          if (voicesToFormat.length > 0) {
            const availableWidth = Math.max(
              90,
              barWidth - (isFirstInSystem ? firstBarExtra + 15 : 22)
            );
            formatter.format(voicesToFormat, availableWidth);
          }

          for (const job of drawJobs) {
            job.voice.draw(ctx, job.stave);
            job.beams.forEach((b) => b.setContext(ctx).draw());
            job.tickables.forEach((t) => {
              const el = t.getSVGElement();
              if (el) {
                el.classList.add("vf-period-note");
                el.setAttribute("data-measure", String(measure.measureNumber));
                el.setAttribute("data-voice", job.voiceName);
              }
            });
          }

          cursorX += barWidth;
        });
      }

      // The renderer pins the container to the pixel size; the SVG must scale with the card instead.
      container.style.width = "";
      container.style.height = "";
      const svg = container.querySelector("svg");
      if (svg) {
        svg.setAttribute("viewBox", `0 0 ${systemWidth} ${totalHeight}`);
        svg.removeAttribute("width");
        svg.removeAttribute("height");
        svg.style.width = "100%";
        svg.style.height = "auto";
      }
    } catch (error) {
      console.error("Unable to render the musical period:", error);
      const message = document.createElement("p");
      message.setAttribute("role", "alert");
      message.className = "text-xs text-red-600";
      message.textContent = translate(language,"Neizdevās uzzīmēt nošu līnijkopu.");
      container.replaceChildren(message);
    }

    return () => {
      container.innerHTML = "";
    };
  }, [period, errorMeasureKey, language]);

  const stopPlayback = () => {
    stopTimersRef.current.forEach((id) => window.clearTimeout(id));
    stopTimersRef.current = [];
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setIsPlaying(false);
  };

  useEffect(() => {
    return () => {
      stopTimersRef.current.forEach((id) => window.clearTimeout(id));
      stopTimersRef.current = [];
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  const handlePlay = () => {
    if (isPlaying) {
      stopPlayback();
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    audioCtxRef.current = ctx;
    setIsPlaying(true);

    if (effectiveVolume <= 0) {
      const totalMs = 100;
      const tId = window.setTimeout(() => stopPlayback(), totalMs);
      stopTimersRef.current.push(tId);
      return;
    }

    const masterGain = ctx.createGain();
    masterGain.gain.value = effectiveVolume * 0.75;
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-16, ctx.currentTime);
    compressor.knee.setValueAtTime(12, ctx.currentTime);
    compressor.ratio.setValueAtTime(6, ctx.currentTime);
    compressor.attack.setValueAtTime(0.005, ctx.currentTime);
    compressor.release.setValueAtTime(0.15, ctx.currentTime);
    masterGain.connect(compressor);
    compressor.connect(ctx.destination);

    const secondsPer16th = 0.17; // approx. 88 BPM quarter notes
    const barTicks = TIME_SIGNATURE_TICKS[period.timeSignature];
    const totalTicks = period.measures.length * barTicks;
    const voices: VoiceName[] = ["soprano", "alto", "tenor", "bass"];

    period.measures.forEach((m, mIdx) => {
      const barOffsetSec = mIdx * barTicks * secondsPer16th;

      voices.forEach((v) => {
        const list = m[v];
        if (!list?.length) return;
        let tickCursor = 0;

        list.forEach((n) => {
          const ticks = DURATION_TICKS[n.duration] ?? 4;
          const durSec = ticks * secondsPer16th;

          if (!n.isRest) {
            const midi = toMidi(n);
            const freq = 440 * Math.pow(2, (midi - 69) / 12);
            const startTime =
              ctx.currentTime +
              0.08 +
              barOffsetSec +
              tickCursor * secondsPer16th;

            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = v === "bass" ? "triangle" : "sine";
            osc.frequency.setValueAtTime(freq, startTime);

            const baseVol = v === "soprano" ? 0.14 : 0.09;
            gain.gain.setValueAtTime(0.001, startTime);
            gain.gain.exponentialRampToValueAtTime(baseVol, startTime + 0.02);
            gain.gain.exponentialRampToValueAtTime(
              0.001,
              startTime + durSec * 0.92
            );

            osc.connect(gain);
            gain.connect(masterGain);
            osc.start(startTime);
            osc.stop(startTime + durSec);
          }

          tickCursor += ticks;
        });
      });
    });

    const totalMs = (totalTicks * secondsPer16th + 0.4) * 1000;
    const tId = window.setTimeout(() => stopPlayback(), totalMs);
    stopTimersRef.current.push(tId);
  };

  return (
    <div
      id={`period-card-${componentId}`}
      className="space-y-3 rounded-2xl border border-border bg-card p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-foreground sm:text-base">
            {localizePeriodTitle(period,language)}
          </h3>
          <p className="text-xs text-muted-foreground">
            {tr(period.keyNameLv)} • {period.timeSignature} • {tr("{n} taktis").replace("{n}",String(period.lengthBars))}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ChordVolumeControl
            volume={volume}
            isMuted={isMuted}
            onVolumeChange={setVolume}
            onToggleMute={toggleMute}
          />
          <button
            type="button"
            onClick={handlePlay}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition hover:opacity-95 sm:text-sm"
          >
            {isPlaying ? (
              <>
                <Square className="h-4 w-4 fill-current" />
                <span>{tr("Apturēt")}</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-current" />
                <span>{tr("Atskaņot partitūru")}</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-white p-3 text-black">
        <div ref={containerRef} className="min-w-[540px]" />
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
        {localizePeriodDescription(period,language)}
      </p>

      {validation && (
        <div
          className={`space-y-1 rounded-xl border px-3.5 py-2.5 text-xs ${
            validation.isValid
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200"
          }`}
        >
          <div className="flex items-center gap-1.5 font-semibold">
            {validation.isValid ? (
              <>
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{tr("Automātiskās harmonijas pārbaudes izturētas.")}</span>
              </>
            ) : (
              <>
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{tr("Atklātas nianses, kuras vērts pārbaudīt kopā ar skolotāju:")}</span>
              </>
            )}
          </div>
          {validation.warnings.filter(item => item.code === "CUSTOM_NOT_FULLY_VERIFIED").map(item => (
            <p key={item.code} className="pl-5">{localizePeriodIssue(item.messageLv,language)}</p>
          ))}
          {validation.errors.slice(0, 4).map((err, i) => (
            <p key={i} className="pl-5">
              • {localizePeriodIssue(err.messageLv,language)}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

export default PeriodStaffRenderer;
