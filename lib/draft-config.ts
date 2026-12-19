import type { FranchiseId } from "@/lib/catalog/types";
import { FRANCHISE_MAP } from "@/lib/catalog/franchises";
import { getFranchiseReadiness } from "@/lib/catalog/roster";
import type { DraftModeId } from "@/lib/draft-modes";
import { DRAFT_MODE_MAP } from "@/lib/draft-modes";
import type { UniverseId } from "@/lib/universes";
import { UNIVERSE_MAP } from "@/lib/universes";

export type CpuDifficulty = "easy" | "medium" | "hard";
export type TeamSize = 3 | 5 | 10;
export type CharacterCategory = "heroes" | "villains" | "all";
export type RoleChoice = "any" | string;

export type DraftSetup = {
  universe: UniverseId;
  franchiseId?: FranchiseId;
  mode: DraftModeId;
  player1Name: string;
  player2Name: string;
  cpuDifficulty: CpuDifficulty;
  teamSize: TeamSize;
  passes: number;
  category: CharacterCategory;
  role: RoleChoice;
};

export type DraftSetupErrors = Partial<
  Record<
    "player1Name" | "player2Name" | "mode" | "passes" | "role" | "franchiseId",
    string
  >
>;

export const CPU_DIFFICULTIES: {
  id: CpuDifficulty;
  label: string;
  blurb: string;
  accent: string;
}[] = [
  {
    id: "easy",
    label: "Easy",
    blurb: "Makes mostly random picks with valid role assignments.",
    accent: "#4ade80",
  },
  {
    id: "medium",
    label: "Medium",
    blurb: "Builds a balanced roster from stats and role suitability.",
    accent: "#22d3ee",
  },
  {
    id: "hard",
    label: "Hard",
    blurb: "Reads both teams and pursues the strongest strategic score.",
    accent: "#f5a524",
  },
];

export const TEAM_SIZES: TeamSize[] = [3, 5, 10];

export const CPU_DEFAULT_NAME = "Ultimate CPU";

export const CHARACTER_CATEGORIES: {
  id: CharacterCategory;
  label: string;
  blurb: string;
}[] = [
  {
    id: "heroes",
    label: "Heroes",
    blurb: "Only characters listed as heroes enter the pool.",
  },
  {
    id: "villains",
    label: "Villains",
    blurb: "Only antagonists and villains enter the pool.",
  },
  {
    id: "all",
    label: "All",
    blurb: "The full pool, heroes and villains together.",
  },
];

export const MIN_PASSES = 0;
export const MAX_PASSES = 10;

export const DEFAULT_SETUP: DraftSetup = {
  universe: "marvel",
  mode: "local",
  player1Name: "",
  player2Name: "",
  cpuDifficulty: "medium",
  teamSize: 5,
  passes: 2,
  category: "all",
  role: "any",
};

export function createDraftSetup(
  universe?: UniverseId,
  mode: DraftModeId = DEFAULT_SETUP.mode,
): DraftSetup {
  return {
    ...DEFAULT_SETUP,
    universe: universe ?? DEFAULT_SETUP.universe,
    mode,
  };
}

export function clampPasses(value: number): number {
  if (!Number.isFinite(value)) return MIN_PASSES;
  return Math.min(MAX_PASSES, Math.max(MIN_PASSES, Math.round(value)));
}

export function availableRoles(universe: UniverseId): string[] {
  return UNIVERSE_MAP[universe].roles;
}

export function isRoleValid(universe: UniverseId, role: RoleChoice): boolean {
  if (role === "any") return true;
  return availableRoles(universe).includes(role);
}

export function isFranchiseValidForUniverse(
  universe: UniverseId,
  franchiseId: FranchiseId,
): boolean {
  const franchise = FRANCHISE_MAP[franchiseId];
  if (!franchise) return false;
  if (franchise.universeId !== universe) return false;
  return getFranchiseReadiness(franchiseId).status !== "unpopulated";
}

export function validateDraftSetup(setup: DraftSetup): DraftSetupErrors {
  const errors: DraftSetupErrors = {};
  const mode = DRAFT_MODE_MAP[setup.mode];

  if (!setup.player1Name.trim()) {
    errors.player1Name = "Player 1 needs a name before the draft can start.";
  }

  if (setup.mode === "local" && !setup.player2Name.trim()) {
    errors.player2Name = "Player 2 needs a name for a local 1v1.";
  }

  if (!mode || mode.status !== "available") {
    errors.mode = "That mode is not playable yet.";
  }

  if (!Number.isInteger(setup.passes) || setup.passes < MIN_PASSES) {
    errors.passes = `Passes must be a whole number between ${MIN_PASSES} and ${MAX_PASSES}.`;
  }

  if (!isRoleValid(setup.universe, setup.role)) {
    errors.role = "That role does not exist in the selected universe.";
  }

  if (setup.franchiseId !== undefined) {
    const franchise = FRANCHISE_MAP[setup.franchiseId];

    if (!franchise) {
      errors.franchiseId = "That franchise does not exist.";
    } else if (franchise.universeId !== setup.universe) {
      errors.franchiseId =
        "That franchise does not belong to the selected universe.";
    } else if (getFranchiseReadiness(setup.franchiseId).status === "unpopulated") {
      errors.franchiseId = "That franchise has no draftable characters yet.";
    }
  }

  return errors;
}

export type DraftConfig = {
  version: 1;
  universe: UniverseId;
  franchiseId?: FranchiseId;
  mode: DraftModeId;
  players: {
    one: string;
    two: string | null;
  };
  cpu: {
    difficulty: CpuDifficulty;
  } | null;
  rules: {
    teamSize: TeamSize;
    passes: number;
    category: CharacterCategory;
    role: RoleChoice;
  };
};

export function buildDraftConfig(setup: DraftSetup): DraftConfig {
  return {
    version: 1,
    universe: setup.universe,
    ...(setup.franchiseId !== undefined
      ? { franchiseId: setup.franchiseId }
      : {}),
    mode: setup.mode,
    players: {
      one: setup.player1Name.trim(),
      two:
        setup.mode === "local"
          ? setup.player2Name.trim()
          : setup.mode === "cpu"
            ? CPU_DEFAULT_NAME
            : null,
    },
    cpu:
      setup.mode === "cpu"
        ? { difficulty: setup.cpuDifficulty }
        : null,
    rules: {
      teamSize: setup.teamSize,
      passes: setup.passes,
      category: setup.category,
      role: setup.role,
    },
  };
}

export function serializeDraftConfig(setup: DraftSetup): string {
  return JSON.stringify(buildDraftConfig(setup), null, 2);
}
