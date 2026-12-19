export type GameModeId =
  | "draft"
  | "online"
  | "cpu"
  | "random"
  | "team"
  | "stats"
  | "battle"
  | "leaderboard"
  | "profile"
  | "history"
  | "tournament"
  | "auction";

export type GameMode = {
  id: GameModeId;
  name: string;
  description: string;
  accent: string;
  status: "available" | "in-progress" | "planned";
};

export const GAME_MODES: GameMode[] = [
  {
    id: "draft",
    name: "Character Drafting",
    description:
      "Draw from a live pool and slot every fighter into a role that actually fits them.",
    accent: "#8b5cf6",
    status: "available",
  },
  {
    id: "online",
    name: "1v1 Online Draft",
    description:
      "Head-to-head drafting against a real opponent, turn for turn, with a pick clock.",
    accent: "#22d3ee",
    status: "planned",
  },
  {
    id: "cpu",
    name: "Play Against CPU",
    description:
      "A single AI opponent that drafts with real intent instead of rolling dice.",
    accent: "#f5a524",
    status: "available",
  },
  {
    id: "random",
    name: "Random Draft",
    description:
      "Hand the wheel to the machine and watch both rosters assemble themselves.",
    accent: "#a855f7",
    status: "planned",
  },
  {
    id: "team",
    name: "Team Building",
    description:
      "Build a roster outside a match and stress-test it against any opponent.",
    accent: "#38bdf8",
    status: "planned",
  },
  {
    id: "stats",
    name: "Stats and Abilities",
    description:
      "Eight-stat fighter profiles, per-role score breakdowns and a battle-results comparison view.",
    accent: "#67e8f9",
    status: "available",
  },
  {
    id: "battle",
    name: "Battle Simulation",
    description:
      "Role-by-role resolution with a transparent score breakdown and winner declaration.",
    accent: "#fbbf24",
    status: "available",
  },
  {
    id: "leaderboard",
    name: "Leaderboards",
    description:
      "Season rankings by rating, win rate and the draft formats you dominate.",
    accent: "#f472b6",
    status: "planned",
  },
  {
    id: "profile",
    name: "User Profiles",
    description:
      "Your record, your signature rosters and the universes you have mastered.",
    accent: "#c084fc",
    status: "planned",
  },
  {
    id: "history",
    name: "Draft History",
    description:
      "Every draft you have run, replayable down to the exact pick that flipped a match.",
    accent: "#2dd4bf",
    status: "planned",
  },
  {
    id: "tournament",
    name: "Tournament Mode",
    description:
      "Brackets, seeded entries, tiebreakers and a winner that takes the season.",
    accent: "#e879f9",
    status: "planned",
  },
  {
    id: "auction",
    name: "Auction Draft",
    description:
      "A shared budget, rising bids and the risk of emptying your vault on one pick.",
    accent: "#fb923c",
    status: "planned",
  },
];

export type NavLink = {
  label: string;
  href: string;
  soon?: boolean;
};

export const NAV_LINKS: NavLink[] = [
  { label: "Universes", href: "#universes" },
  { label: "Game Modes", href: "#modes" },
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Roadmap", href: "#roadmap" },
];
