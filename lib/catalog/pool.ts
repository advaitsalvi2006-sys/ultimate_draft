import { FRANCHISE_MAP } from "@/lib/catalog/franchises";
import {
  ALL_CATALOG_CHARACTERS,
  CURRENT_ROSTER_VERSION,
} from "@/lib/catalog/roster";
import type {
  CatalogCategory,
  CatalogCharacter,
  CatalogScope,
  CatalogUniverseId,
} from "@/lib/catalog/types";
import { CATALOG_UNIVERSE_MAP } from "@/lib/catalog/universes";
import { UNIVERSE_MAP } from "@/lib/universes";

export type RoleConstraints = {
  roles?: readonly string[];
  category?: CatalogCategory;
};

export type ModeRequirements = {
  allowedCharacterIds?: readonly string[];
  excludedCharacterIds?: readonly string[];
  allowedCategories?: readonly CatalogCategory[];
  minimumCharacters?: number;
};

export type ResolveCharacterPoolOptions = {
  scope: CatalogScope;
  category?: CatalogCategory;
  roleConstraints?: RoleConstraints;
  modeRequirements?: ModeRequirements;
  rosterVersion?: string;
  includeVariants?: boolean;
};

export type ResolvedCharacterPool = {
  rosterVersion: string;
  scope: CatalogScope;
  category: CatalogCategory;
  roleConstraints: RoleConstraints;
  modeRequirements: ModeRequirements;
  characters: CatalogCharacter[];
  canonicalCharacterCount: number;
  syntheticVariantCount: number;
};

export type CatalogPoolErrorCode =
  | "INVALID_UNIVERSE"
  | "INVALID_FRANCHISE"
  | "INVALID_UNIVERSE_FRANCHISE"
  | "INVALID_ROLE"
  | "INVALID_CATEGORY"
  | "UNSUPPORTED_ROSTER_VERSION"
  | "POOL_TOO_SMALL";

export class CatalogPoolError extends Error {
  readonly code: CatalogPoolErrorCode;

  constructor(code: CatalogPoolErrorCode, message: string) {
    super(message);
    this.name = "CatalogPoolError";
    this.code = code;
  }
}

function isCatalogCategory(value: unknown): value is CatalogCategory {
  return value === "heroes" || value === "villains" || value === "all";
}

function matchesCategory(
  character: CatalogCharacter,
  category: CatalogCategory,
): boolean {
  if (category === "all") return true;
  if (category === "heroes") return character.category === "hero";
  return character.category === "villain";
}

function matchesAllowedCategories(
  character: CatalogCharacter,
  allowedCategories: readonly CatalogCategory[] | undefined,
): boolean {
  if (!allowedCategories || allowedCategories.length === 0) return true;
  return allowedCategories.some(
    (category) =>
      category === "all" || matchesCategory(character, category),
  );
}

function validateRoleConstraints(
  universeId: CatalogUniverseId,
  roleConstraints: RoleConstraints,
): void {
  const availableRoles = UNIVERSE_MAP[universeId].roles;

  for (const role of roleConstraints.roles ?? []) {
    if (!availableRoles.includes(role)) {
      throw new CatalogPoolError(
        "INVALID_ROLE",
        `Role "${role}" does not exist in the ${universeId} universe.`,
      );
    }
  }
}

export function resolveCharacterPool(
  options: ResolveCharacterPoolOptions,
): ResolvedCharacterPool {
  const {
    scope,
    category = "all",
    roleConstraints = {},
    modeRequirements = {},
    rosterVersion = CURRENT_ROSTER_VERSION,
    includeVariants = true,
  } = options;

  if (!CATALOG_UNIVERSE_MAP[scope.universeId]) {
    throw new CatalogPoolError(
      "INVALID_UNIVERSE",
      `Unknown catalog universe: ${scope.universeId}`,
    );
  }

  if (!isCatalogCategory(category)) {
    throw new CatalogPoolError(
      "INVALID_CATEGORY",
      `Unknown character category: ${category}`,
    );
  }

  if (
    roleConstraints.category !== undefined &&
    !isCatalogCategory(roleConstraints.category)
  ) {
    throw new CatalogPoolError(
      "INVALID_CATEGORY",
      `Unknown role category: ${roleConstraints.category}`,
    );
  }

  for (const allowedCategory of modeRequirements.allowedCategories ?? []) {
    if (!isCatalogCategory(allowedCategory)) {
      throw new CatalogPoolError(
        "INVALID_CATEGORY",
        `Unknown allowed category: ${allowedCategory}`,
      );
    }
  }

  if (rosterVersion !== CURRENT_ROSTER_VERSION) {
    throw new CatalogPoolError(
      "UNSUPPORTED_ROSTER_VERSION",
      `Unsupported roster version: ${rosterVersion}`,
    );
  }

  let franchiseId: string | undefined;

  if (scope.franchiseId !== undefined) {
    const franchise = FRANCHISE_MAP[scope.franchiseId];
    if (!franchise) {
      throw new CatalogPoolError(
        "INVALID_FRANCHISE",
        `Unknown catalog franchise: ${scope.franchiseId}`,
      );
    }

    if (franchise.universeId !== scope.universeId) {
      throw new CatalogPoolError(
        "INVALID_UNIVERSE_FRANCHISE",
        `Franchise "${franchise.id}" does not belong to the ${scope.universeId} universe.`,
      );
    }

    franchiseId = franchise.id;
  }

  validateRoleConstraints(scope.universeId, roleConstraints);

  const allowedCharacterIds = modeRequirements.allowedCharacterIds;
  const excludedCharacterIds = new Set(
    modeRequirements.excludedCharacterIds ?? [],
  );

  const characters = ALL_CATALOG_CHARACTERS.filter((character) => {
    if (character.universe !== scope.universeId) return false;
    if (franchiseId && !character.franchiseIds.includes(franchiseId)) {
      return false;
    }
    if (!includeVariants && character.origin !== "canonical") return false;
    if (!matchesCategory(character, category)) return false;
    if (
      roleConstraints.category !== undefined &&
      !matchesCategory(character, roleConstraints.category)
    ) {
      return false;
    }
    if (
      !matchesAllowedCategories(
        character,
        modeRequirements.allowedCategories,
      )
    ) {
      return false;
    }
    if (excludedCharacterIds.has(character.id)) return false;
    if (
      allowedCharacterIds &&
      !allowedCharacterIds.includes(character.id)
    ) {
      return false;
    }
    return true;
  });

  const minimumCharacters = modeRequirements.minimumCharacters ?? 0;
  if (characters.length < minimumCharacters) {
    throw new CatalogPoolError(
      "POOL_TOO_SMALL",
      `The selected scope only provides ${characters.length} characters; ${minimumCharacters} are required.`,
    );
  }

  return {
    rosterVersion,
    scope,
    category,
    roleConstraints,
    modeRequirements,
    characters,
    canonicalCharacterCount: characters.filter(
      (character) => character.origin === "canonical",
    ).length,
    syntheticVariantCount: characters.filter(
      (character) => character.origin === "synthetic-variant",
    ).length,
  };
}
