import { CtaBand } from "@/components/home/cta-band";
import { FeatureShowcase } from "@/components/home/feature-showcase";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { ModesGrid } from "@/components/home/modes-grid";
import { MultiverseSection } from "@/components/home/multiverse-section";
import { Roadmap } from "@/components/home/roadmap";
import { UniverseExplorer } from "@/components/home/universe-explorer";
import { getUniverseRosterSummary } from "@/lib/catalog/stats";
import {
  SELECTABLE_UNIVERSES,
  type UniverseId,
} from "@/lib/universes";

export default function Home() {
  const universeRosters = Object.fromEntries(
    SELECTABLE_UNIVERSES.map((universe) => [
      universe.id,
      getUniverseRosterSummary(universe.id),
    ]),
  ) as Record<UniverseId, string>;

  return (
    <>
      <Hero />
      <UniverseExplorer universeRosters={universeRosters} />
      <MultiverseSection />
      <HowItWorks />
      <ModesGrid />
      <FeatureShowcase />
      <Roadmap />
      <CtaBand />
    </>
  );
}
