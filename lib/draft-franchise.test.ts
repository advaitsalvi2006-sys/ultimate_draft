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
  getFranchiseAvailability,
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
    const ben10 = getFranchiseOptions("cartoons").find(
      (option) => option.franchise.id === "ben-10",
    );

    expect(naruto?.selectable).toBe(true);
    expect(naruto?.readiness.canonicalCharacterCount).toBe(
      charactersForFranchise("naruto", false).length,
    );
    expect(naruto?.readiness.runtimeCharacterCount).toBe(
      charactersForFranchise("naruto", true).length,
    );
    expect(naruto?.readiness.runtimeCharacterCount).toBe(
      naruto?.readiness.canonicalCharacterCount,
    );

    expect(attackOnTitan?.selectable).toBe(true);
    expect(attackOnTitan?.readiness.status).toBe("populated");
    expect(attackOnTitan?.readiness.canonicalCharacterCount).toBe(10);
    expect(attackOnTitan?.readiness.runtimeCharacterCount).toBe(10);

    expect(ben10?.selectable).toBe(false);
    expect(ben10?.readiness.status).toBe("unpopulated");
    expect(ben10?.readiness.canonicalCharacterCount).toBe(0);

    expect(isFranchiseSelectable("cartoons", "ben-10")).toBe(false);
    expect(isFranchiseSelectable("anime", "attack-on-titan")).toBe(true);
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
    ).toBe(true);
    expect(
      isFranchiseSelectionComplete({
        universe: "cartoons",
        franchiseId: "ben-10",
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

describe("franchise availability for the selected rules", () => {
  it("reports Naruto as ready at 5v5 and 3v3", () => {
    const atFive = getFranchiseAvailability("naruto", {
      teamSize: 5,
      category: "all",
    });
    const atThree = getFranchiseAvailability("naruto", {
      teamSize: 3,
      category: "all",
    });

    expect(atFive?.runtimeCharacterCount).toBe(10);
    expect(atFive?.requiredCharacterCount).toBe(10);
    expect(atFive?.shortfall).toBe(0);
    expect(atFive?.status).toBe("ready");
    expect(atFive?.supportsCurrentRules).toBe(true);

    expect(atThree?.runtimeCharacterCount).toBe(10);
    expect(atThree?.requiredCharacterCount).toBe(6);
    expect(atThree?.shortfall).toBe(0);
    expect(atThree?.status).toBe("ready");
    expect(atThree?.supportsCurrentRules).toBe(true);
    expect(atThree?.supportedTeamSizes).toContain(5);
  });

  it("keeps Naruto selectable when team size outruns its pool", () => {
    const naruto = getFranchiseOptions("anime", {
      teamSize: 10,
      category: "all",
    }).find((option) => option.franchise.id === "naruto");

    expect(naruto?.selectable).toBe(true);
    expect(naruto?.availability.status).toBe("limited");
    expect(naruto?.availability.runtimeCharacterCount).toBe(10);
    expect(naruto?.availability.requiredCharacterCount).toBe(20);
    expect(naruto?.availability.shortfall).toBe(10);
  });

  it("recalculates availability when the category changes", () => {
    const all = getFranchiseAvailability("naruto", {
      teamSize: 5,
      category: "all",
    });
    const heroes = getFranchiseAvailability("naruto", {
      teamSize: 5,
      category: "heroes",
    });
    const villains = getFranchiseAvailability("naruto", {
      teamSize: 5,
      category: "villains",
    });

    expect(all?.status).toBe("ready");
    expect(heroes?.runtimeCharacterCount).toBe(5);
    expect(heroes?.status).toBe("limited");
    expect(heroes?.supportsCurrentRules).toBe(false);
    expect(villains?.runtimeCharacterCount).toBe(5);
    expect(villains?.status).toBe("limited");
  });

  it("supports Dragon Ball and Demon Slayer at 3v3 and 5v5", () => {
    const dragonThree = getFranchiseAvailability("dragon-ball", {
      teamSize: 3,
      category: "all",
    });
    const dragonFive = getFranchiseAvailability("dragon-ball", {
      teamSize: 5,
      category: "all",
    });
    const demonThree = getFranchiseAvailability("demon-slayer", {
      teamSize: 3,
      category: "all",
    });
    const demonFive = getFranchiseAvailability("demon-slayer", {
      teamSize: 5,
      category: "all",
    });

    expect(dragonThree?.status).toBe("ready");
    expect(dragonFive?.status).toBe("ready");
    expect(dragonFive?.runtimeCharacterCount).toBe(10);
    expect(demonThree?.status).toBe("ready");
    expect(demonFive?.status).toBe("ready");
    expect(demonFive?.runtimeCharacterCount).toBe(10);
  });

  it("keeps Anime Multiverse ready at 5v5", () => {
    const availability = getFranchiseAvailability("anime-multiverse", {
      teamSize: 5,
      category: "all",
    });

    expect(availability?.status).toBe("ready");
    expect(availability?.supportsCurrentRules).toBe(true);
    expect(availability?.runtimeCharacterCount).toBe(110);
    expect(availability?.shortfall).toBe(0);
  });

  it("reports the Batch A franchises as ready at 5v5", () => {
    for (const franchiseId of [
      "attack-on-titan",
      "death-note",
      "hunter-x-hunter",
    ] as const) {
      const availability = getFranchiseAvailability(franchiseId, {
        teamSize: 5,
        category: "all",
      });

      expect(availability?.status).toBe("ready");
      expect(availability?.supportsCurrentRules).toBe(true);
      expect(availability?.runtimeCharacterCount).toBe(10);
    }
  });

  it("reports the Batch D franchises as ready at 5v5", () => {
    for (const franchiseId of [
      "bleach",
      "one-punch-man",
      "black-clover",
    ] as const) {
      const availability = getFranchiseAvailability(franchiseId, {
        teamSize: 5,
        category: "all",
      });

      expect(availability?.status).toBe("ready");
      expect(availability?.supportsCurrentRules).toBe(true);
      expect(availability?.runtimeCharacterCount).toBe(10);
    }
  });

  it("marks unpopulated franchises separately from limited franchises", () => {
    const ben10 = getFranchiseOptions("cartoons", {
      teamSize: 3,
      category: "all",
    }).find((option) => option.franchise.id === "ben-10");

    expect(ben10?.selectable).toBe(false);
    expect(ben10?.availability.status).toBe("unpopulated");
    expect(ben10?.availability.runtimeCharacterCount).toBe(0);
  });
});
