import type { Metadata } from "next";

import { DraftSetupProvider } from "@/components/draft/draft-setup-context";
import { DraftSetupShell } from "@/components/draft/draft-setup-shell";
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
    candidate && candidate in UNIVERSE_MAP
      ? (candidate as UniverseId)
      : undefined;

  return (
    <DraftSetupProvider initialUniverse={initialUniverse}>
      <DraftSetupShell />
    </DraftSetupProvider>
  );
}
