export type HomeGameMode = {
  id: "local" | "cpu" | "online" | "tournament" | "random" | "auction";
  name: string;
  description: string;
  accent: string;
  status: "available" | "coming-soon";
  href: string | null;
  glyph: "users" | "cpu" | "globe" | "trophy" | "bolt" | "clapper";
};

export const HOME_GAME_MODES: HomeGameMode[] = [
  {
    id: "local",
    name: "Local 1v1",
    description:
      "Two players share one screen, draft alternating turns and settle the roster head to head.",
    accent: "#22d3ee",
    status: "available",
    href: "/draft?mode=local",
    glyph: "users",
  },
  {
    id: "cpu",
    name: "Play Against CPU",
    description:
      "Face a single Ultimate CPU opponent at Easy, Medium or Hard, with each level using a different drafting strategy.",
    accent: "#f5a524",
    status: "available",
    href: "/draft?mode=cpu",
    glyph: "cpu",
  },
  {
    id: "online",
    name: "Online Multiplayer",
    description:
      "Real-time drafting with accounts, presence and synchronized turns is planned for a future release.",
    accent: "#a855f7",
    status: "coming-soon",
    href: null,
    glyph: "globe",
  },
  {
    id: "tournament",
    name: "Tournament",
    description:
      "Seeded brackets, tiebreakers and multi-round competition are planned for a future release.",
    accent: "#e879f9",
    status: "coming-soon",
    href: null,
    glyph: "trophy",
  },
  {
    id: "random",
    name: "Random Draft",
    description:
      "A fully automated draft format that assigns both rosters from the machine is coming soon.",
    accent: "#38bdf8",
    status: "coming-soon",
    href: null,
    glyph: "bolt",
  },
  {
    id: "auction",
    name: "Auction Draft",
    description:
      "Shared budgets, rising bids and roster risk are planned once the competitive foundation is stable.",
    accent: "#fb923c",
    status: "coming-soon",
    href: null,
    glyph: "clapper",
  },
];
