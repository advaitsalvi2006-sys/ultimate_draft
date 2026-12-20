import { describe, expect, it } from "vitest";

import {
  ALL_CATALOG_CHARACTERS,
  CANONICAL_CATALOG_CHARACTERS,
  SYNTHETIC_CATALOG_VARIANTS,
} from "@/lib/catalog/roster";
import {
  getCatalogReadySummary,
  getCatalogStats,
  getUniverseRosterSummary,
  getUniverseStats,
} from "@/lib/catalog/stats";
import { CATALOG_UNIVERSES } from "@/lib/catalog/universes";
import { UNIVERSES } from "@/lib/universes";

describe("catalog stats", () => {
  it("derives totals from the canonical and expanded catalog", () => {
    const stats = getCatalogStats();

    expect(stats).toEqual({
      canonicalCount: CANONICAL_CATALOG_CHARACTERS.length,
      variantCount: SYNTHETIC_CATALOG_VARIANTS.length,
      runtimeCount: ALL_CATALOG_CHARACTERS.length,
    });
    expect(stats).toEqual({
      canonicalCount: 143,
      variantCount: 180,
      runtimeCount: 323,
    });
  });

  it("sums universe counts to the catalog total and keeps multiverse aligned", () => {
    const totals = getCatalogStats();
    const summed = UNIVERSES.reduce(
      (sum, universe) => {
        const stats = getUniverseStats(universe.id);

        expect(stats.runtimeCount).toBeGreaterThan(0);
        expect(stats.canonicalCount + stats.variantCount).toBe(
          stats.runtimeCount,
        );

        return {
          canonicalCount: sum.canonicalCount + stats.canonicalCount,
          variantCount: sum.variantCount + stats.variantCount,
          runtimeCount: sum.runtimeCount + stats.runtimeCount,
        };
      },
      { canonicalCount: 0, variantCount: 0, runtimeCount: 0 },
    );

    expect(summed).toEqual(totals);
    expect(getUniverseStats("multiverse")).toEqual(totals);
  });

  it("formats roster summaries from live counts", () => {
    const marvel = getUniverseStats("marvel");
    const marvelSummary = getUniverseRosterSummary("marvel");

    expect(marvelSummary).toContain(`${marvel.runtimeCount} runtime characters`);
    expect(marvelSummary).toContain(`${marvel.canonicalCount} canonical`);
    expect(marvelSummary).toContain(`${marvel.variantCount} variants`);
    expect(marvelSummary).not.toContain("40 characters");

    const multiverseSummary = getUniverseRosterSummary("multiverse");
    expect(multiverseSummary).toContain(
      `across ${CATALOG_UNIVERSES.length} universes`,
    );

    const readySummary = getCatalogReadySummary();
    const totals = getCatalogStats();
    expect(readySummary).toContain(`${totals.runtimeCount} runtime characters`);
    expect(readySummary).toContain(`${totals.canonicalCount} canonical`);
    expect(readySummary).toContain(`${totals.variantCount} variants`);
  });
});
