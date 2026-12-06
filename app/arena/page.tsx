import type { Metadata } from "next";

import { ArenaShell } from "@/components/arena/arena-shell";
import { DraftArenaProvider } from "@/components/draft/draft-arena-context";
import { DraftSetupProvider } from "@/components/draft/draft-setup-context";

export const metadata: Metadata = {
  title: "Draft Arena — Ultimate Draft",
  description:
    "Draw fighters, place them in roles and fill both rosters in local or CPU drafts.",
};

export default function DraftArenaPage() {
  return (
    <DraftSetupProvider>
      <DraftArenaProvider>
        <ArenaShell />
      </DraftArenaProvider>
    </DraftSetupProvider>
  );
}
