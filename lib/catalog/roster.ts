import type { Character } from "@/lib/characters/types";
import { ANIME_CHARACTERS } from "@/lib/characters/data/anime";
import { CARTOONS_CHARACTERS } from "@/lib/characters/data/cartoons";
import { DC_CHARACTERS } from "@/lib/characters/data/dc";
import { GAMES_CHARACTERS } from "@/lib/characters/data/games";
import { MARVEL_CHARACTERS } from "@/lib/characters/data/marvel";
import { MOVIES_CHARACTERS } from "@/lib/characters/data/movies";
import { createExpandedRoster } from "@/lib/characters/variants";
import { FRANCHISE_MAP } from "@/lib/catalog/franchises";
import type {
  CanonicalCatalogCharacter,
  CatalogCharacter,
  CatalogUniverseId,
  FranchiseId,
  FranchiseReadiness,
  SyntheticCatalogVariant,
} from "@/lib/catalog/types";
import { CATALOG_UNIVERSE_MAP } from "@/lib/catalog/universes";

export const CURRENT_ROSTER_VERSION = "1.0.0";
export const MIN_READY_CANONICAL_CHARACTERS = 20;
export const MIN_READY_HEROES = 10;
export const MIN_READY_VILLAINS = 10;

export const CANONICAL_CHARACTERS_BY_UNIVERSE: Record<
  CatalogUniverseId,
  Character[]
> = {
  marvel: MARVEL_CHARACTERS,
  dc: DC_CHARACTERS,
  anime: ANIME_CHARACTERS,
  cartoons: CARTOONS_CHARACTERS,
  movies: MOVIES_CHARACTERS,
  games: GAMES_CHARACTERS,
};

