export type DraftModeId = "local" | "cpu" | "online" | "tournament";

export type DraftMode = {
  id: DraftModeId;
  name: string;
  short: string;
  description: string;
  accent: string;
  accent2: string;
  glyph: "users" | "cpu" | "globe" | "trophy";
  status: "available" | "coming-soon";
  setupNote: string;
};

export const DRAFT_MODES: DraftMode[] = [
  {
    id: "local",
    name: "Local 1v1",
    short: "1v1",
    description:
      "Two players share one screen. Pass the device, pick against each other, settle the roster.",
    accent: "#22d3ee",
    accent2: "#67e8f9",
    glyph: "users",
    status: "available",
    setupNote:
      "Both players set their names here, then draft from the same board.",
  },
  {
    id: "cpu",
    name: "Play vs CPU",
    short: "CPU",
    description:
      "Face an AI opponent that reads your board and drafts with intent instead of rolling dice.",
    accent: "#f5a524",
    accent2: "#fbbf24",
    glyph: "cpu",
    status: "available",
    setupNote:
      "Pick the difficulty of the opponent. The CPU takes the second seat automatically.",
  },
  {
    id: "online",
    name: "Online Multiplayer",
    short: "ON",
    description:
      "Head-to-head drafting against a real opponent, turn for turn, with a pick clock.",
    accent: "#a855f7",
    accent2: "#d8b4fe",
    glyph: "globe",
    status: "coming-soon",
    setupNote:
      "Online drafting needs accounts and a live server. Both are planned for a future release.",
  },
  {
    id: "tournament",
    name: "Tournament",
    short: "TRN",
    description:
      "Brackets, seeded entries, tiebreakers and a winner that takes the season.",
    accent: "#e879f9",
    accent2: "#f5d0fe",
    glyph: "trophy",
    status: "coming-soon",
    setupNote:
      "Tournaments need a player pool and a bracket engine. Both are planned for a future release.",
  },
];

export type DraftModeLookup = Record<DraftModeId, DraftMode>;

export const DRAFT_MODE_MAP: DraftModeLookup = DRAFT_MODES.reduce(
  (acc, mode) => {
    acc[mode.id] = mode;
    return acc;
  },
  {} as DraftModeLookup,
);

export const AVAILABLE_DRAFT_MODES = DRAFT_MODES.filter(
  (mode) => mode.status === "available",
);
