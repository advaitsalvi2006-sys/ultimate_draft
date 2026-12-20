import { FRANCHISES, FRANCHISE_MAP } from "@/lib/catalog/franchises";
import { getFranchiseReadiness } from "@/lib/catalog/roster";
import type {
  Franchise,
  FranchiseId,
  FranchiseKind,
  FranchiseReadiness,
  FranchiseReadinessStatus,
} from "@/lib/catalog/types";
import {
  CHARACTER_CATEGORIES,
  DEFAULT_SETUP,
  TEAM_SIZES,
  type CharacterCategory,
  type DraftSetup,
  type TeamSize,
} from "@/lib/draft-config";
import { resolveDraftCharacterPool } from "@/lib/catalog/scope";
import { PLAYER_IDS } from "@/lib/draft-engine";
import {
  universeRequiresFranchise,
  type UniverseId,
} from "@/lib/universes";

export {
  FRANCHISE_SELECTION_UNIVERSES,
  universeRequiresFranchise,
  type FranchiseSelectionUniverseId,
} from "@/lib/universes";

export type FranchiseAvailabilityRules = Pick<
  DraftSetup,
  "teamSize" | "category"
>;

export type FranchiseAvailabilityStatus =
  | "ready"
  | "limited"
  | "unpopulated";

export type FranchiseAvailability = {
  status: FranchiseAvailabilityStatus;
  runtimeCharacterCount: number;
  requiredCharacterCount: number;
  shortfall: number;
  supportsCurrentRules: boolean;
  supportedTeamSizes: TeamSize[];
  supportedCategories: CharacterCategory[];
};

export type FranchiseOption = {
  franchise: Franchise;
  readiness: FranchiseReadiness;
  selectable: boolean;
  availability: FranchiseAvailability;
};

const DEFAULT_FRANCHISE_RULES: FranchiseAvailabilityRules = {
  teamSize: DEFAULT_SETUP.teamSize,
  category: DEFAULT_SETUP.category,
};

function runtimeCountFor(
  franchise: Franchise,
  category: CharacterCategory,
): number {
  try {
    return resolveDraftCharacterPool(
      { universe: franchise.universeId, franchiseId: franchise.id },
      category,
    ).length;
  } catch {
    return 0;
  }
}

function buildAvailability(
  franchise: Franchise,
  readiness: FranchiseReadiness,
  rules: FranchiseAvailabilityRules,
): FranchiseAvailability {
  const categoryCounts = CHARACTER_CATEGORIES.map((category) => ({
    id: category.id,
    count: runtimeCountFor(franchise, category.id),
  }));
  const runtimeCharacterCount =
    categoryCounts.find((entry) => entry.id === rules.category)?.count ?? 0;
  const requiredCharacterCount = rules.teamSize * PLAYER_IDS.length;
  const supportedTeamSizes = TEAM_SIZES.filter(
    (size) => runtimeCharacterCount >= size * PLAYER_IDS.length,
  );
  const supportedCategories = CHARACTER_CATEGORIES.filter(
    (category) =>
      (categoryCounts.find((entry) => entry.id === category.id)?.count ?? 0) >=
      requiredCharacterCount,
  ).map((category) => category.id);
  const supportsCurrentRules =
    runtimeCharacterCount >= requiredCharacterCount;

  return {
    status:
      readiness.canonicalCharacterCount === 0
        ? "unpopulated"
        : supportsCurrentRules
          ? "ready"
          : "limited",
    runtimeCharacterCount,
    requiredCharacterCount,
    shortfall: Math.max(0, requiredCharacterCount - runtimeCharacterCount),
    supportsCurrentRules,
    supportedTeamSizes,
    supportedCategories,
  };
}

export function getFranchiseAvailability(
  franchiseId: FranchiseId,
  rules: FranchiseAvailabilityRules = DEFAULT_FRANCHISE_RULES,
): FranchiseAvailability | null {
  const franchise = FRANCHISE_MAP[franchiseId];

  if (!franchise) return null;

  return buildAvailability(
    franchise,
    getFranchiseReadiness(franchiseId),
    rules,
  );
}

export function getFranchiseOptions(
  universe: UniverseId,
  rules: FranchiseAvailabilityRules = DEFAULT_FRANCHISE_RULES,
): FranchiseOption[] {
  if (!universeRequiresFranchise(universe)) return [];

  return FRANCHISES.filter(
    (franchise) => franchise.universeId === universe,
  ).map((franchise) => {
    const readiness = getFranchiseReadiness(franchise.id);

    return {
      franchise,
      readiness,
      selectable: readiness.status !== "unpopulated",
      availability: buildAvailability(franchise, readiness, rules),
    };
  });
}

export function isFranchiseSelectable(
  universe: UniverseId,
  franchiseId: FranchiseId,
): boolean {
  return getFranchiseOptions(universe).some(
    (option) => option.franchise.id === franchiseId && option.selectable,
  );
}

export function isFranchiseSelectionComplete(
  setup: Pick<DraftSetup, "universe" | "franchiseId">,
): boolean {
  if (!universeRequiresFranchise(setup.universe)) return true;

  return (
    setup.franchiseId !== undefined &&
    isFranchiseSelectable(setup.universe, setup.franchiseId)
  );
}

export function getFranchiseStatusLabel(
  status: FranchiseReadinessStatus,
): string {
  if (status === "unpopulated") return "Not available yet";
  if (status === "ready") return "Draft ready";
  return "Populated";
}

export function getFranchiseKindLabel(kind: FranchiseKind): string {
  if (kind === "aggregate") return "Universe union";
  if (kind === "direct-universe") return "Direct universe";
  return "Franchise";
}
