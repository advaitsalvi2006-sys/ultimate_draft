import { CtaBand } from "@/components/home/cta-band";
import { FeatureShowcase } from "@/components/home/feature-showcase";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { ModesGrid } from "@/components/home/modes-grid";
import { MultiverseSection } from "@/components/home/multiverse-section";
import { Roadmap } from "@/components/home/roadmap";
import { UniverseExplorer } from "@/components/home/universe-explorer";

export default function Home() {
  return (
    <>
      <Hero />
      <UniverseExplorer />
      <MultiverseSection />
      <HowItWorks />
      <ModesGrid />
      <FeatureShowcase />
      <Roadmap />
      <CtaBand />
    </>
  );
}
