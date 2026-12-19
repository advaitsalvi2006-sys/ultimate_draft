import type { DraftConfig } from "@/lib/draft-config";
import { CatalogPoolError, resolveCharacterPool } from "@/lib/catalog/pool";
import type {
  CatalogCategory,
  CatalogCharacter,
  CatalogScope,
  CatalogUniverseId,
} from "@/lib/catalog/types";
import { CATALOG_UNIVERSE_MAP } from "@/lib/catalog/universes";

export type DraftScope = Pick<DraftConfig, "universe" | "franchiseId">;

export function resolveDraftScopes(scope: DraftScope): CatalogScope[] {
  if (scope.universe === "multiverse") {
    if (scope.franchiseId !== undefined) {
      throw new CatalogPoolError(
        "INVALID_UNIVERSE_FRANCHISE",
        `Franchise "${scope.franchiseId}" cannot be applied to the multiverse.`,
      );
    }

    return (Object.keys(CATALOG_UNIVERSE_MAP) as CatalogUniverseId[]).map(
      (universeId) => ({ universeId }),
    );
  }

  return [
    {
      universeId: scope.universe,
      ...(scope.franchiseId !== undefined
        ? { franchiseId: scope.franchiseId }
        : {}),
    },
  ];
}

export function resolveDraftCharacterPool(
  scope: DraftScope,
  category: CatalogCategory = "all",
): CatalogCharacter[] {
  return resolveDraftScopes(scope).flatMap((catalogScope) =>
    resolveCharacterPool({
      scope: catalogScope,
      category,
      includeVariants: true,
    }).characters,
  );
}
