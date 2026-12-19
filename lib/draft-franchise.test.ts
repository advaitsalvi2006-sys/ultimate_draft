import { describe, expect, it } from "vitest";

import {
  applyDraftSetupPatch,
  resolveDraftSetupState,
} from "@/components/draft/draft-setup-context";
import {
  charactersForFranchise,
  getFranchiseReadiness,
} from "@/lib/catalog/roster";
import {
  FRANCHISE_SELECTION_UNIVERSES,
  getFranchiseKindLabel,
  getFranchiseOptions,
  getFranchiseStatusLabel,
  isFranchiseSelectable,
  isFranchiseSelectionComplete,
  universeRequiresFranchise,
} from "@/lib/draft-franchise";

describe("franchise selection flow", () => {
  it("only requires franchise selection for the four scoped universes", () => {
    for (const universe of FRANCHISE_SELECTION_UNIVERSES) {
      expect(universeRequiresFranchise(universe)).toBe(true);
      expect(getFranchiseOptions(universe).length).toBeGreaterThan(0);
    }

    expect(universeRequiresFranchise("marvel")).toBe(false);
    expect(universeRequiresFranchise("dc")).toBe(false);
    expect(universeRequiresFranchise("multiverse")).toBe(false);
  });

  it("keeps Marvel, DC, and Multiverse out of franchise drill-down", () => {
    expect(getFranchiseOptions("marvel")).toEqual([]);
    expect(getFranchiseOptions("dc")).toEqual([]);
    expect(getFranchiseOptions("multiverse")).toEqual([]);

    expect(isFranchiseSelectionComplete({ universe: "marvel" })).toBe(true);
    expect(isFranchiseSelectionComplete({ universe: "dc" })).toBe(true);
    expect(isFranchiseSelectionComplete({ universe: "multiverse" })).toBe(
      true,
    );
  });

  it("labels populated and unpopulated franchises without overstating readiness", () => {
    expect(getFranchiseStatusLabel("unpopulated")).toBe("Not available yet");
    expect(getFranchiseStatusLabel("populated")).toBe("Populated");
    expect(getFranchiseStatusLabel("ready")).toBe("Draft ready");
    expect(getFranchiseStatusLabel("populated").toLowerCase()).not.toContain(
      "ready",
    );

    expect(getFranchiseKindLabel("aggregate")).toBe("Universe union");
    expect(getFranchiseKindLabel("franchise")).toBe("Franchise");
  });

  it("disables unpopulated franchises and keeps canonical counts separate", () => {
    const options = getFranchiseOptions("anime");
    const naruto = options.find(
      (option) => option.franchise.id === "naruto",
    );
    const attackOnTitan = options.find(
      (option) => option.franchise.id === "attack-on-titan",
    );

    expect(naruto?.selectable).toBe(true);
    expect(naruto?.readiness.canonicalCharacterCount).toBe(
      charactersForFranchise("naruto", false).length,
    );
    expect(naruto?.readiness.runtimeCharacterCount).toBe(
      charactersForFranchise("naruto", true).length,
    );
    expect(naruto?.readiness.runtimeCharacterCount).toBeGreaterThan(
      naruto?.readiness.canonicalCharacterCount ?? 0,
    );

    expect(attackOnTitan?.selectable).toBe(false);
    expect(attackOnTitan?.readiness.status).toBe("unpopulated");
    expect(attackOnTitan?.readiness.canonicalCharacterCount).toBe(0);
    expect(attackOnTitan?.readiness.runtimeCharacterCount).toBe(0);

    expect(isFranchiseSelectable("anime", "attack-on-titan")).toBe(false);
    expect(isFranchiseSelectable("anime", "not-a-franchise")).toBe(false);
    expect(isFranchiseSelectable("anime", "naruto")).toBe(true);
    expect(isFranchiseSelectable("marvel", "marvel-universe")).toBe(false);
  });

  it("requires a valid populated franchise for scoped universes", () => {
    expect(isFranchiseSelectionComplete({ universe: "anime" })).toBe(false);
    expect(
      isFranchiseSelectionComplete({
        universe: "anime",
        franchiseId: "attack-on-titan",
      }),
    ).toBe(false);
    expect(
      isFranchiseSelectionComplete({
        universe: "anime",
        franchiseId: "dc-universe",
      }),
    ).toBe(false);
    expect(
      isFranchiseSelectionComplete({
        universe: "anime",
        franchiseId: "naruto",
      }),
    ).toBe(true);
  });

  it("persists valid franchise selections and clears incompatible ones on universe changes", () => {
    const initial = resolveDraftSetupState(null, { universe: "anime" });
    expect(initial.franchiseId).toBeUndefined();
    expect(isFranchiseSelectionComplete(initial)).toBe(false);

    const selected = applyDraftSetupPatch(initial, {
      franchiseId: "naruto",
    });
    expect(selected.franchiseId).toBe("naruto");
    expect(isFranchiseSelectionComplete(selected)).toBe(true);

    const restored = resolveDraftSetupState(
      JSON.stringify(selected),
      { universe: "anime" },
      true,
    );
    expect(restored.franchiseId).toBe("naruto");
    expect(
      getFranchiseReadiness(restored.franchiseId ?? "").canonicalCharacterCount,
    ).toBeGreaterThan(0);

    const marvel = applyDraftSetupPatch(restored, { universe: "marvel" });
    expect(marvel.universe).toBe("marvel");
    expect(marvel.franchiseId).toBeUndefined();
    expect(isFranchiseSelectionComplete(marvel)).toBe(true);
  });
});
