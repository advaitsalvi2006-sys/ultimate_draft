import { describe, expect, it } from "vitest";

import { calculateBattleResult } from "@/lib/battle-engine";
import { charactersForUniverse } from "@/lib/characters";
import { ANIME_CHARACTERS } from "@/lib/characters/data/anime";
import { isValidCharacter } from "@/lib/characters/types";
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
  "anime-sasuke": "naruto",
  "anime-sakura": "naruto",
  "anime-kakashi": "naruto",
  "anime-shikamaru": "naruto",
  "anime-orochimaru": "naruto",
  "anime-itachi": "naruto",
  "anime-pain": "naruto",
  "anime-madara": "naruto",
  "anime-obito": "naruto",
  "anime-zoro": "one-piece",
  "anime-nami": "one-piece",
  "anime-sanji": "one-piece",
  "anime-robin": "one-piece",
  "anime-blackbeard": "one-piece",
  "anime-doflamingo": "one-piece",
  "anime-kaido": "one-piece",
  "anime-crocodile": "one-piece",
  "anime-akainu": "one-piece",
  "anime-vegeta": "dragon-ball",
  "anime-piccolo": "dragon-ball",
  "anime-gohan": "dragon-ball",
  "anime-krillin": "dragon-ball",
  "anime-bulma": "dragon-ball",
  "anime-cell": "dragon-ball",
  "anime-majin-buu": "dragon-ball",
  "anime-dabura": "dragon-ball",
  "anime-eren": "attack-on-titan",
  "anime-mikasa": "attack-on-titan",
  "anime-armin": "attack-on-titan",
  "anime-levi": "attack-on-titan",
  "anime-erwin": "attack-on-titan",
  "anime-reiner": "attack-on-titan",
  "anime-zeke": "attack-on-titan",
  "anime-annie": "attack-on-titan",
  "anime-bertholdt": "attack-on-titan",
  "anime-kenny": "attack-on-titan",
  "anime-l": "death-note",
  "anime-near": "death-note",
  "anime-mello": "death-note",
  "anime-soichiro": "death-note",
  "anime-matsuda": "death-note",
  "anime-aizawa": "death-note",
  "anime-misa": "death-note",
  "anime-mikami": "death-note",
  "anime-takada": "death-note",
  "anime-gon": "hunter-x-hunter",
  "anime-killua": "hunter-x-hunter",
  "anime-kurapika": "hunter-x-hunter",
  "anime-leorio": "hunter-x-hunter",
  "anime-netero": "hunter-x-hunter",
  "anime-hisoka": "hunter-x-hunter",
  "anime-chrollo": "hunter-x-hunter",
  "anime-neferpitou": "hunter-x-hunter",
  "anime-illumi": "hunter-x-hunter",
  "anime-megumi": "jujutsu-kaisen",
  "anime-nobara": "jujutsu-kaisen",
  "anime-gojo": "jujutsu-kaisen",
  "anime-maki": "jujutsu-kaisen",
  "anime-sukuna": "jujutsu-kaisen",
  "anime-mahito": "jujutsu-kaisen",
  "anime-kenjaku": "jujutsu-kaisen",
  "anime-jogo": "jujutsu-kaisen",
  "anime-toji": "jujutsu-kaisen",
  "anime-nezuko": "demon-slayer",
  "anime-zenitsu": "demon-slayer",
  "anime-inosuke": "demon-slayer",
  "anime-giyu": "demon-slayer",
  "anime-akaza": "demon-slayer",
  "anime-doma": "demon-slayer",
  "anime-kokushibo": "demon-slayer",
  "anime-gyutaro": "demon-slayer",
  "anime-rukia": "bleach",
  "anime-uryu": "bleach",
  "anime-kenpachi": "bleach",
  "anime-renji": "bleach",
  "anime-aizen": "bleach",
  "anime-ulquiorra": "bleach",
  "anime-yhwach": "bleach",
  "anime-grimmjow": "bleach",
  "anime-gin": "bleach",
  "anime-genos": "one-punch-man",
  "anime-tatsumaki": "one-punch-man",
  "anime-bang": "one-punch-man",
  "anime-mumen-rider": "one-punch-man",
  "anime-boros": "one-punch-man",
  "anime-garou": "one-punch-man",
  "anime-orochi": "one-punch-man",
  "anime-deep-sea-king": "one-punch-man",
  "anime-sonic": "one-punch-man",
  "anime-yuno": "black-clover",
  "anime-noelle": "black-clover",
  "anime-yami": "black-clover",
  "anime-mereoleona": "black-clover",
  "anime-licht": "black-clover",
  "anime-dante": "black-clover",
  "anime-zagred": "black-clover",
  "anime-patry": "black-clover",
  "anime-vetto": "black-clover",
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

  it("classifies every canonical character exactly once", () => {
    const primaryFranchises = Object.fromEntries(
      CANONICAL_CATALOG_CHARACTERS.map((character) => [
        character.id,
        character.primaryFranchiseId,
      ]),
    );

    expect(CANONICAL_CATALOG_CHARACTERS).toHaveLength(170);
    expect(primaryFranchises).toEqual(EXPECTED_PRIMARY_FRANCHISES);
  });

  it("separates canonical characters from synthetic variants", () => {
    expect(CANONICAL_CATALOG_CHARACTERS).toHaveLength(170);
    expect(SYNTHETIC_CATALOG_VARIANTS).toHaveLength(180);
    expect(ALL_CATALOG_CHARACTERS).toHaveLength(350);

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

describe("Anime Batch B roster", () => {
  const BATCH_B_ADDITIONS = {
    naruto: {
      heroes: [
        "anime-sasuke",
        "anime-sakura",
        "anime-kakashi",
        "anime-shikamaru",
      ],
      villains: [
        "anime-orochimaru",
        "anime-itachi",
        "anime-pain",
        "anime-madara",
        "anime-obito",
      ],
    },
    "one-piece": {
      heroes: ["anime-zoro", "anime-nami", "anime-sanji", "anime-robin"],
      villains: [
        "anime-blackbeard",
        "anime-doflamingo",
        "anime-kaido",
        "anime-crocodile",
        "anime-akainu",
      ],
    },
    "dragon-ball": {
      heroes: [
        "anime-vegeta",
        "anime-piccolo",
        "anime-gohan",
        "anime-krillin",
        "anime-bulma",
      ],
      villains: ["anime-cell", "anime-majin-buu", "anime-dabura"],
    },
  } as const;
  const BATCH_B_IDS = Object.values(BATCH_B_ADDITIONS).flatMap((groups) => [
    ...groups.heroes,
    ...groups.villains,
  ]);

  it("adds 26 unique and valid canonical characters", () => {
    expect(BATCH_B_IDS).toHaveLength(26);
    expect(new Set(BATCH_B_IDS).size).toBe(26);

    for (const id of BATCH_B_IDS) {
      const character = CANONICAL_CATALOG_CHARACTERS.find(
        (entry) => entry.id === id,
      );

      expect(character).toBeDefined();
      expect(character && isValidCharacter(character)).toBe(true);
      expect(character?.universe).toBe("anime");
    }
  });

  it("assigns each addition to the approved franchise and category", () => {
    for (const [franchiseId, groups] of Object.entries(BATCH_B_ADDITIONS)) {
      for (const [group, ids] of Object.entries(groups)) {
        const expectedCategory = group === "heroes" ? "hero" : "villain";

        for (const id of ids) {
          const character = CANONICAL_CATALOG_CHARACTERS.find(
            (entry) => entry.id === id,
          );

          expect(character?.category).toBe(expectedCategory);
          expect(character?.primaryFranchiseId).toBe(franchiseId);
          expect(character?.franchiseIds).toContain(franchiseId);
          expect(character?.franchiseIds).toContain("anime-multiverse");
        }
      }
    }
  });

  it("does not duplicate aliases or identities", () => {
    const names = ANIME_CHARACTERS.map((character) =>
      character.name.trim().toLowerCase(),
    );

    expect(new Set(names).size).toBe(names.length);
    expect(ANIME_CHARACTERS.some((character) => character.id === "anime-tobi")).toBe(
      false,
    );
    expect(
      ANIME_CHARACTERS.some((character) => character.id === "anime-nagato"),
    ).toBe(false);
    expect(
      ANIME_CHARACTERS.some((character) => character.id === "anime-teach"),
    ).toBe(false);
    expect(
      ANIME_CHARACTERS.filter(
        (character) => character.name === "Marshall D. Teach",
      ),
    ).toHaveLength(1);
  });

  it("makes Naruto, One Piece and Dragon Ball playable at 5v5 All", () => {
    for (const franchiseId of [
      "naruto",
      "one-piece",
      "dragon-ball",
    ] as const) {
      const readiness = getFranchiseReadiness(franchiseId);
      const pool = resolveCharacterPool({
        scope: { universeId: "anime", franchiseId },
        category: "all",
      });

      expect(readiness.runtimeCharacterCount).toBeGreaterThanOrEqual(10);
      expect(pool.characters.length).toBeGreaterThanOrEqual(10);
    }
  });
});

describe("Anime Batch A roster", () => {
  const BATCH_A_ADDITIONS = {
    "attack-on-titan": {
      heroes: [
        "anime-eren",
        "anime-mikasa",
        "anime-armin",
        "anime-levi",
        "anime-erwin",
      ],
      villains: [
        "anime-reiner",
        "anime-zeke",
        "anime-annie",
        "anime-bertholdt",
        "anime-kenny",
      ],
    },
    "death-note": {
      heroes: [
        "anime-l",
        "anime-near",
        "anime-mello",
        "anime-soichiro",
        "anime-matsuda",
        "anime-aizawa",
      ],
      villains: ["anime-misa", "anime-mikami", "anime-takada"],
    },
    "hunter-x-hunter": {
      heroes: [
        "anime-gon",
        "anime-killua",
        "anime-kurapika",
        "anime-leorio",
        "anime-netero",
      ],
      villains: [
        "anime-hisoka",
        "anime-chrollo",
        "anime-neferpitou",
        "anime-illumi",
      ],
    },
  } as const;
  const BATCH_A_IDS = Object.values(BATCH_A_ADDITIONS).flatMap((groups) => [
    ...groups.heroes,
    ...groups.villains,
  ]);

  it("adds 28 unique and valid canonical characters", () => {
    expect(BATCH_A_IDS).toHaveLength(28);
    expect(new Set(BATCH_A_IDS).size).toBe(28);

    for (const id of BATCH_A_IDS) {
      const character = CANONICAL_CATALOG_CHARACTERS.find(
        (entry) => entry.id === id,
      );

      expect(character).toBeDefined();
      expect(character && isValidCharacter(character)).toBe(true);
      expect(character?.universe).toBe("anime");
    }
  });

  it("assigns each addition to the approved franchise and category", () => {
    for (const [franchiseId, groups] of Object.entries(BATCH_A_ADDITIONS)) {
      for (const [group, ids] of Object.entries(groups)) {
        const expectedCategory = group === "heroes" ? "hero" : "villain";

        for (const id of ids) {
          const character = CANONICAL_CATALOG_CHARACTERS.find(
            (entry) => entry.id === id,
          );

          expect(character?.category).toBe(expectedCategory);
          expect(character?.primaryFranchiseId).toBe(franchiseId);
          expect(character?.franchiseIds).toContain(franchiseId);
          expect(character?.franchiseIds).toContain("anime-multiverse");
        }
      }
    }
  });

  it("does not duplicate aliases or identities", () => {
    expect(
      ANIME_CHARACTERS.filter((character) => character.name === "Light Yagami"),
    ).toHaveLength(1);
    expect(
      ANIME_CHARACTERS.filter((character) => character.name === "Meruem"),
    ).toHaveLength(1);
    expect(
      ANIME_CHARACTERS.filter((character) => character.name === "Eren Yeager"),
    ).toHaveLength(1);
    expect(
      ANIME_CHARACTERS.some((character) => character.name === "Kira"),
    ).toBe(false);
  });

  it("makes Attack on Titan, Death Note and Hunter × Hunter playable at 5v5 All", () => {
    for (const franchiseId of [
      "attack-on-titan",
      "death-note",
      "hunter-x-hunter",
    ] as const) {
      const readiness = getFranchiseReadiness(franchiseId);
      const pool = resolveCharacterPool({
        scope: { universeId: "anime", franchiseId },
        category: "all",
      });

      expect(readiness.runtimeCharacterCount).toBeGreaterThanOrEqual(10);
      expect(pool.characters.length).toBeGreaterThanOrEqual(10);
    }
  });
});

describe("Anime Batch C roster", () => {
  const BATCH_C_ADDITIONS = {
    "jujutsu-kaisen": {
      heroes: [
        "anime-megumi",
        "anime-nobara",
        "anime-gojo",
        "anime-maki",
      ],
      villains: [
        "anime-sukuna",
        "anime-mahito",
        "anime-kenjaku",
        "anime-jogo",
        "anime-toji",
      ],
    },
    "demon-slayer": {
      heroes: [
        "anime-nezuko",
        "anime-zenitsu",
        "anime-inosuke",
        "anime-giyu",
      ],
      villains: [
        "anime-akaza",
        "anime-doma",
        "anime-kokushibo",
        "anime-gyutaro",
      ],
    },
  } as const;
  const BATCH_C_IDS = Object.values(BATCH_C_ADDITIONS).flatMap((groups) => [
    ...groups.heroes,
    ...groups.villains,
  ]);

  it("adds 17 unique and valid canonical characters", () => {
    expect(BATCH_C_IDS).toHaveLength(17);
    expect(new Set(BATCH_C_IDS).size).toBe(17);

    for (const id of BATCH_C_IDS) {
      const character = CANONICAL_CATALOG_CHARACTERS.find(
        (entry) => entry.id === id,
      );

      expect(character).toBeDefined();
      expect(character && isValidCharacter(character)).toBe(true);
      expect(character?.universe).toBe("anime");
    }
  });

  it("assigns each addition to the approved franchise and category", () => {
    for (const [franchiseId, groups] of Object.entries(BATCH_C_ADDITIONS)) {
      for (const [group, ids] of Object.entries(groups)) {
        const expectedCategory = group === "heroes" ? "hero" : "villain";

        for (const id of ids) {
          const character = CANONICAL_CATALOG_CHARACTERS.find(
            (entry) => entry.id === id,
          );

          expect(character?.category).toBe(expectedCategory);
          expect(character?.primaryFranchiseId).toBe(franchiseId);
          expect(character?.franchiseIds).toContain(franchiseId);
          expect(character?.franchiseIds).toContain("anime-multiverse");
        }
      }
    }
  });

  it("does not duplicate aliases or identities", () => {
    expect(
      ANIME_CHARACTERS.filter((character) => character.name === "Yuji Itadori"),
    ).toHaveLength(1);
    expect(
      ANIME_CHARACTERS.filter((character) => character.name === "Tanjiro Kamado"),
    ).toHaveLength(1);
    expect(
      ANIME_CHARACTERS.filter((character) => character.name === "Muzan Kibutsuji"),
    ).toHaveLength(1);
  });

  it("makes Jujutsu Kaisen and Demon Slayer playable at 5v5 All", () => {
    for (const franchiseId of ["jujutsu-kaisen", "demon-slayer"] as const) {
      const readiness = getFranchiseReadiness(franchiseId);
      const pool = resolveCharacterPool({
        scope: { universeId: "anime", franchiseId },
        category: "all",
      });

      expect(readiness.runtimeCharacterCount).toBeGreaterThanOrEqual(10);
      expect(pool.characters.length).toBeGreaterThanOrEqual(10);
    }
  });
});

describe("Anime Batch D roster", () => {
  const BATCH_D_ADDITIONS = {
    bleach: {
      heroes: [
        "anime-rukia",
        "anime-uryu",
        "anime-kenpachi",
        "anime-renji",
      ],
      villains: [
        "anime-aizen",
        "anime-ulquiorra",
        "anime-yhwach",
        "anime-grimmjow",
        "anime-gin",
      ],
    },
    "one-punch-man": {
      heroes: [
        "anime-genos",
        "anime-tatsumaki",
        "anime-bang",
        "anime-mumen-rider",
      ],
      villains: [
        "anime-boros",
        "anime-garou",
        "anime-orochi",
        "anime-deep-sea-king",
        "anime-sonic",
      ],
    },
    "black-clover": {
      heroes: [
        "anime-yuno",
        "anime-noelle",
        "anime-yami",
        "anime-mereoleona",
      ],
      villains: [
        "anime-licht",
        "anime-dante",
        "anime-zagred",
        "anime-patry",
        "anime-vetto",
      ],
    },
  } as const;
  const BATCH_D_IDS = Object.values(BATCH_D_ADDITIONS).flatMap((groups) => [
    ...groups.heroes,
    ...groups.villains,
  ]);

  it("adds 27 unique and valid canonical characters", () => {
    expect(BATCH_D_IDS).toHaveLength(27);
    expect(new Set(BATCH_D_IDS).size).toBe(27);

    for (const id of BATCH_D_IDS) {
      const character = CANONICAL_CATALOG_CHARACTERS.find(
        (entry) => entry.id === id,
      );

      expect(character).toBeDefined();
      expect(character && isValidCharacter(character)).toBe(true);
      expect(character?.universe).toBe("anime");
    }
  });

  it("assigns each addition to the approved franchise and category", () => {
    for (const [franchiseId, groups] of Object.entries(BATCH_D_ADDITIONS)) {
      for (const [group, ids] of Object.entries(groups)) {
        const expectedCategory = group === "heroes" ? "hero" : "villain";

        for (const id of ids) {
          const character = CANONICAL_CATALOG_CHARACTERS.find(
            (entry) => entry.id === id,
          );

          expect(character?.category).toBe(expectedCategory);
          expect(character?.primaryFranchiseId).toBe(franchiseId);
          expect(character?.franchiseIds).toContain(franchiseId);
          expect(character?.franchiseIds).toContain("anime-multiverse");
        }
      }
    }
  });

  it("does not duplicate aliases or identities", () => {
    expect(
      ANIME_CHARACTERS.filter((character) => character.name === "Ichigo Kurosaki"),
    ).toHaveLength(1);
    expect(
      ANIME_CHARACTERS.filter((character) => character.name === "Saitama"),
    ).toHaveLength(1);
    expect(
      ANIME_CHARACTERS.filter((character) => character.name === "Asta"),
    ).toHaveLength(1);
    expect(
      ANIME_CHARACTERS.some((character) => character.id === "anime-orochi"),
    ).toBe(true);
    expect(
      ANIME_CHARACTERS.some((character) => character.id === "anime-orochimaru"),
    ).toBe(true);
  });

  it("makes Bleach, One-Punch Man and Black Clover playable at 5v5 All", () => {
    for (const franchiseId of [
      "bleach",
      "one-punch-man",
      "black-clover",
    ] as const) {
      const readiness = getFranchiseReadiness(franchiseId);
      const pool = resolveCharacterPool({
        scope: { universeId: "anime", franchiseId },
        category: "all",
      });

      expect(readiness.runtimeCharacterCount).toBeGreaterThanOrEqual(10);
      expect(pool.characters.length).toBeGreaterThanOrEqual(10);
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
    expect(getFranchiseReadiness("attack-on-titan").status).toBe("populated");
    expect(getFranchiseReadiness("anime-multiverse").status).toBe("ready");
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

    expect(pool.canonicalCharacterCount).toBe(10);
    expect(pool.syntheticVariantCount).toBe(0);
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

    expect(pool.canonicalCharacterCount).toBe(10);
    expect(pool.syntheticVariantCount).toBe(0);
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

    expect(canonicalPool.characters).toHaveLength(110);
    expect(runtimePool.characters).toHaveLength(110);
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
        modeRequirements: { minimumCharacters: 20 },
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
