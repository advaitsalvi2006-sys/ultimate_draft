import {
  ALL_CATALOG_CHARACTERS,
  CANONICAL_CATALOG_CHARACTERS,
} from "@/lib/catalog/roster";
import { CATALOG_UNIVERSES } from "@/lib/catalog/universes";
import type { CatalogUniverseId } from "@/lib/catalog/types";
import type { UniverseId } from "@/lib/universes";

export type CatalogCharacterStats = {
  canonicalCount: number;
  variantCount: number;
  runtimeCount: number;
};

const UNIVERSE_STATS = CATALOG_UNIVERSES.reduce(
  (stats, universe) => {
    const canonicalCount = CANONICAL_CATALOG_CHARACTERS.filter(
      (character) => character.universe === universe.id,
    ).length;
    const runtimeCount = ALL_CATALOG_CHARACTERS.filter(
      (character) => character.universe === universe.id,
    ).length;

    stats[universe.id] = {
      canonicalCount,
      variantCount: runtimeCount - canonicalCount,
      runtimeCount,
    };
    return stats;
  },
  {} as Record<CatalogUniverseId, CatalogCharacterStats>,
);

const CATALOG_STATS: CatalogCharacterStats = Object.values(
  UNIVERSE_STATS,
).reduce<CatalogCharacterStats>(
  (totals, stats) => ({
    canonicalCount: totals.canonicalCount + stats.canonicalCount,
    variantCount: totals.variantCount + stats.variantCount,
    runtimeCount: totals.runtimeCount + stats.runtimeCount,
  }),
  { canonicalCount: 0, variantCount: 0, runtimeCount: 0 },
);

export function getCatalogStats(): CatalogCharacterStats {
  return { ...CATALOG_STATS };
}

export function getUniverseStats(universe: UniverseId): CatalogCharacterStats {
  if (universe === "multiverse") return getCatalogStats();
  return { ...UNIVERSE_STATS[universe] };
}

export function getUniverseRosterSummary(universe: UniverseId): string {
  const stats = getUniverseStats(universe);
  const summary = `${stats.runtimeCount} runtime characters (${stats.canonicalCount} canonical + ${stats.variantCount} variants)`;
  return universe === "multiverse"
    ? `${summary} across ${CATALOG_UNIVERSES.length} universes`
    : summary;
}

export function getCatalogReadySummary(): string {
  const stats = getCatalogStats();
  return `${stats.runtimeCount} runtime characters across ${CATALOG_UNIVERSES.length} universes are ready to draft (${stats.canonicalCount} canonical + ${stats.variantCount} variants).`;
}
