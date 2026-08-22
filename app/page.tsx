import { LandingNav } from "@/components/landing/LandingNav";
import { ScrollFrameHero } from "@/components/landing/ScrollFrameHero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { WhyCrease } from "@/components/landing/WhyCrease";
import { LandingStats } from "@/components/landing/LandingStats";
import { LandingAudiences } from "@/components/landing/LandingAudiences";
import { FeaturedMatches } from "@/components/landing/FeaturedMatches";
import { FinalCTA } from "@/components/landing/FinalCTA";
import { Footer } from "@/components/layout/Footer";
import { getFeaturedMatches } from "@/lib/data";

export default async function LandingPage() {
  const matches = await getFeaturedMatches(6);

  return (
    <div className="flex min-h-screen flex-col">
      <LandingNav />
      <ScrollFrameHero />
      <HowItWorks />
      <WhyCrease />
      <LandingStats />
      <FeaturedMatches matches={matches} />
      <LandingAudiences />
      <FinalCTA />
      <Footer />
    </div>
  );
}
