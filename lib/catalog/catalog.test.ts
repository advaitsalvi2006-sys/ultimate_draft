import { describe, expect, it } from "vitest";

import { calculateBattleResult } from "@/lib/battle-engine";
import { charactersForUniverse } from "@/lib/characters";
import { chooseCpuCharacter } from "@/lib/cpu-engine";
import type { DraftConfig } from "@/lib/draft-config";
import {
  assignCharacter,
  assignableSlots,
  createDraftState,
  drawCharacter,
} from "@/lib/draft-engine";
import { FRANCHISES, FRANCHISE_MAP } from "@/lib/catalog/franchises";
import { resolveCharacterPool } from "@/lib/catalog/pool";
import {
  ALL_CATALOG_CHARACTERS,
  CANONICAL_CATALOG_CHARACTERS,
  CURRENT_ROSTER_VERSION,
  SYNTHETIC_CATALOG_VARIANTS,
  charactersForFranchise,
  getFranchiseReadiness,
} from "@/lib/catalog/roster";
import type {
  CatalogCategory,
  CatalogUniverseId,
} from "@/lib/catalog/types";
import { CATALOG_UNIVERSE_MAP } from "@/lib/catalog/universes";

const UNPOPULATED_REQUESTED_FRANCHISES = [
  "attack-on-titan",
  "ben-10",
  "adventure-time",
  "harry-potter",
  "the-lord-of-the-rings",
  "jurassic-park",
  "pokemon",
  "minecraft",
];

const EXPECTED_PRIMARY_FRANCHISES: Record<string, string> = {
  "marvel-spider-man": "marvel-universe",
  "marvel-iron-man": "marvel-universe",
  "marvel-thor": "marvel-universe",
  "marvel-hulk": "marvel-universe",
  "marvel-captain-america": "marvel-universe",
  "marvel-black-panther": "marvel-universe",
  "marvel-doctor-strange": "marvel-universe",
  "marvel-black-widow": "marvel-universe",
  "marvel-thanos": "marvel-universe",
  "marvel-loki": "marvel-universe",
  "marvel-magneto": "marvel-universe",
  "marvel-green-goblin": "marvel-universe",
  "dc-superman": "dc-universe",
  "dc-batman": "dc-universe",
  "dc-wonder-woman": "dc-universe",
  "dc-the-flash": "dc-universe",
  "dc-aquaman": "dc-universe",
  "dc-green-lantern": "dc-universe",
  "dc-shazam": "dc-universe",
  "dc-supergirl": "dc-universe",
  "dc-joker": "dc-universe",
  "dc-darkseid": "dc-universe",
  "dc-bane": "dc-universe",
  "dc-deathstroke": "dc-universe",
  "anime-naruto": "naruto",
  "anime-luffy": "one-piece",
  "anime-goku": "dragon-ball",
  "anime-saitama": "one-punch-man",
  "anime-tanjiro": "demon-slayer",
  "anime-ichigo": "bleach",
  "anime-yuji": "jujutsu-kaisen",
  "anime-asta": "black-clover",
  "anime-frieza": "dragon-ball",
  "anime-light": "death-note",
  "anime-muzan": "demon-slayer",
  "anime-meruem": "hunter-x-hunter",
  "cartoons-asterix": "asterix",
  "cartoons-obelix": "asterix",
  "cartoons-scooby-doo": "scooby-doo",
  "cartoons-shaggy": "scooby-doo",
  "cartoons-popeye": "popeye",
  "cartoons-bugs-bunny": "looney-tunes",
  "cartoons-tom": "tom-and-jerry",
  "cartoons-donald-duck": "donald-duck",
  "cartoons-dick-dastardly": "the-wacky-races",
  "cartoons-wile-e-coyote": "looney-tunes",
  "cartoons-mumm-ra": "thundercats",
  "cartoons-him": "the-powerpuff-girls",
  "movies-terminator": "the-terminator",
  "movies-ripley": "alien",
  "movies-indiana-jones": "indiana-jones",
  "movies-neo": "the-matrix",
  "movies-john-wick": "john-wick",
  "movies-ethan-hunt": "mission-impossible",
  "movies-maverick": "top-gun",
  "movies-katniss": "the-hunger-games",
  "movies-darth-vader": "star-wars",
  "movies-hans-landa": "inglourious-basterds",
  "movies-hannibal": "hannibal",
  "movies-agent-smith": "the-matrix",
  "games-master-chief": "halo",
  "games-kratos": "god-of-war",
  "games-geralt": "the-witcher",
  "games-solid-snake": "metal-gear",
  "games-lara-croft": "tomb-raider",
  "games-sonic": "sonic",
  "games-cloud": "final-fantasy-vii",
  "games-link": "the-legend-of-zelda",
  "games-sephiroth": "final-fantasy-vii",
  "games-bowser": "super-mario",
  "games-ganon": "the-legend-of-zelda",
  "games-metal-sonic": "sonic",
};

