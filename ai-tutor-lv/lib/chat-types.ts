import type { MusicalPeriodData, PeriodRequirements, ValidationReport } from "@/lib/music/period-types";

export type ChatImage = {
  data: string;
  mediaType: "image/jpeg" | "image/png" | "image/webp" | "image/gif";
};

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  image?: ChatImage;
  // Generated periods are shown as sheet music below the text; they live only in the open conversation.
  period?: MusicalPeriodData;
  validation?: ValidationReport;
  exerciseRequirements?: PeriodRequirements;
  highlightedMeasures?: number[];
  // Locally generated failure notice; it is not a real answer, so it offers no save/read/refine actions.
  isError?: boolean;
};
