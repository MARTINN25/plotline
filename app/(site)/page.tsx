import { Hero } from "@/components/site/hero";
import { AskBlock, FinalCTA, PricingTeaser, WeekReport } from "@/components/site/sections";
import { HowItWorks } from "@/components/site/how";
import { FeatureShowcase } from "@/components/site/features";
import { Cards3D } from "@/components/site/cards3d";

export default function Home() {
  return (
    <>
      <Cards3D />
      <Hero />
      <HowItWorks />
      <FeatureShowcase />
      <AskBlock />
      <WeekReport />
      <PricingTeaser />
      <FinalCTA />
    </>
  );
}
