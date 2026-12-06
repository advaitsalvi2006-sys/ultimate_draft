import type { Character } from "@/lib/characters/types";

const VARIANT_LABELS = [
  "Prime",
  "Ascendant",
  "Unbound",
  "Overdrive",
  "Zenith",
  "Apex",
  "Eternal",
  "Renegade",
  "Paragon",
  "Limitless",
  "Supreme",
  "Final Form",
  "Darkest",
  "Infinite",
  "Rogue",
  "Resolute",
] as const;

const MIN_VARIANT_ROSTER = 20;

function clampStat(value: number): number {
  return Math.min(9999, Math.max(0, Math.round(value)));
}

function variantsForCharacter(
  character: Character,
  count: number,
  characterIndex: number,
): Character[] {
  return Array.from({ length: count }, (_, variantIndex) => {
    const label = VARIANT_LABELS[
      (characterIndex * 2 + variantIndex) % VARIANT_LABELS.length
    ];
    const modifier =
      ((variantIndex % 5) - 2) * 0.012 + (characterIndex % 3 - 1) * 0.006;

    return {
      ...character,
      id: `${character.id}-variant-${variantIndex + 1}`,
      name: `${character.name} · ${label}`,
      description: `A distinct ${label} interpretation of ${character.name}, with a recalibrated stat profile for competitive drafting.`,
      form: `${character.form ?? character.category} · ${label}`,
      stats: {
        power: clampStat(character.stats.power * (1 + modifier)),
        skill: clampStat(character.stats.skill * (1 + modifier)),
        speed: clampStat(character.stats.speed * (1 + modifier)),
        durability: clampStat(character.stats.durability * (1 + modifier)),
        hax: clampStat(character.stats.hax * (1 + modifier)),
        iq: clampStat(character.stats.iq * (1 + modifier)),
        willpower: clampStat(character.stats.willpower * (1 + modifier)),
        versatility: clampStat(character.stats.versatility * (1 + modifier)),
      },
    };
  });
}

export function createExpandedRoster(characters: Character[]): Character[] {
  const heroes = characters.filter((character) => character.category === "hero");
  const villains = characters.filter((character) => character.category === "villain");
  const variants: Character[] = [];

  for (const [categoryCharacters, category] of [
    [heroes, "hero"],
    [villains, "villain"],
  ] as const) {
    const missing = Math.max(0, MIN_VARIANT_ROSTER - categoryCharacters.length);
    if (categoryCharacters.length === 0) continue;
    const baseCount = Math.ceil(missing / categoryCharacters.length);
    const extraCount = missing % categoryCharacters.length;

    categoryCharacters.forEach((character, index) => {
      const count = baseCount + (index < extraCount ? 1 : 0);
      variants.push(
        ...variantsForCharacter(character, count, index + category.length),
      );
    });
  }

  return [...characters, ...variants];
}
