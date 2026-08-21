import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/data";
import { ProfileSetupWizard } from "@/components/profile/ProfileSetupWizard";

export const metadata = { title: "Set Up Your Profile" };

export default async function ProfileSetupPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.onboarding_completed) redirect("/dashboard");

  return <ProfileSetupWizard profile={profile} cricketDetails={profile.cricket_details} />;
}
