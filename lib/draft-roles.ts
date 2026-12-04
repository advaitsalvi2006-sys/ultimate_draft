import type { UniverseId } from "@/lib/universes";
import { UNIVERSE_MAP } from "@/lib/universes";

export const MULTIVERSE_DRAFT_ROLES = [
  "Captain",
  "Justice",
  "Jutsu",
  "Wildcard",
  "Lead",
  "Pro",
  "Tank",
  "Support",
  "Healer",
  "Boss",
];

const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

export function draftRolesFor(universe: UniverseId): string[] {
  if (universe === "multiverse") return [...MULTIVERSE_DRAFT_ROLES];
  return [...UNIVERSE_MAP[universe].roles];
}

export type DraftSlotSeed = {
  id: string;
  role: string;
  label: string;
};

function romanize(value: number): string {
  return ROMAN[value] ?? String(value);
}

export function roleLabel(role: string, occurrence: number): string {
  if (occurrence <= 0) return role;
  return `${role} ${romanize(occurrence + 1)}`;
}

export function buildTeamSlots(
  playerId: "player1" | "player2",
  universe: UniverseId,
  teamSize: number,
  lockedRole: string | null,
): DraftSlotSeed[] {
  const base = draftRolesFor(universe);

  const ordered = lockedRole
    ? [lockedRole, ...base.filter((role) => role !== lockedRole)]
    : base;

  const seeds: DraftSlotSeed[] = [];
  const occurrences = new Map<string, number>();

  for (let index = 0; index < teamSize; index += 1) {
    const role = ordered[index % ordered.length];
    const occurrence = occurrences.get(role) ?? 0;
    occurrences.set(role, occurrence + 1);

    seeds.push({
      id: `${playerId}-${index}`,
      role,
      label: roleLabel(role, occurrence),
    });
  }

  return seeds;
}
