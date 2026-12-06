import type { CharacterCategory as CategoryFilter } from "@/lib/draft-config";
import type { Character } from "@/lib/characters/types";
import { ANIME_CHARACTERS } from "@/lib/characters/data/anime";
import { CARTOONS_CHARACTERS } from "@/lib/characters/data/cartoons";
import { DC_CHARACTERS } from "@/lib/characters/data/dc";
import { GAMES_CHARACTERS } from "@/lib/characters/data/games";
import { MARVEL_CHARACTERS } from "@/lib/characters/data/marvel";
import { MOVIES_CHARACTERS } from "@/lib/characters/data/movies";
import { createExpandedRoster } from "@/lib/characters/variants";
import type { UniverseId } from "@/lib/universes";

export * from "@/lib/characters/types";

const CANONICAL_CHARACTERS_BY_UNIVERSE: Record<
  Exclude<UniverseId, "multiverse">,
  Character[]
> = {
  marvel: MARVEL_CHARACTERS,
  dc: DC_CHARACTERS,
  anime: ANIME_CHARACTERS,
  cartoons: CARTOONS_CHARACTERS,
  movies: MOVIES_CHARACTERS,
  games: GAMES_CHARACTERS,
};

export const CHARACTERS_BY_UNIVERSE = Object.entries(
  CANONICAL_CHARACTERS_BY_UNIVERSE,
).reduce(
  (rosters, [universe, characters]) => {
    rosters[universe as Exclude<UniverseId, "multiverse">] =
      createExpandedRoster(characters);
    return rosters;
  },
  {} as Record<Exclude<UniverseId, "multiverse">, Character[]>,
);

export const ALL_CHARACTERS: Character[] = Object.values(
  CHARACTERS_BY_UNIVERSE,
).flat();

export const CHARACTER_MAP: Record<string, Character> = ALL_CHARACTERS.reduce(
  (acc, character) => {
    acc[character.id] = character;
    return acc;
  },
  {} as Record<string, Character>,
);

export function getCharacter(id: string | null | undefined): Character | null {
  if (!id) return null;
  return CHARACTER_MAP[id] ?? null;
}

export function charactersForUniverse(
  universe: UniverseId,
  category: CategoryFilter = "all",
): Character[] {
  const source =
    universe === "multiverse"
      ? ALL_CHARACTERS
      : CHARACTERS_BY_UNIVERSE[universe];

  if (category === "heroes") {
    return source.filter((character) => character.category === "hero");
  }

  if (category === "villains") {
    return source.filter((character) => character.category === "villain");
  }

  return [...source];
}

export function universeCharacterCount(universe: UniverseId): number {
  return charactersForUniverse(universe).length;
}
