import type { Metadata } from "next";

import { DraftSetupProvider } from "@/components/draft/draft-setup-context";
import { DraftSetupShell } from "@/components/draft/draft-setup-shell";
import { FRANCHISE_MAP } from "@/lib/catalog/franchises";
import type { FranchiseId } from "@/lib/catalog/types";
import { DRAFT_MODE_MAP, type DraftModeId } from "@/lib/draft-modes";
import type { UniverseId } from "@/lib/universes";
import { UNIVERSE_MAP } from "@/lib/universes";

export const metadata: Metadata = {
  title: "Draft Setup — Ultimate Draft",
  description:
    "Choose your universe, pick a draft mode and lock the rules before the first pick.",
};

export default async function DraftSetupPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const raw = params.universe;
  const candidate = Array.isArray(raw) ? raw[0] : raw;
  const initialUniverse =
    candidate && Object.prototype.hasOwnProperty.call(UNIVERSE_MAP, candidate)
      ? (candidate as UniverseId)
      : undefined;
  const rawMode = params.mode;
  const modeCandidate = Array.isArray(rawMode) ? rawMode[0] : rawMode;
  const initialMode =
    modeCandidate &&
    Object.prototype.hasOwnProperty.call(DRAFT_MODE_MAP, modeCandidate)
      ? (modeCandidate as DraftModeId)
      : undefined;
  const rawFranchise = params.franchise;
  const franchiseCandidate = Array.isArray(rawFranchise)
    ? rawFranchise[0]
    : rawFranchise;
  const initialFranchiseId =
    franchiseCandidate &&
    Object.prototype.hasOwnProperty.call(FRANCHISE_MAP, franchiseCandidate)
      ? (franchiseCandidate as FranchiseId)
      : undefined;

  return (
    <DraftSetupProvider
      initialUniverse={initialUniverse}
      initialMode={initialMode}
      initialFranchiseId={initialFranchiseId}
    >
      <DraftSetupShell />
    </DraftSetupProvider>
  );
}