function localConfig(): DraftConfig {
  return {
    version: 1,
    universe: "marvel",
    mode: "local",
    players: { one: "Alpha", two: "Bravo" },
    cpu: null,
    rules: {
      teamSize: 3,
      passes: 0,
      category: "all",
      role: "any",
    },
  };
}

function cpuConfig(): DraftConfig {
  return {
    version: 1,
    universe: "anime",
    mode: "cpu",
    players: { one: "Challenger", two: "Ultimate CPU" },
    cpu: { difficulty: "hard" },
    rules: {
      teamSize: 3,
      passes: 0,
      category: "all",
      role: "any",
    },
  };
}

describe("canonical character catalog", () => {
  it("keeps every canonical and runtime character ID unique", () => {
    const canonicalIds = CANONICAL_CATALOG_CHARACTERS.map(
      (character) => character.id,
    );
    const runtimeIds = ALL_CATALOG_CHARACTERS.map((character) => character.id);

    expect(new Set(canonicalIds).size).toBe(canonicalIds.length);
    expect(new Set(runtimeIds).size).toBe(runtimeIds.length);
  });

  it("keeps canonical names unique within every populated scope", () => {
    for (const franchise of FRANCHISES) {
      const characters = charactersForFranchise(franchise.id, false);
      const names = characters.map((character) =>
        character.name.trim().toLocaleLowerCase(),
      );

      expect(new Set(names).size).toBe(names.length);
    }
  });

  it("uses unique franchise IDs and valid universe relationships", () => {
    const franchiseIds = FRANCHISES.map((franchise) => franchise.id);

    expect(new Set(franchiseIds).size).toBe(franchiseIds.length);

    for (const character of CANONICAL_CATALOG_CHARACTERS) {
      const primaryFranchise = FRANCHISE_MAP[character.primaryFranchiseId];

      expect(primaryFranchise).toBeDefined();
      expect(primaryFranchise?.universeId).toBe(character.universe);
      expect(character.franchiseIds).toContain(character.primaryFranchiseId);

      for (const franchiseId of character.franchiseIds) {
        const franchise = FRANCHISE_MAP[franchiseId];
        expect(franchise).toBeDefined();
        expect(franchise?.universeId).toBe(character.universe);
      }
    }
  });

  it("classifies all 72 canonical characters exactly once", () => {
    const primaryFranchises = Object.fromEntries(
      CANONICAL_CATALOG_CHARACTERS.map((character) => [
        character.id,
        character.primaryFranchiseId,
      ]),
    );

    expect(CANONICAL_CATALOG_CHARACTERS).toHaveLength(72);
    expect(primaryFranchises).toEqual(EXPECTED_PRIMARY_FRANCHISES);
  });

  it("separates canonical characters from synthetic variants", () => {
    expect(CANONICAL_CATALOG_CHARACTERS).toHaveLength(72);
    expect(SYNTHETIC_CATALOG_VARIANTS).toHaveLength(216);
    expect(ALL_CATALOG_CHARACTERS).toHaveLength(288);

    const canonicalIds = new Set(
      CANONICAL_CATALOG_CHARACTERS.map((character) => character.id),
    );

    for (const character of CANONICAL_CATALOG_CHARACTERS) {
      expect(character.origin).toBe("canonical");
      expect(character.baseCharacterId).toBeNull();
    }

    for (const variant of SYNTHETIC_CATALOG_VARIANTS) {
      expect(variant.origin).toBe("synthetic-variant");
      expect(canonicalIds.has(variant.baseCharacterId)).toBe(true);
    }
  });

  it("keeps every synthetic variant inside its canonical franchise", () => {
    const canonicalById = new Map(
      CANONICAL_CATALOG_CHARACTERS.map((character) => [character.id, character]),
    );

    for (const variant of SYNTHETIC_CATALOG_VARIANTS) {
      const base = canonicalById.get(variant.baseCharacterId);
      expect(base).toBeDefined();
      expect(variant.primaryFranchiseId).toBe(base?.primaryFranchiseId);
      expect(variant.franchiseIds).toEqual(base?.franchiseIds);
    }
  });
});

