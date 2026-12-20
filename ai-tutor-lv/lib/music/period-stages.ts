import type { PeriodStage } from "./period-types";

export const PERIOD_STAGES: Record<PeriodStage, { label: string; bars: 8 | 16; events?: number; rhythm: string }> = {
  1: { label: "1. Sarežģīts ritms", bars: 8, rhythm: "Visas 8 atbalstītās ritma vērtības un vienkārša harmonija." },
  2: { label: "2. Sarežģīta harmonija", bars: 8, events: 64, rhythm: "64 atšķirīgi četrbalsīgi salikumi, visi astotdaļās." },
  3: { label: "3. Ritms un harmonija", bars: 16, events: 64, rhythm: "64 atšķirīgi salikumi un jaukts ritms." },
  4: { label: "4. Eksperts", bars: 16, events: 64, rhythm: "64 salikumi, atšķirīgs ritms starp balsīm un visi D7 apvērsumi." },
};