const FRANCHISE_MEMBERS = {
  "marvel-universe": [
    "marvel-spider-man",
    "marvel-iron-man",
    "marvel-thor",
    "marvel-hulk",
    "marvel-captain-america",
    "marvel-black-panther",
    "marvel-doctor-strange",
    "marvel-black-widow",
    "marvel-thanos",
    "marvel-loki",
    "marvel-magneto",
    "marvel-green-goblin",
  ],
  "dc-universe": [
    "dc-superman",
    "dc-batman",
    "dc-wonder-woman",
    "dc-the-flash",
    "dc-aquaman",
    "dc-green-lantern",
    "dc-shazam",
    "dc-supergirl",
    "dc-joker",
    "dc-darkseid",
    "dc-bane",
    "dc-deathstroke",
  ],
  naruto: [
    "anime-naruto",
    "anime-sasuke",
    "anime-sakura",
    "anime-kakashi",
    "anime-shikamaru",
    "anime-orochimaru",
    "anime-itachi",
    "anime-pain",
    "anime-madara",
    "anime-obito",
  ],
  "one-piece": [
    "anime-luffy",
    "anime-zoro",
    "anime-nami",
    "anime-sanji",
    "anime-robin",
    "anime-blackbeard",
    "anime-doflamingo",
    "anime-kaido",
    "anime-crocodile",
    "anime-akainu",
  ],
  "dragon-ball": [
    "anime-goku",
    "anime-frieza",
    "anime-vegeta",
    "anime-piccolo",
    "anime-gohan",
    "anime-krillin",
    "anime-bulma",
    "anime-cell",
    "anime-majin-buu",
    "anime-dabura",
  ],
  "jujutsu-kaisen": [
    "anime-yuji",
    "anime-megumi",
    "anime-nobara",
    "anime-gojo",
    "anime-maki",
    "anime-sukuna",
    "anime-mahito",
    "anime-kenjaku",
    "anime-jogo",
    "anime-toji",
  ],
  "demon-slayer": [
    "anime-tanjiro",
    "anime-muzan",
    "anime-nezuko",
    "anime-zenitsu",
    "anime-inosuke",
    "anime-giyu",
    "anime-akaza",
    "anime-doma",
    "anime-kokushibo",
    "anime-gyutaro",
  ],
  bleach: [
    "anime-ichigo",
    "anime-rukia",
    "anime-uryu",
    "anime-kenpachi",
    "anime-renji",
    "anime-aizen",
    "anime-ulquiorra",
    "anime-yhwach",
    "anime-grimmjow",
    "anime-gin",
  ],
  "one-punch-man": [
    "anime-saitama",
    "anime-genos",
    "anime-tatsumaki",
    "anime-bang",
    "anime-mumen-rider",
    "anime-boros",
    "anime-garou",
    "anime-orochi",
    "anime-deep-sea-king",
    "anime-sonic",
  ],
  "black-clover": [
    "anime-asta",
    "anime-yuno",
    "anime-noelle",
    "anime-yami",
    "anime-mereoleona",
    "anime-licht",
    "anime-dante",
    "anime-zagred",
    "anime-patry",
    "anime-vetto",
  ],
  "attack-on-titan": [
    "anime-eren",
    "anime-mikasa",
    "anime-armin",
    "anime-levi",
    "anime-erwin",
    "anime-reiner",
    "anime-zeke",
    "anime-annie",
    "anime-bertholdt",
    "anime-kenny",
  ],
  "death-note": [
    "anime-light",
    "anime-l",
    "anime-near",
    "anime-mello",
    "anime-soichiro",
    "anime-matsuda",
    "anime-aizawa",
    "anime-misa",
    "anime-mikami",
    "anime-takada",
  ],
  "hunter-x-hunter": [
    "anime-meruem",
    "anime-gon",
    "anime-killua",
    "anime-kurapika",
    "anime-leorio",
    "anime-netero",
    "anime-hisoka",
    "anime-chrollo",
    "anime-neferpitou",
    "anime-illumi",
  ],
  asterix: ["cartoons-asterix", "cartoons-obelix"],
  "scooby-doo": ["cartoons-scooby-doo", "cartoons-shaggy"],
  popeye: ["cartoons-popeye"],
  "looney-tunes": ["cartoons-bugs-bunny", "cartoons-wile-e-coyote"],
  "tom-and-jerry": ["cartoons-tom"],
  "donald-duck": ["cartoons-donald-duck"],
  "the-wacky-races": ["cartoons-dick-dastardly"],
  thundercats: ["cartoons-mumm-ra"],
  "the-powerpuff-girls": ["cartoons-him"],
  "the-terminator": ["movies-terminator"],
  alien: ["movies-ripley"],
  "indiana-jones": ["movies-indiana-jones"],
  "the-matrix": ["movies-neo", "movies-agent-smith"],
  "john-wick": ["movies-john-wick"],
  "mission-impossible": ["movies-ethan-hunt"],
  "top-gun": ["movies-maverick"],
  "the-hunger-games": ["movies-katniss"],
  "star-wars": ["movies-darth-vader"],
  "inglourious-basterds": ["movies-hans-landa"],
  hannibal: ["movies-hannibal"],
  halo: ["games-master-chief"],
  "god-of-war": ["games-kratos"],
  "the-witcher": ["games-geralt"],
  "metal-gear": ["games-solid-snake"],
  "tomb-raider": ["games-lara-croft"],
  sonic: ["games-sonic", "games-metal-sonic"],
  "final-fantasy-vii": ["games-cloud", "games-sephiroth"],
  "super-mario": ["games-bowser"],
  "the-legend-of-zelda": ["games-link", "games-ganon"],
} satisfies Record<string, readonly string[]>;

function buildPrimaryFranchiseMap(): Map<string, FranchiseId> {
  const primaryFranchises = new Map<string, FranchiseId>();

  for (const [franchiseId, characterIds] of Object.entries(
    FRANCHISE_MEMBERS,
  )) {
    if (!FRANCHISE_MAP[franchiseId]) {
      throw new Error(`Unknown franchise in canonical roster: ${franchiseId}`);
    }

    for (const characterId of characterIds) {
      if (primaryFranchises.has(characterId)) {
        throw new Error(
          `Character has more than one primary franchise: ${characterId}`,
        );
      }
      primaryFranchises.set(characterId, franchiseId);
    }
  }

  for (const characters of Object.values(CANONICAL_CHARACTERS_BY_UNIVERSE)) {
    for (const character of characters) {
      if (!primaryFranchises.has(character.id)) {
        throw new Error(
          `Canonical character has no primary franchise: ${character.id}`,
        );
      }
    }
  }

  return primaryFranchises;
}

const PRIMARY_FRANCHISE_BY_CHARACTER_ID = buildPrimaryFranchiseMap();

const CANONICAL_CHARACTER_MAP = Object.values(
  CANONICAL_CHARACTERS_BY_UNIVERSE,
).reduce(
  (characters, universeCharacters) => {
    for (const character of universeCharacters) {
      characters[character.id] = character;
    }
    return characters;
  },
  {} as Record<string, Character>,
);

