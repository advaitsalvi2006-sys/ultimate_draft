import type { CharacterCategory as CategoryFilter } from "@/lib/draft-config";
import type { Character } from "@/lib/characters/types";
import { resolveCharacterPool } from "@/lib/catalog/pool";
import { EXPANDED_CHARACTERS_BY_UNIVERSE } from "@/lib/catalog/roster";
import type {
  CatalogCategory,
  CatalogCharacter,
  CatalogUniverseId,
} from "@/lib/catalog/types";
import { CATALOG_UNIVERSE_MAP } from "@/lib/catalog/universes";
import type { UniverseId } from "@/lib/universes";

export * from "@/lib/characters/types";

export const CHARACTERS_BY_UNIVERSE = EXPANDED_CHARACTERS_BY_UNIVERSE;

export const ALL_CHARACTERS: Character[] = Object.values(
  CHARACTERS_BY_UNIVERSE,
).flat();

export const CHARACTER_MAP: Record<string, Character> = ALL_CHARACTERS.reduce(
  (acc, character) => {
    if (acc[character.id]) {
      throw new Error(`Duplicate character ID: ${character.id}`);
    }
    acc[character.id] = character;
    return acc;
  },
  {} as Record<string, Character>,
);

export function getCharacter(id: string | null | undefined): Character | null {
  if (!id) return null;
  return CHARACTER_MAP[id] ?? null;
}

function toLegacyCharacter(character: CatalogCharacter): Character {
  return {
    id: character.id,
    name: character.name,
    universe: character.universe,
    category: character.category,
    description: character.description,
    stats: character.stats,
    ...(character.form !== undefined ? { form: character.form } : {}),
  };
}

function legacyCatalogCategory(category: CategoryFilter): CatalogCategory {
  return category === "heroes" || category === "villains" ? category : "all";
}

export function charactersForUniverse(
  universe: UniverseId,
  category: CategoryFilter = "all",
): Character[] {
  const universeIds =
    universe === "multiverse"
      ? (Object.keys(CATALOG_UNIVERSE_MAP) as CatalogUniverseId[])
      : [universe];

  return universeIds.flatMap((universeId) =>
    resolveCharacterPool({
      scope: { universeId },
      category: legacyCatalogCategory(category),
      includeVariants: true,
    }).characters.map(toLegacyCharacter),
  );
}

export function universeCharacterCount(universe: UniverseId): number {
  return charactersForUniverse(universe).length;
}
