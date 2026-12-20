import type { MusicalPeriodData, PeriodMode, PeriodRequirements } from "./period-types";

export function fullPeriodRequirements(request: PeriodRequirements): PeriodRequirements {
  return { ...request, mode: "satb_period" };
}

/** Keep the checked voices server-side, returning only the requested exercise. */
export function projectPeriod(period: MusicalPeriodData, mode: PeriodMode): MusicalPeriodData {
  if (period.mode !== "satb_period") throw new Error("Vienas balss uzdevumam nepieciešams pilns SATB periods.");
  if (mode === "satb_period") return period;
  const bassOnly = mode === "bass_only";
  const label = bassOnly ? "basa uzdevums" : "soprāna uzdevums";
  return {
    ...period,
    mode,
    title: period.generationStage ? `${period.title} · ${label}` : `${period.keyNameLv} · ${label}`,
    descriptionLv: bassOnly
      ? "No pārbaudītas četrbalsības atstāts tikai bass ar funkciju un ciparu basa apzīmējumiem."
      : "No pārbaudītas četrbalsības atstāta tikai soprāna melodija harmonizēšanai.",
    measures: period.measures.map(measure => ({
      measureNumber: measure.measureNumber,
      cadenceLabel: measure.cadenceLabel,
      ...(bassOnly ? { bass: measure.bass } : {
        soprano: measure.soprano?.map(({ step, accidental, octave, duration, isRest, tieToNext }) =>
          ({ step, accidental, octave, duration, isRest, tieToNext })),
      }),
    })),
  };
}
