import { describe, expect, it } from "vitest";

import { resolveDraftCharacterPool } from "@/lib/catalog/scope";
import { charactersForFranchise } from "@/lib/catalog/roster";
import type { DraftSetup } from "@/lib/draft-config";
import { buildDraftConfig, createDraftSetup } from "@/lib/draft-config";
import { createDraftState, totalSlots } from "@/lib/draft-engine";
import {
  getDraftPoolPreview,
  getRequiredCharacterCount,
} from "@/lib/draft-pool-preview";

function createConfig(overrides: Partial<DraftSetup> = {}) {
  return buildDraftConfig({
    ...createDraftSetup("marvel", "local"),
    player1Name: "Alpha",
    player2Name: "Bravo",
    ...overrides,
  });
}

describe("draft pool preview", () => {
  it("requires both teams' full rosters and ignores passes", () => {
    for (const teamSize of [3, 5, 10] as const) {
      const config = createConfig({ teamSize });
      const preview = getDraftPoolPreview(config);

      expect(getRequiredCharacterCount(config)).toBe(teamSize * 2);
      expect(preview.requiredCharacterCount).toBe(teamSize * 2);
    }

    const noPasses = getDraftPoolPreview(createConfig({ passes: 0 }));
    const manyPasses = getDraftPoolPreview(createConfig({ passes: 10 }));

    expect(noPasses.requiredCharacterCount).toBe(manyPasses.requiredCharacterCount);
    expect(noPasses.runtimeCharacterCount).toBe(manyPasses.runtimeCharacterCount);
  });

  it("separates canonical counts from runtime counts", () => {
    const config = createConfig({
      universe: "marvel",
      franchiseId: "marvel-universe",
      teamSize: 10,
    });
    const preview = getDraftPoolPreview(config);
    const canonical = charactersForFranchise("marvel-universe", false).length;
    const runtime = charactersForFranchise("marvel-universe", true).length;

    expect(preview.universeName).toBe("Marvel");
    expect(preview.franchiseName).toBe("Marvel Universe");
    expect(preview.canonicalCharacterCount).toBe(canonical);
    expect(preview.runtimeCharacterCount).toBe(runtime);
    expect(preview.runtimeCharacterCount).toBeGreaterThan(
      preview.canonicalCharacterCount,
    );
    expect(preview.syntheticVariantCount).toBe(runtime - canonical);
    expect(preview.requiredCharacterCount).toBe(20);
    expect(preview.isSufficient).toBe(true);
    expect(preview.reason).toBeNull();
  });

  it("marks an undersized franchise pool insufficient and explains why", () => {
    const config = createConfig({
      universe: "anime",
      franchiseId: "naruto",
      teamSize: 10,
    });
    const preview = getDraftPoolPreview(config);
    const canonical = charactersForFranchise("naruto", false).length;
    const runtime = charactersForFranchise("naruto", true).length;

    expect(preview.universeName).toBe("Anime");
    expect(preview.franchiseName).toBe("Naruto");
    expect(preview.canonicalCharacterCount).toBe(canonical);
    expect(preview.runtimeCharacterCount).toBe(runtime);
    expect(preview.requiredCharacterCount).toBe(20);
    expect(runtime).toBeLessThan(20);
    expect(preview.shortfall).toBe(20 - runtime);
    expect(preview.isSufficient).toBe(false);
    expect(preview.reason).toContain("Naruto");
    expect(preview.reason).toContain(`${runtime} eligible runtime character`);
    expect(preview.reason).toContain("20 total picks");
    expect(preview.reason).toContain("Passes");
  });

  it("recalculates when the category filter changes", () => {
    const marvelConfig = createConfig({
      universe: "marvel",
      category: "heroes",
    });
    const marvelPreview = getDraftPoolPreview(marvelConfig);
    const heroPool = resolveDraftCharacterPool(
      { universe: "marvel" },
      "heroes",
    );

    expect(marvelPreview.runtimeCharacterCount).toBe(heroPool.length);
    expect(marvelPreview.canonicalCharacterCount).toBe(
      heroPool.filter((character) => character.origin === "canonical").length,
    );
    expect(marvelPreview.isSufficient).toBe(true);

    const emptyCategory = getDraftPoolPreview(
      createConfig({
        universe: "cartoons",
        franchiseId: "scooby-doo",
        category: "villains",
        teamSize: 3,
      }),
    );

    expect(emptyCategory.canonicalCharacterCount).toBe(0);
    expect(emptyCategory.runtimeCharacterCount).toBe(0);
    expect(emptyCategory.shortfall).toBe(6);
    expect(emptyCategory.isSufficient).toBe(false);
    expect(emptyCategory.reason).toContain("Villains");
  });

  it("blocks invalid or unavailable franchise scopes with a clear reason", () => {
    const cases = [
      { franchiseId: "not-a-franchise", expected: "does not exist" },
      { franchiseId: "dc-universe", expected: "does not belong" },
    ];

    for (const { franchiseId, expected } of cases) {
      let preview:
        | ReturnType<typeof getDraftPoolPreview>
        | undefined;

      expect(() => {
        preview = getDraftPoolPreview(
          createConfig({
            universe: "anime",
            franchiseId,
            teamSize: 3,
          }),
        );
      }).not.toThrow();

      expect(preview?.isSufficient).toBe(false);
      expect(preview?.runtimeCharacterCount).toBe(0);
      expect(preview?.canonicalCharacterCount).toBe(0);
      expect(preview?.shortfall).toBe(6);
      expect(preview?.reason).toContain(expected);
    }

    const ben10 = getDraftPoolPreview(
      createConfig({
        universe: "cartoons",
        franchiseId: "ben-10",
        teamSize: 3,
      }),
    );

    expect(ben10.isSufficient).toBe(false);
    expect(ben10.runtimeCharacterCount).toBe(0);
    expect(ben10.canonicalCharacterCount).toBe(0);
    expect(ben10.shortfall).toBe(6);
    expect(ben10.reason).toContain("no draftable characters");

    const multiverseWithFranchise = getDraftPoolPreview(
      createConfig({
        universe: "multiverse",
        franchiseId: "naruto",
        teamSize: 3,
      }),
    );

    expect(multiverseWithFranchise.isSufficient).toBe(false);
    expect(multiverseWithFranchise.runtimeCharacterCount).toBe(0);
    expect(multiverseWithFranchise.reason).toContain("cannot be applied");
  });

  it("keeps legacy whole-universe pools sufficient for Marvel, DC, and Multiverse", () => {
    for (const universe of ["marvel", "dc", "multiverse"] as const) {
      const config = createConfig({ universe, teamSize: 10 });
      const preview = getDraftPoolPreview(config);
      const expectedRuntime = resolveDraftCharacterPool({ universe }).length;

      expect(preview.franchiseId).toBeNull();
      expect(preview.franchiseName).toBeNull();
      expect(preview.runtimeCharacterCount).toBe(expectedRuntime);
      expect(preview.requiredCharacterCount).toBe(20);
      expect(preview.isSufficient).toBe(true);
    }
  });

  it("matches the runtime pool and total slots used by the draft engine", () => {
    const configs = [
      createConfig({ universe: "marvel", teamSize: 10 }),
      createConfig({ universe: "anime", franchiseId: "naruto", teamSize: 3 }),
      createConfig({ universe: "multiverse", teamSize: 10 }),
    ];

    for (const config of configs) {
      const preview = getDraftPoolPreview(config);
      const state = createDraftState(config, () => 0);

      expect(preview.runtimeCharacterCount).toBe(state.pool.length);
      expect(preview.requiredCharacterCount).toBe(totalSlots(state));
    }
  });
});
