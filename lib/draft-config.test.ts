import { describe, expect, it } from "vitest";

import { draftSignature } from "@/components/draft/draft-arena-context";
import {
  applyDraftSetupPatch,
  resolveDraftSetupState,
  sanitizeSetup,
  updateDraftSetupSearchParams,
} from "@/components/draft/draft-setup-context";
import type { DraftSetup } from "@/lib/draft-config";
import {
  buildDraftConfig,
  createDraftSetup,
  serializeDraftConfig,
  validateDraftSetup,
} from "@/lib/draft-config";

function createSetup(overrides: Partial<DraftSetup> = {}): DraftSetup {
  return {
    ...createDraftSetup("anime", "local"),
    player1Name: "Naruto",
    player2Name: "Sasuke",
    ...overrides,
  };
}

function createLegacyStoredSetup(): Partial<DraftSetup> {
  return {
    universe: "anime",
    mode: "local",
    player1Name: "Naruto",
    player2Name: "Sasuke",
    cpuDifficulty: "medium",
    teamSize: 5,
    passes: 2,
    category: "all",
    role: "any",
  };
}

describe("draft scope plumbing", () => {
  it("preserves config and signature behavior when franchiseId is omitted", () => {
    const setup = createSetup();
    const config = buildDraftConfig(setup);

    expect("franchiseId" in config).toBe(false);
    expect(validateDraftSetup(setup)).toEqual({});
    expect(draftSignature(config)).toBe("anime|local|Naruto|Sasuke||5|2|all|any");
    expect(serializeDraftConfig(setup)).toBe(JSON.stringify(config, null, 2));
  });

  it("carries a valid franchiseId through config, serialization, and signature", () => {
    const setup = createSetup({ franchiseId: "naruto" });
    const config = buildDraftConfig(setup);

    expect(config.franchiseId).toBe("naruto");
    expect(validateDraftSetup(setup)).toEqual({});
    expect(JSON.parse(serializeDraftConfig(setup)).franchiseId).toBe("naruto");
    expect(draftSignature(config)).toBe(
      "anime|local|Naruto|Sasuke||5|2|all|any|franchise:naruto",
    );
  });

  it("rejects unknown, mismatched, and unpopulated franchises", () => {
    expect(
      validateDraftSetup(createSetup({ franchiseId: "not-a-franchise" }))
        .franchiseId,
    ).toBeDefined();
    expect(
      validateDraftSetup(createSetup({ franchiseId: "dc-universe" }))
        .franchiseId,
    ).toBeDefined();
    expect(
      validateDraftSetup(
        createSetup({ universe: "cartoons", franchiseId: "ben-10" }),
      ).franchiseId,
    ).toBeDefined();
  });

  it("sanitizes legacy session data without a franchiseId", () => {
    const fallback = createDraftSetup("anime", "local");
    const setup = sanitizeSetup(
      createLegacyStoredSetup(),
      fallback,
      false,
      false,
    );

    expect(setup.franchiseId).toBeUndefined();
    expect("franchiseId" in setup).toBe(false);
    expect(validateDraftSetup(setup)).toEqual({});
  });

  it("keeps a valid stored franchiseId and drops invalid stored values", () => {
    const fallback = createDraftSetup("anime", "local");

    expect(
      sanitizeSetup(
        { ...createLegacyStoredSetup(), franchiseId: "naruto" },
        fallback,
        false,
        false,
      ).franchiseId,
    ).toBe("naruto");

    for (const franchiseId of ["not-a-franchise", "dc-universe"]) {
      const setup = sanitizeSetup(
        { ...createLegacyStoredSetup(), franchiseId },
        fallback,
        false,
        false,
      );

      expect(setup.franchiseId).toBeUndefined();
      expect("franchiseId" in setup).toBe(false);
    }

    const cartoonFallback = createDraftSetup("cartoons", "local");
    const unpopulatedCartoon = sanitizeSetup(
      {
        ...createLegacyStoredSetup(),
        universe: "cartoons",
        franchiseId: "ben-10",
      },
      cartoonFallback,
      false,
      false,
    );

    expect(unpopulatedCartoon.franchiseId).toBeUndefined();
    expect("franchiseId" in unpopulatedCartoon).toBe(false);
  });

  it("drops a stored franchiseId when the universe is overridden", () => {
    const fallback = createDraftSetup("dc", "local");
    const setup = sanitizeSetup(
      { ...createLegacyStoredSetup(), franchiseId: "naruto" },
      fallback,
      true,
      false,
    );

    expect(setup.universe).toBe("dc");
    expect(setup.franchiseId).toBeUndefined();
    expect("franchiseId" in setup).toBe(false);
  });
});

