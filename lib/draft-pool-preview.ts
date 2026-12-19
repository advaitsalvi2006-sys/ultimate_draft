import { FRANCHISE_MAP } from "@/lib/catalog/franchises";
import { CatalogPoolError } from "@/lib/catalog/pool";
import { resolveDraftCharacterPool } from "@/lib/catalog/scope";
import type { FranchiseId } from "@/lib/catalog/types";
import type { DraftConfig } from "@/lib/draft-config";
import {
  CHARACTER_CATEGORIES,
  isFranchiseValidForUniverse,
} from "@/lib/draft-config";
import { PLAYER_IDS } from "@/lib/draft-engine";
import type { UniverseId } from "@/lib/universes";
import { UNIVERSE_MAP } from "@/lib/universes";

export type DraftPoolPreview = {
  universe: UniverseId;
  universeName: string;
  franchiseId: FranchiseId | null;
  franchiseName: string | null;
  category: DraftConfig["rules"]["category"];
  canonicalCharacterCount: number;
  runtimeCharacterCount: number;
  syntheticVariantCount: number;
  requiredCharacterCount: number;
  shortfall: number;
  isSufficient: boolean;
  reason: string | null;
};

type DraftPoolPreviewConfig = Pick<
  DraftConfig,
  "universe" | "franchiseId" | "rules"
>;

export function getRequiredCharacterCount(
  config: Pick<DraftConfig, "rules">,
): number {
  return PLAYER_IDS.length * config.rules.teamSize;
}

function getFranchiseScopeError(
  universe: UniverseId,
  universeName: string,
  franchiseId: FranchiseId | undefined,
): string | null {
  if (franchiseId === undefined) return null;

  const franchise = FRANCHISE_MAP[franchiseId];

  if (!franchise) {
    return `Franchise "${franchiseId}" does not exist. Choose a valid franchise in Draft Setup.`;
  }

  if (universe === "multiverse") {
    return `${franchise.name} cannot be applied to the Multiverse universe. Choose a whole-universe scope instead.`;
  }

  if (franchise.universeId !== universe) {
    return `${franchise.name} does not belong to the ${universeName} universe. Choose a franchise from the selected universe.`;
  }

  if (!isFranchiseValidForUniverse(universe, franchiseId)) {
    return `${franchise.name} has no draftable characters yet. Choose an available franchise in Draft Setup.`;
  }

  return null;
}

export function getDraftPoolPreview(
  config: DraftPoolPreviewConfig,
): DraftPoolPreview {
  const { universe, franchiseId, rules } = config;
  const universeName = UNIVERSE_MAP[universe]?.name ?? universe;
  const franchiseName =
    franchiseId !== undefined ? (FRANCHISE_MAP[franchiseId]?.name ?? null) : null;
  const categoryLabel =
    CHARACTER_CATEGORIES.find((item) => item.id === rules.category)?.label ??
    "All";

  let scopeError = getFranchiseScopeError(universe, universeName, franchiseId);
  let pool: ReturnType<typeof resolveDraftCharacterPool> = [];

  if (!scopeError) {
    try {
      pool = resolveDraftCharacterPool(
        { universe, franchiseId },
        rules.category,
      );
    } catch (error) {
      if (!(error instanceof CatalogPoolError)) throw error;
      scopeError = error.message;
    }
  }

  const runtimeCharacterCount = pool.length;
  const canonicalCharacterCount = pool.filter(
    (character) => character.origin === "canonical",
  ).length;
  const syntheticVariantCount =
    runtimeCharacterCount - canonicalCharacterCount;
  const requiredCharacterCount = getRequiredCharacterCount(config);
  const shortfall = Math.max(
    0,
    requiredCharacterCount - runtimeCharacterCount,
  );
  const isSufficient = scopeError === null && shortfall === 0;

  const scopeLabel = franchiseName
    ? `${universeName} · ${franchiseName}`
    : universeName;
  const insufficientReason = `${scopeLabel}${
    categoryLabel === "All" ? "" : ` (${categoryLabel})`
  } has ${runtimeCharacterCount} eligible runtime character${
    runtimeCharacterCount === 1 ? "" : "s"
  }, but this draft requires ${requiredCharacterCount} total picks (${
    rules.teamSize
  } per player × ${PLAYER_IDS.length} players). Choose a larger pool, a different category, or a smaller team size. Passes return a character to the pool and do not reduce the required total.`;
  const reason = isSufficient ? null : (scopeError ?? insufficientReason);

  return {
    universe,
    universeName,
    franchiseId: franchiseId ?? null,
    franchiseName,
    category: rules.category,
    canonicalCharacterCount,
    runtimeCharacterCount,
    syntheticVariantCount,
    requiredCharacterCount,
    shortfall,
    isSufficient,
    reason,
  };
}