describe("franchise registry readiness", () => {
  it("never marks an unpopulated requested franchise as ready", () => {
    for (const franchiseId of UNPOPULATED_REQUESTED_FRANCHISES) {
      expect(FRANCHISE_MAP[franchiseId]).toBeDefined();
      const readiness = getFranchiseReadiness(franchiseId);
      expect(readiness.status).toBe("unpopulated");
      expect(readiness.canonicalCharacterCount).toBe(0);
    }
  });

  it("reports populated franchises separately from canonical readiness", () => {
    expect(getFranchiseReadiness("naruto").status).toBe("populated");
    expect(getFranchiseReadiness("one-piece").status).toBe("populated");
    expect(getFranchiseReadiness("dragon-ball").status).toBe("populated");
    expect(getFranchiseReadiness("anime-multiverse").status).toBe("populated");
    expect(() => getFranchiseReadiness("not-a-franchise")).toThrow(
      /unknown catalog franchise/i,
    );
  });
});

describe("franchise-aware character pool resolver", () => {
  it("returns only Naruto characters and Naruto variants", () => {
    const pool = resolveCharacterPool({
      scope: { universeId: "anime", franchiseId: "naruto" },
      includeVariants: true,
    });

    expect(pool.canonicalCharacterCount).toBe(1);
    expect(pool.syntheticVariantCount).toBe(3);
    expect(
      pool.characters.every(
        (character) => character.primaryFranchiseId === "naruto",
      ),
    ).toBe(true);
  });

  it("returns only One Piece characters and One Piece variants", () => {
    const pool = resolveCharacterPool({
      scope: { universeId: "anime", franchiseId: "one-piece" },
      includeVariants: true,
    });

    expect(pool.canonicalCharacterCount).toBe(1);
    expect(pool.syntheticVariantCount).toBe(3);
    expect(
      pool.characters.every(
        (character) => character.primaryFranchiseId === "one-piece",
      ),
    ).toBe(true);
  });

  it("returns every supported Anime character for Anime Multiverse", () => {
    const canonicalPool = resolveCharacterPool({
      scope: { universeId: "anime", franchiseId: "anime-multiverse" },
      includeVariants: false,
    });
    const runtimePool = resolveCharacterPool({
      scope: { universeId: "anime", franchiseId: "anime-multiverse" },
      includeVariants: true,
    });

    expect(canonicalPool.characters).toHaveLength(12);
    expect(runtimePool.characters).toHaveLength(48);
    expect(
      canonicalPool.characters.every(
        (character) => character.universe === "anime",
      ),
    ).toBe(true);
  });

  it("returns every supported Cartoon and Movie character for aggregates", () => {
    const cartoons = resolveCharacterPool({
      scope: { universeId: "cartoons", franchiseId: "cartoon-multiverse" },
      includeVariants: false,
    });
    const movies = resolveCharacterPool({
      scope: { universeId: "movies", franchiseId: "movie-multiverse" },
      includeVariants: false,
    });

    expect(cartoons.characters).toHaveLength(12);
    expect(movies.characters).toHaveLength(12);
    expect(
      cartoons.characters.every(
        (character) => character.universe === "cartoons",
      ),
    ).toBe(true);
    expect(
      movies.characters.every((character) => character.universe === "movies"),
    ).toBe(true);
  });

  it("keeps specific Cartoon and Movie franchises isolated", () => {
    const tomAndJerry = resolveCharacterPool({
      scope: { universeId: "cartoons", franchiseId: "tom-and-jerry" },
      includeVariants: true,
    });
    const jurassicPark = resolveCharacterPool({
      scope: { universeId: "movies", franchiseId: "jurassic-park" },
      includeVariants: true,
    });

    expect(tomAndJerry.characters).toHaveLength(3);
    expect(
      tomAndJerry.characters.every(
        (character) => character.primaryFranchiseId === "tom-and-jerry",
      ),
    ).toBe(true);
    expect(jurassicPark.characters).toHaveLength(0);
  });

  it("preserves Marvel and DC direct universe compatibility", () => {
    for (const universeId of ["marvel", "dc"] as CatalogUniverseId[]) {
      const pool = resolveCharacterPool({
        scope: { universeId },
        includeVariants: true,
      });
      const legacyCharacters = charactersForUniverse(universeId);

      expect(pool.characters).toHaveLength(48);
      expect(legacyCharacters).toHaveLength(48);
      expect(legacyCharacters.map((character) => character.id)).toEqual(
        pool.characters.map((character) => character.id),
      );
    }
  });

  it("rejects unknown franchises and invalid universe combinations", () => {
    expect(() =>
      resolveCharacterPool({
        scope: { universeId: "anime", franchiseId: "not-a-franchise" },
      }),
    ).toThrowError(expect.objectContaining({ code: "INVALID_FRANCHISE" }));

    expect(() =>
      resolveCharacterPool({
        scope: { universeId: "anime", franchiseId: "" },
      }),
    ).toThrowError(expect.objectContaining({ code: "INVALID_FRANCHISE" }));

    expect(() =>
      resolveCharacterPool({
        scope: { universeId: "anime", franchiseId: "__proto__" },
      }),
    ).toThrowError(expect.objectContaining({ code: "INVALID_FRANCHISE" }));

    expect(() =>
      resolveCharacterPool({
        scope: {
          universeId: "unknown" as CatalogUniverseId,
        },
      }),
    ).toThrowError(expect.objectContaining({ code: "INVALID_UNIVERSE" }));

    expect(() =>
      resolveCharacterPool({
        scope: { universeId: "anime", franchiseId: "dc-universe" },
      }),
    ).toThrowError(
      expect.objectContaining({ code: "INVALID_UNIVERSE_FRANCHISE" }),
    );
  });

  it("rejects unsupported roster versions, invalid roles, and invalid categories", () => {
    expect(() =>
      resolveCharacterPool({
        scope: { universeId: "anime" },
        rosterVersion: "0.0.0",
      }),
    ).toThrowError(
      expect.objectContaining({ code: "UNSUPPORTED_ROSTER_VERSION" }),
    );

    expect(() =>
      resolveCharacterPool({
        scope: { universeId: "anime" },
        roleConstraints: { roles: ["Mystic"] },
      }),
    ).toThrowError(expect.objectContaining({ code: "INVALID_ROLE" }));

    expect(() =>
      resolveCharacterPool({
        scope: { universeId: "anime" },
        category: "unknown" as CatalogCategory,
      }),
    ).toThrowError(expect.objectContaining({ code: "INVALID_CATEGORY" }));

    expect(() =>
      resolveCharacterPool({
        scope: { universeId: "anime" },
        roleConstraints: { category: "unknown" as CatalogCategory },
      }),
    ).toThrowError(expect.objectContaining({ code: "INVALID_CATEGORY" }));

    expect(() =>
      resolveCharacterPool({
        scope: { universeId: "anime" },
        modeRequirements: {
          allowedCategories: ["unknown" as CatalogCategory],
        },
      }),
    ).toThrowError(expect.objectContaining({ code: "INVALID_CATEGORY" }));
  });

  it("applies category and mode filters after franchise filtering", () => {
    const heroes = resolveCharacterPool({
      scope: { universeId: "anime", franchiseId: "naruto" },
      category: "heroes",
      includeVariants: true,
    });
    const excluded = resolveCharacterPool({
      scope: { universeId: "anime", franchiseId: "naruto" },
      modeRequirements: { excludedCharacterIds: ["anime-naruto"] },
      includeVariants: true,
    });
    const allowed = resolveCharacterPool({
      scope: { universeId: "anime", franchiseId: "naruto" },
      modeRequirements: { allowedCharacterIds: ["anime-naruto"] },
      includeVariants: true,
    });
    const animeVillains = resolveCharacterPool({
      scope: { universeId: "anime", franchiseId: "anime-multiverse" },
      modeRequirements: { allowedCategories: ["villains"] },
      includeVariants: true,
    });
    const roleHeroes = resolveCharacterPool({
      scope: { universeId: "anime", franchiseId: "naruto" },
      roleConstraints: { roles: ["Captain"], category: "heroes" },
      includeVariants: true,
    });

    expect(
      heroes.characters.every((character) => character.category === "hero"),
    ).toBe(true);
    expect(
      excluded.characters.every(
        (character) => character.id !== "anime-naruto",
      ),
    ).toBe(true);
    expect(allowed.characters.map((character) => character.id)).toEqual([
      "anime-naruto",
    ]);
    expect(
      animeVillains.characters.every(
        (character) => character.category === "villain",
      ),
    ).toBe(true);
    expect(
      roleHeroes.characters.every(
        (character) => character.category === "hero",
      ),
    ).toBe(true);
  });

  it("enforces mode minimum pool requirements", () => {
    expect(() =>
      resolveCharacterPool({
        scope: { universeId: "anime", franchiseId: "naruto" },
        modeRequirements: { minimumCharacters: 5 },
      }),
    ).toThrowError(expect.objectContaining({ code: "POOL_TOO_SMALL" }));
  });

  it("uses the current roster version by default", () => {
    const pool = resolveCharacterPool({ scope: { universeId: "marvel" } });

    expect(pool.rosterVersion).toBe(CURRENT_ROSTER_VERSION);
    expect(pool.characters).toHaveLength(48);
  });
});

