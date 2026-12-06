import type { Metadata } from "next";

import { BattleResultsShell } from "@/components/battle/battle-results-shell";

export const metadata: Metadata = {
  title: "Battle Results — Ultimate Draft",
  description:
    "Compare both completed rosters, review every character score and see who won the battle.",
};

export default function BattleResultsPage() {
  return <BattleResultsShell />;
}