export const CANONICAL_CATALOG_CHARACTERS: CanonicalCatalogCharacter[] = Object.values(
  CANONICAL_CHARACTERS_BY_UNIVERSE,
).flatMap((characters) =>
  characters.map((character) => {
    const primaryFranchiseId = PRIMARY_FRANCHISE_BY_CHARACTER_ID.get(
      character.id,
    );
    if (!primaryFranchiseId) {
      throw new Error(`Character has no primary franchise: ${character.id}`);
    }

    const aggregateFranchiseId =
      CATALOG_UNIVERSE_MAP[character.universe].aggregateFranchiseId;
    const franchiseIds = aggregateFranchiseId
      ? [primaryFranchiseId, aggregateFranchiseId]
      : [primaryFranchiseId];

    return {
      ...character,
      primaryFranchiseId,
      franchiseIds,
      origin: "canonical",
      baseCharacterId: null,
    };
  }),
);

export const EXPANDED_CHARACTERS_BY_UNIVERSE = Object.entries(
  CANONICAL_CHARACTERS_BY_UNIVERSE,
).reduce(
  (rosters, [universe, characters]) => {
    rosters[universe as CatalogUniverseId] = createExpandedRoster(characters);
    return rosters;
  },
  {} as Record<CatalogUniverseId, Character[]>,
);

export const SYNTHETIC_CATALOG_VARIANTS: SyntheticCatalogVariant[] = Object.values(
  EXPANDED_CHARACTERS_BY_UNIVERSE,
).flatMap((characters) =>
  characters.flatMap((character) => {
    if (CANONICAL_CHARACTER_MAP[character.id]) {
      return [];
    }

    const baseCharacterId = character.id.replace(/-variant-\d+$/, "");
    const baseCharacter = CANONICAL_CHARACTER_MAP[baseCharacterId];
    if (!baseCharacter) {
      throw new Error(`Variant has no canonical base: ${character.id}`);
    }

    const canonicalCharacter = CANONICAL_CATALOG_CHARACTERS.find(
      (entry) => entry.id === baseCharacterId,
    );
    if (!canonicalCharacter) {
      throw new Error(`Variant has no catalog base: ${character.id}`);
    }

    return [
      {
        ...character,
        primaryFranchiseId: canonicalCharacter.primaryFranchiseId,
        franchiseIds: [...canonicalCharacter.franchiseIds],
        origin: "synthetic-variant",
        baseCharacterId,
      },
    ];
  }),
);

export const ALL_CATALOG_CHARACTERS: CatalogCharacter[] = [
  ...CANONICAL_CATALOG_CHARACTERS,
  ...SYNTHETIC_CATALOG_VARIANTS,
];

export const CATALOG_CHARACTER_MAP = ALL_CATALOG_CHARACTERS.reduce(
  (characters, character) => {
    if (characters[character.id]) {
      throw new Error(`Duplicate catalog character ID: ${character.id}`);
    }
    characters[character.id] = character;
    return characters;
  },
  {} as Record<string, CatalogCharacter>,
);

export function charactersForFranchise(
  franchiseId: FranchiseId,
  includeVariants = true,
): CatalogCharacter[] {
  if (!FRANCHISE_MAP[franchiseId]) {
    throw new Error(`Unknown catalog franchise: ${franchiseId}`);
  }

  return ALL_CATALOG_CHARACTERS.filter(
    (character) =>
      character.franchiseIds.includes(franchiseId) &&
      (includeVariants || character.origin === "canonical"),
  );
}

export function getFranchiseReadiness(
  franchiseId: FranchiseId,
): FranchiseReadiness {
  if (!FRANCHISE_MAP[franchiseId]) {
    throw new Error(`Unknown catalog franchise: ${franchiseId}`);
  }

  const canonicalCharacters = charactersForFranchise(franchiseId, false);
  const runtimeCharacters = charactersForFranchise(franchiseId, true);
  const canonicalHeroCount = canonicalCharacters.filter(
    (character) => character.category === "hero",
  ).length;
  const canonicalVillainCount = canonicalCharacters.filter(
    (character) => character.category === "villain",
  ).length;

  const status =
    canonicalCharacters.length === 0
      ? "unpopulated"
      : canonicalCharacters.length >= MIN_READY_CANONICAL_CHARACTERS &&
          canonicalHeroCount >= MIN_READY_HEROES &&
          canonicalVillainCount >= MIN_READY_VILLAINS
        ? "ready"
        : "populated";

  return {
    status,
    canonicalCharacterCount: canonicalCharacters.length,
    runtimeCharacterCount: runtimeCharacters.length,
    canonicalHeroCount,
    canonicalVillainCount,
  };
}
