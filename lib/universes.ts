export type UniverseId =
  | "marvel"
  | "dc"
  | "anime"
  | "cartoons"
  | "movies"
  | "games"
  | "multiverse";

export type Universe = {
  id: UniverseId;
  name: string;
  short: string;
  tagline: string;
  description: string;
  accent: string;
  accent2: string;
  glyph:
    | "shield"
    | "bolt"
    | "spark"
    | "bubbles"
    | "clapper"
    | "pad"
    | "layers";
  roles: string[];
  roster: string;
};

export const UNIVERSES: Universe[] = [
  {
    id: "marvel",
    name: "Marvel",
    short: "MV",
    tagline: "Heroes, villains and everything between",
    description:
      "Titans of the silver age and the modern era. Cosmic heavyweights, street-level tacticians and the heirs to the mantle.",
    accent: "#e11d48",
    accent2: "#f97316",
    glyph: "shield",
    roles: ["Captain", "Heavy", "Bruiser", "Speedster", "Tech", "Support"],
    roster: "40 characters ready to draft",
  },
  {
    id: "dc",
    name: "DC",
    short: "DC",
    tagline: "Legacy icons and forensic-level heroes",
    description:
      "Speedsters, vigilantes and demi-gods. A roster where a single technique can flip an entire matchup.",
    accent: "#2563eb",
    accent2: "#38bdf8",
    glyph: "bolt",
    roles: ["Captain", "Justice", "Speedster", "Tank", "Support", "Mystic"],
    roster: "40 characters ready to draft",
  },
  {
    id: "anime",
    name: "Anime",
    short: "AN",
    tagline: "Shonen, seinen and beyond",
    description:
      "Ninja, mages, devils and martial artists. Power ceilings are absurd here, so every draft is a balancing act.",
    accent: "#8b5cf6",
    accent2: "#d946ef",
    glyph: "spark",
    roles: ["Captain", "Jutsu", "Taijutsu", "Summon", "Support", "Tank"],
    roster: "40 characters ready to draft",
  },
  {
    id: "cartoons",
    name: "Cartoons",
    short: "CT",
    tagline: "Toons that punch above their weight",
    description:
      "Saturday-morning chaos with cosmic consequences. Rubber, magic, gadgets and pure spite.",
    accent: "#f59e0b",
    accent2: "#facc15",
    glyph: "bubbles",
    roles: ["Captain", "Wildcard", "Gadget", "Tank", "Support", "Healer"],
    roster: "40 characters ready to draft",
  },
  {
    id: "movies",
    name: "Movies",
    short: "FL",
    tagline: "Icons from the big screen",
    description:
      "Franchise pillars, cult favourites and the occasional villain who out-scores the entire roster.",
    accent: "#ec4899",
    accent2: "#a855f7",
    glyph: "clapper",
    roles: ["Captain", "Lead", "Antagonist", "Tank", "Support", "Healer"],
    roster: "40 characters ready to draft",
  },
  {
    id: "games",
    name: "Video Games",
    short: "GM",
    tagline: "Player characters and final bosses",
    description:
      "From a solo indie run to the final encounter. Ability ceilings compete with anything on the board.",
    accent: "#10b981",
    accent2: "#22d3ee",
    glyph: "pad",
    roles: ["Captain", "Pro", "Tank", "Support", "Healer", "Boss"],
    roster: "40 characters ready to draft",
  },
];

export type UniverseLookup = Record<UniverseId, Universe>;

export const MULTIVERSE_ROLES = Array.from(
  new Set(UNIVERSES.flatMap((universe) => universe.roles)),
);

export const MULTIVERSE: Universe = {
  id: "multiverse",
  name: "Multiverse",
  short: "MVX",
  tagline: "Every universe, one roster",
  description:
    "No borders, no favourites. Draw from all six supported universes at once and assemble the most unreasonable team the draft board has ever seen. Ratings stay normalised per universe, so nobody wins by default.",
  accent: "#06b6d4",
  accent2: "#a78bfa",
  glyph: "layers",
  roles: MULTIVERSE_ROLES,
  roster: "240 characters across six universes",
};

export const SELECTABLE_UNIVERSES: Universe[] = [...UNIVERSES, MULTIVERSE];

export const UNIVERSE_MAP: UniverseLookup = SELECTABLE_UNIVERSES.reduce(
  (acc, universe) => {
    acc[universe.id] = universe;
    return acc;
  },
  {} as UniverseLookup,
);
