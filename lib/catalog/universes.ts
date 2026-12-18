import type { CatalogUniverse, CatalogUniverseId } from "@/lib/catalog/types";

export const CATALOG_UNIVERSES: CatalogUniverse[] = [
  {
    id: "marvel",
    name: "Marvel",
    aggregateFranchiseId: null,
  },
  {
    id: "dc",
    name: "DC",
    aggregateFranchiseId: null,
  },
  {
    id: "anime",
    name: "Anime",
    aggregateFranchiseId: "anime-multiverse",
  },
  {
    id: "cartoons",
    name: "Cartoons",
    aggregateFranchiseId: "cartoon-multiverse",
  },
  {
    id: "movies",
    name: "Movies",
    aggregateFranchiseId: "movie-multiverse",
  },
  {
    id: "games",
    name: "Video Games",
    aggregateFranchiseId: "video-game-multiverse",
  },
];

export const CATALOG_UNIVERSE_MAP = CATALOG_UNIVERSES.reduce(
  (universes, universe) => {
    if (universes[universe.id]) {
      throw new Error(`Duplicate catalog universe ID: ${universe.id}`);
    }
    universes[universe.id] = universe;
    return universes;
  },
  Object.create(null) as Record<CatalogUniverseId, CatalogUniverse>,
);
