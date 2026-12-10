import { MARVEL_CHARACTERS } from "./lib/characters/data/marvel.ts";
import { ANIME_CHARACTERS } from "./lib/characters/data/anime.ts";
import { CARTOONS_CHARACTERS } from "./lib/characters/data/cartoons.ts";
import { DC_CHARACTERS } from "./lib/characters/data/dc.ts";
import { GAMES_CHARACTERS } from "./lib/characters/data/games.ts";
import { MOVIES_CHARACTERS } from "./lib/characters/data/movies.ts";
import { createExpandedRoster } from "./lib/characters/variants.ts";
import { UNIVERSES } from "./lib/universes.ts";
import { MULTIVERSE_DRAFT_ROLES } from "./lib/draft-roles.ts";

const byUniverse = {
  marvel: MARVEL_CHARACTERS,
  anime: ANIME_CHARACTERS,
  cartoons: CARTOONS_CHARACTERS,
  dc: DC_CHARACTERS,
  games: GAMES_CHARACTERS,
  movies: MOVIES_CHARACTERS,
};

for (const u of UNIVERSES) {
  const expanded = createExpandedRoster(byUniverse[u.id]);
  const heroes = expanded.filter((c) => c.category === "hero").length;
  const villains = expanded.filter((c) => c.category === "villain").length;
  console.log(`${u.id}: base=${byUniverse[u.id].length} expanded=${expanded.length} heroes=${heroes} villains=${villains} roles=${u.roles.length}`);
}
console.log("multiverse roles:", MULTIVERSE_DRAFT_ROLES.length, MULTIVERSE_DRAFT_ROLES.join("|"));
const all = Object.values(byUniverse).flatMap((c) => createExpandedRoster(c));
console.log("multiverse total:", all.length);
console.log("sample:", createExpandedRoster(byUniverse.marvel).slice(0, 3).map((c) => `${c.id}|${c.name}|${c.category}`).join("\n"));
