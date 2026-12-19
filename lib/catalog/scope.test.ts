import { describe, expect, it } from "vitest";

import { charactersForFranchise } from "@/lib/catalog/roster";
import { resolveDraftCharacterPool } from "@/lib/catalog/scope";
import type { CatalogCharacter, CatalogUniverseId } from "@/lib/catalog/types";
import { CHARACTER_MAP, charactersForUniverse } from "@/lib/characters";
import type { DraftSetup } from "@/lib/draft-config";
import { buildDraftConfig, createDraftSetup } from "@/lib/draft-config";
import { createDraftState, shuffle } from "@/lib/draft-engine";
import type { UniverseId } from "@/lib/universes";

function createConfig(overrides: Partial<DraftSetup> = {}) {
  return buildDraftConfig({
    ...createDraftSetup("anime", "local"),
    player1Name: "Alpha",
    player2Name: "Bravo",
    ...overrides,
  });
}

function characterIds(characters: { id: string }[]): string[] {
  return characters.map((character) => character.id);
}

describe("draft character pool scope adapter", () => {
  it("returns only Naruto character IDs for the Naruto franchise scope", () => {
    const pool = resolveDraftCharacterPool({
      universe: "anime",
      franchiseId: "naruto",
    });
    const expected = charactersForFranchise("naruto", true);

    expect(pool.length).toBeGreaterThan(0);
    expect(characterIds(pool)).toEqual(characterIds(expected));
    expect(
      pool.every((character) => character.primaryFranchiseId === "naruto"),
    ).toBe(true);
  });

  it("returns only One Piece character IDs for the One Piece franchise scope", () => {
    const pool = resolveDraftCharacterPool({
      universe: "anime",
      franchiseId: "one-piece",
    });
    const expected = charactersForFranchise("one-piece", true);

    expect(pool.length).toBeGreaterThan(0);
    expect(characterIds(pool)).toEqual(characterIds(expected));
    expect(
      pool.every((character) => character.primaryFranchiseId === "one-piece"),
    ).toBe(true);
  });

  it("returns the full anime pool for Anime Multiverse", () => {
    const pool = resolveDraftCharacterPool({
      universe: "anime",
      franchiseId: "anime-multiverse",
    });
    const wholeUniverse = resolveDraftCharacterPool({ universe: "anime" });
    const legacy = charactersForUniverse("anime");

    expect(pool.length).toBeGreaterThan(0);
    expect(characterIds(pool)).toEqual(characterIds(wholeUniverse));
    expect(characterIds(pool)).toEqual(characterIds(legacy));
  });

  it("supports Cartoon, Movie, and Video Game franchises and multiverses", () => {
    const cases: {
      universe: CatalogUniverseId;
      franchiseId: string;
      aggregateFranchiseId: string;
    }[] = [
      {
        universe: "cartoons",
        franchiseId: "tom-and-jerry",
        aggregateFranchiseId: "cartoon-multiverse",
      },
      {
        universe: "movies",
        franchiseId: "the-matrix",
        aggregateFranchiseId: "movie-multiverse",
      },
      {
        universe: "games",
        franchiseId: "halo",
        aggregateFranchiseId: "video-game-multiverse",
      },
    ];

    for (const { universe, franchiseId, aggregateFranchiseId } of cases) {
      const franchisePool = resolveDraftCharacterPool({
        universe,
        franchiseId,
      });
      expect(franchisePool.length).toBeGreaterThan(0);
      expect(
        franchisePool.every((character) =>
          character.franchiseIds.includes(franchiseId),
        ),
      ).toBe(true);

      const aggregatePool = resolveDraftCharacterPool({
        universe,
        franchiseId: aggregateFranchiseId,
      });
      expect(characterIds(aggregatePool)).toEqual(
        characterIds(resolveDraftCharacterPool({ universe })),
      );
    }
  });

  it("keeps Marvel and DC pools unchanged for direct selection", () => {
    for (const universe of ["marvel", "dc"] as const) {
      const franchiseId =
        universe === "marvel" ? "marvel-universe" : "dc-universe";
      const expected = characterIds(charactersForUniverse(universe));

      expect(characterIds(resolveDraftCharacterPool({ universe }))).toEqual(
        expected,
      );
      expect(
        characterIds(
          resolveDraftCharacterPool({ universe, franchiseId }),
        ),
      ).toEqual(expected);
    }
  });

  it("preserves whole-universe draft pools and order when franchiseId is absent", () => {
    const universes: UniverseId[] = [
      "marvel",
      "dc",
      "anime",
      "cartoons",
      "movies",
      "games",
      "multiverse",
    ];

    for (const universe of universes) {
      const state = createDraftState(
        createConfig({ universe }),
        () => 0,
      );
      const expectedPool = shuffle(
        characterIds(charactersForUniverse(universe, "all")),
        () => 0,
      );

      expect(state.pool).toEqual(expectedPool);
    }
  });

  it("keeps category filtering working within franchise scopes", () => {
    const categories = ["heroes", "villains", "all"] as const;

    for (const category of categories) {
      const scopedPool = resolveDraftCharacterPool(
        { universe: "anime", franchiseId: "anime-multiverse" },
        category,
      );
      expect(characterIds(scopedPool)).toEqual(
        characterIds(charactersForUniverse("anime", category)),
      );

      if (category === "heroes") {
        expect(
          scopedPool.every((character) => character.category === "hero"),
        ).toBe(true);
      }
      if (category === "villains") {
        expect(
          scopedPool.every((character) => character.category === "villain"),
        ).toBe(true);
      }
    }

    const narutoHeroes = createDraftState(
      createConfig({ franchiseId: "naruto", category: "heroes" }),
      () => 0,
    );
    expect(narutoHeroes.pool.length).toBeGreaterThan(0);
    expect(
      narutoHeroes.pool.every((id) => CHARACTER_MAP[id]?.category === "hero"),
    ).toBe(true);
  });

  it("keeps every scoped draft character ID resolvable in CHARACTER_MAP", () => {
    const scopes: {
      universe: UniverseId;
      franchiseId?: string;
    }[] = [
      { universe: "anime", franchiseId: "naruto" },
      { universe: "anime", franchiseId: "one-piece" },
      { universe: "anime", franchiseId: "anime-multiverse" },
      { universe: "cartoons", franchiseId: "tom-and-jerry" },
      { universe: "cartoons", franchiseId: "cartoon-multiverse" },
      { universe: "movies", franchiseId: "movie-multiverse" },
      { universe: "games", franchiseId: "halo" },
      { universe: "games", franchiseId: "video-game-multiverse" },
      { universe: "marvel" },
      { universe: "dc" },
      { universe: "multiverse" },
    ];

    for (const scope of scopes) {
      const pool: CatalogCharacter[] = resolveDraftCharacterPool(scope);
      expect(pool.length).toBeGreaterThan(0);
      expect(
        pool.every((character) => CHARACTER_MAP[character.id] !== undefined),
      ).toBe(true);
    }
  });
});
