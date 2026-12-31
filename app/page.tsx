import { Reveal } from "@/components/reveal";
import { HeroSection } from "@/components/home/hero-section";
import { FeaturesSection } from "@/components/home/features-section";
import { GamesSection } from "@/components/home/games-section";
import { StatsSection } from "@/components/home/stats-section";
import { ActivitySection } from "@/components/home/activity-section";
import { PricingSection } from "@/components/home/pricing-section";
import { FinalCtaSection } from "@/components/home/final-cta-section";

export default function Home() {
  return (
    <div className="home fade-in">
      <HeroSection />

      <Reveal className="home-section">
        <FeaturesSection />
      </Reveal>

      <Reveal className="home-section">
        <GamesSection />
      </Reveal>

      <Reveal className="home-stats">
        <StatsSection />
      </Reveal>

      <Reveal className="home-section">
        <ActivitySection />
      </Reveal>

      <Reveal className="home-section">
        <PricingSection />
      </Reveal>

      <Reveal className="home-final">
        <FinalCtaSection />
      </Reveal>
    </div>
  );
}
