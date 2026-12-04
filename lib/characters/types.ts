import type { UniverseId } from "@/lib/universes";

export type CharacterCategory = "hero" | "villain";

export type StatKey =
  | "power"
  | "skill"
  | "speed"
  | "durability"
  | "hax"
  | "iq"
  | "willpower"
  | "versatility";

export const STAT_KEYS: StatKey[] = [
  "power",
  "skill",
  "speed",
  "durability",
  "hax",
  "iq",
  "willpower",
  "versatility",
];

export const STAT_LABELS: Record<StatKey, string> = {
  power: "Power",
  skill: "Skill",
  speed: "Speed",
  durability: "Durability",
  hax: "Hax",
  iq: "IQ",
  willpower: "Willpower",
  versatility: "Versatility",
};

export type CharacterStats = Record<StatKey, number>;

export const MIN_STAT = 0;
export const MAX_STAT = 9999;

export type CharacterUniverse = Exclude<UniverseId, "multiverse">;

export type Character = {
  id: string;
  name: string;
  universe: CharacterUniverse;
  category: CharacterCategory;
  description: string;
  stats: CharacterStats;
  form?: string;
};

export function isValidStatValue(value: number): boolean {
  return (
    Number.isInteger(value) && value >= MIN_STAT && value <= MAX_STAT
  );
}

export function isValidCharacter(character: Character): boolean {
  return (
    Boolean(character.id) &&
    Boolean(character.name) &&
    (character.category === "hero" || character.category === "villain") &&
    STAT_KEYS.every((key) => isValidStatValue(character.stats[key]))
  );
}

export function overallRating(stats: CharacterStats): number {
  const total = STAT_KEYS.reduce((sum, key) => sum + stats[key], 0);
  return Math.round(total / STAT_KEYS.length);
}

export function statTier(value: number): "low" | "mid" | "high" | "elite" {
  if (value >= 8800) return "elite";
  if (value >= 7200) return "high";
  if (value >= 5000) return "mid";
  return "low";
}
