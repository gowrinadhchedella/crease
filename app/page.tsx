import { LandingNav } from "@/components/landing/LandingNav";
import { ScrollFrameHero } from "@/components/landing/ScrollFrameHero";
import { HowItWorks } from "@/components/landing/HowItWorks";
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
      <FeaturedMatches matches={matches} />
      <FinalCTA />
      <Footer />
    </div>
  );
}