describe("draft setup URL hydration", () => {
  it("initializes Anime from the universe URL default", () => {
    const setup = resolveDraftSetupState(null, { universe: "anime" });

    expect(setup.universe).toBe("anime");
    expect(setup.mode).toBe("local");
  });

  it("applies URL defaults on initial hydration without locking later user changes", () => {
    const initial = resolveDraftSetupState(
      JSON.stringify({ ...createLegacyStoredSetup(), universe: "dc" }),
      { universe: "anime" },
    );
    expect(initial.universe).toBe("anime");

    const changed = applyDraftSetupPatch(initial, { universe: "marvel" });
    const storedAfterChange = JSON.stringify(changed);

    expect(
      resolveDraftSetupState(storedAfterChange, { universe: "anime" }, true)
        .universe,
    ).toBe("marvel");

    const arenaSetup = resolveDraftSetupState(storedAfterChange, {});
    expect(arenaSetup.universe).toBe("marvel");
    expect(buildDraftConfig(arenaSetup).universe).toBe("marvel");
  });

  it("persists game mode changes after hydration", () => {
    const initial = resolveDraftSetupState(null, {
      universe: "anime",
      mode: "cpu",
    });
    expect(initial.mode).toBe("cpu");

    const next = applyDraftSetupPatch(initial, { mode: "local" });
    const reloaded = resolveDraftSetupState(
      JSON.stringify(next),
      { universe: "anime", mode: "cpu" },
      true,
    );

    expect(reloaded.mode).toBe("local");
  });

  it("clears an incompatible franchise when the universe changes", () => {
    const animeNaruto = resolveDraftSetupState(null, {
      universe: "anime",
      franchiseId: "naruto",
    });
    expect(animeNaruto.franchiseId).toBe("naruto");

    const marvel = applyDraftSetupPatch(animeNaruto, { universe: "marvel" });

    expect(marvel.universe).toBe("marvel");
    expect(marvel.franchiseId).toBeUndefined();
    expect("franchiseId" in marvel).toBe(false);
  });

  it("hydrates valid franchise URL defaults and persists franchise changes", () => {
    const setup = resolveDraftSetupState(null, {
      universe: "anime",
      franchiseId: "naruto",
    });
    expect(setup.universe).toBe("anime");
    expect(setup.franchiseId).toBe("naruto");

    const switched = applyDraftSetupPatch(setup, {
      franchiseId: "one-piece",
    });
    const reloaded = resolveDraftSetupState(
      JSON.stringify(switched),
      { universe: "anime", franchiseId: "naruto" },
      true,
    );

    expect(reloaded.franchiseId).toBe("one-piece");
  });

  it("handles invalid, mismatched, and unpopulated franchise URLs safely", () => {
    for (const franchiseId of [
      "not-a-franchise",
      "__proto__",
      "dc-universe",
    ]) {
      const setup = resolveDraftSetupState(null, {
        universe: "anime",
        franchiseId,
      });

      expect(setup.universe).toBe("anime");
      expect(setup.franchiseId).toBeUndefined();
      expect("franchiseId" in setup).toBe(false);
    }

    const ben10 = resolveDraftSetupState(null, {
      universe: "cartoons",
      franchiseId: "ben-10",
    });

    expect(ben10.universe).toBe("cartoons");
    expect(ben10.franchiseId).toBeUndefined();
    expect("franchiseId" in ben10).toBe(false);
  });

  it("preserves existing no-query behavior", () => {
    expect(resolveDraftSetupState(null)).toEqual(createDraftSetup());
    expect(resolveDraftSetupState(null, {})).toEqual(createDraftSetup());

    const stored = {
      ...createLegacyStoredSetup(),
      franchiseId: "naruto",
    };
    const setup = resolveDraftSetupState(JSON.stringify(stored), {});

    expect(setup.universe).toBe("anime");
    expect(setup.mode).toBe("local");
    expect(setup.franchiseId).toBe("naruto");
  });

  it("keeps URL defaults aligned with setup changes so a refresh keeps the same config", () => {
    const initial = resolveDraftSetupState(null, {
      universe: "anime",
      mode: "cpu",
      franchiseId: "naruto",
    });
    const animeBefore = {
      ...initial,
      player1Name: "Naruto",
      teamSize: 3 as const,
    };
    const unchangedSearch = updateDraftSetupSearchParams(
      "?universe=anime&mode=cpu&franchise=naruto",
      animeBefore,
    );

    expect(unchangedSearch).toBe(
      "?universe=anime&mode=cpu&franchise=naruto",
    );

    const marvel = applyDraftSetupPatch(animeBefore, { universe: "marvel" });
    const universeSearch = updateDraftSetupSearchParams(
      "?universe=anime&mode=cpu&franchise=naruto",
      marvel,
    );
    const universeParams = new URLSearchParams(universeSearch);

    expect(universeParams.get("universe")).toBe("marvel");
    expect(universeParams.get("mode")).toBe("cpu");
    expect(universeParams.get("franchise")).toBeNull();

    const modeChanged = applyDraftSetupPatch(initial, { mode: "local" });
    const modeSearch = updateDraftSetupSearchParams(
      "?universe=anime&mode=cpu&franchise=naruto",
      modeChanged,
    );
    expect(new URLSearchParams(modeSearch).get("mode")).toBe("local");

    const franchiseChanged = applyDraftSetupPatch(initial, {
      franchiseId: "one-piece",
    });
    const franchiseSearch = updateDraftSetupSearchParams(
      "?universe=anime&mode=cpu&franchise=naruto",
      franchiseChanged,
    );
    expect(new URLSearchParams(franchiseSearch).get("franchise")).toBe(
      "one-piece",
    );

    const refreshed = resolveDraftSetupState(
      JSON.stringify(animeBefore),
      { universe: "anime", mode: "cpu", franchiseId: "naruto" },
    );
    expect(refreshed).toEqual(animeBefore);
  });
});
