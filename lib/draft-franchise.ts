import { FRANCHISES } from "@/lib/catalog/franchises";
import { getFranchiseReadiness } from "@/lib/catalog/roster";
import type {
  Franchise,
  FranchiseId,
  FranchiseKind,
  FranchiseReadiness,
  FranchiseReadinessStatus,
} from "@/lib/catalog/types";
import type { DraftSetup } from "@/lib/draft-config";
import {
  universeRequiresFranchise,
  type UniverseId,
} from "@/lib/universes";

export {
  FRANCHISE_SELECTION_UNIVERSES,
  universeRequiresFranchise,
  type FranchiseSelectionUniverseId,
} from "@/lib/universes";

export type FranchiseOption = {
  franchise: Franchise;
  readiness: FranchiseReadiness;
  selectable: boolean;
};

export function getFranchiseOptions(universe: UniverseId): FranchiseOption[] {
  if (!universeRequiresFranchise(universe)) return [];

  return FRANCHISES.filter(
    (franchise) => franchise.universeId === universe,
  ).map((franchise) => {
    const readiness = getFranchiseReadiness(franchise.id);

    return {
      franchise,
      readiness,
      selectable: readiness.status !== "unpopulated",
    };
  });
}

export function isFranchiseSelectable(
  universe: UniverseId,
  franchiseId: FranchiseId,
): boolean {
  return getFranchiseOptions(universe).some(
    (option) => option.franchise.id === franchiseId && option.selectable,
  );
}

export function isFranchiseSelectionComplete(
  setup: Pick<DraftSetup, "universe" | "franchiseId">,
): boolean {
  if (!universeRequiresFranchise(setup.universe)) return true;

  return (
    setup.franchiseId !== undefined &&
    isFranchiseSelectable(setup.universe, setup.franchiseId)
  );
}

export function getFranchiseStatusLabel(
  status: FranchiseReadinessStatus,
): string {
  if (status === "unpopulated") return "Not available yet";
  if (status === "ready") return "Draft ready";
  return "Populated";
}

export function getFranchiseKindLabel(kind: FranchiseKind): string {
  if (kind === "aggregate") return "Universe union";
  if (kind === "direct-universe") return "Direct universe";
  return "Franchise";
}
