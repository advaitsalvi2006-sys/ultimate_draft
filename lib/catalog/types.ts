import type { Character } from "@/lib/characters/types";

export type CatalogUniverseId =
  | "marvel"
  | "dc"
  | "anime"
  | "cartoons"
  | "movies"
  | "games";

export type FranchiseId = string;

export type CatalogCategory = "heroes" | "villains" | "all";

export type FranchiseKind = "franchise" | "aggregate" | "direct-universe";

export type FranchiseReadinessStatus =
  | "ready"
  | "populated"
  | "unpopulated";

export type FranchiseReadiness = {
  status: FranchiseReadinessStatus;
  canonicalCharacterCount: number;
  runtimeCharacterCount: number;
  canonicalHeroCount: number;
  canonicalVillainCount: number;
};

export type CatalogUniverse = {
  id: CatalogUniverseId;
  name: string;
  aggregateFranchiseId: FranchiseId | null;
};

export type Franchise = {
  id: FranchiseId;
  universeId: CatalogUniverseId;
  name: string;
  kind: FranchiseKind;
};

export type CatalogScope = {
  universeId: CatalogUniverseId;
  franchiseId?: FranchiseId;
};

type CatalogCharacterMetadata = {
  primaryFranchiseId: FranchiseId;
  franchiseIds: FranchiseId[];
};

export type CanonicalCatalogCharacter = Character &
  CatalogCharacterMetadata & {
    origin: "canonical";
    baseCharacterId: null;
  };

export type SyntheticCatalogVariant = Character &
  CatalogCharacterMetadata & {
    origin: "synthetic-variant";
    baseCharacterId: string;
  };

export type CatalogCharacter = CanonicalCatalogCharacter | SyntheticCatalogVariant;
