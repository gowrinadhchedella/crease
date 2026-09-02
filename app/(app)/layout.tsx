import { redirect } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { MobileNav } from "@/components/layout/MobileNav";
import { getCurrentProfile } from "@/lib/data";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar profile={profile} />
      <main className="mx-auto w-full max-w-7xl flex-1 pb-28 md:pb-8">{children}</main>
      <MobileNav />
    </div>
  );
}
