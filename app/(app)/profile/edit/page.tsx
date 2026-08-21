import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/data";
import { ProfileEditForm } from "@/components/profile/ProfileEditForm";

export const metadata = { title: "Edit Profile" };

export default async function ProfileEditPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  return <ProfileEditForm profile={profile} cricketDetails={profile.cricket_details} />;
}