describe("existing gameplay regression", () => {
  it("completes a Local 1v1 draft and calculates its battle", () => {
    let state = createDraftState(localConfig(), () => 0);
    let safety = 0;

    while (state.phase !== "complete" && safety < 20) {
      safety += 1;
      const drawn = drawCharacter(state, () => 0);
      expect(drawn.ok).toBe(true);
      if (!drawn.ok) break;

      const slot = assignableSlots(drawn.state)[0];
      expect(slot).toBeDefined();
      if (!slot) break;

      const assigned = assignCharacter(drawn.state, slot.id);
      expect(assigned.ok).toBe(true);
      if (!assigned.ok) break;
      state = assigned.state;
    }

    expect(state.phase).toBe("complete");
    expect(state.history).toHaveLength(6);
    expect(
      new Set(state.history.map((pick) => pick.characterId)).size,
    ).toBe(6);

    const calculation = calculateBattleResult(state);
    expect(calculation.ok).toBe(true);
  });

  it("keeps CPU and variant choices inside the resolved franchise pool", () => {
    const narutoPool = resolveCharacterPool({
      scope: { universeId: "anime", franchiseId: "naruto" },
      includeVariants: true,
    });
    const baseState = createDraftState(cpuConfig(), () => 0);
    const state = {
      ...baseState,
      currentPlayer: "player2" as const,
      pool: narutoPool.characters.map((character) => character.id),
    };
    const decision = chooseCpuCharacter(state);

    expect(decision).not.toBeNull();
    expect(state.pool).toContain(decision?.characterId);
    expect(
      narutoPool.characters
        .find((character) => character.id === decision?.characterId)
        ?.primaryFranchiseId,
    ).toBe("naruto");
  });

  it("keeps every concrete universe in the catalog universe registry", () => {
    expect(Object.keys(CATALOG_UNIVERSE_MAP)).toHaveLength(6);
  });
});
