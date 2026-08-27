import { LandingNav } from "@/components/landing/LandingNav";
import { ScrollFrameHero } from "@/components/landing/ScrollFrameHero";
import { LandingShowcase } from "@/components/landing/LandingShowcase";
import { Footer } from "@/components/layout/Footer";
import { getFeaturedMatches } from "@/lib/data";

export default async function LandingPage() {
  const matches = await getFeaturedMatches(6);

  return (
    <div className="flex min-h-screen flex-col">
      <LandingNav />
      <ScrollFrameHero />
      <LandingShowcase matches={matches} />
      <Footer />
    </div>
  );
}
