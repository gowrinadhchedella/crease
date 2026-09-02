import { LandingNav } from "@/components/landing/LandingNav";
import { ScrollFrameHero } from "@/components/landing/ScrollFrameHero";
import { LandingShowcase } from "@/components/landing/LandingShowcase";
import { Footer } from "@/components/layout/Footer";
import { getFeaturedMatches, getCurrentProfile } from "@/lib/data";

export default async function LandingPage() {
  const [matches, profile] = await Promise.all([getFeaturedMatches(6), getCurrentProfile()]);

  return (
    <div className="flex min-h-screen flex-col">
      <LandingNav profile={profile} />
      <ScrollFrameHero />
      <LandingShowcase matches={matches} />
      <Footer />
    </div>
  );
}
