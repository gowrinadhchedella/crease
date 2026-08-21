import { redirect } from "next/navigation";
import { getCurrentProfile, getCurrentUser } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { SubscriptionCard } from "@/components/pro/SubscriptionCard";
import { CheckoutButton } from "@/components/pro/CheckoutButton";
import { ProBadge } from "@/components/shared/ProBadge";

export const metadata = { title: "Crease Pro" };

export default async function ProPage() {
  const profile = await getCurrentProfile();
  const user = await getCurrentUser();
  if (!profile || !user) redirect("/login");

  const supabase = await createClient();
  const { data: activeSub } = await supabase
    .from("subscriptions")
    .select("current_period_end")
    .eq("user_id", profile.id)
    .eq("status", "active")
    .gt("current_period_end", new Date().toISOString())
    .order("current_period_end", { ascending: false })
    .maybeSingle();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-lime-dim">Crease Pro</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
          Get seen first. Get picked first.
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-muted">
          Priority placement in join requests, better search visibility, and a badge that stands out — for
          less than the price of a bat grip.
        </p>
      </div>

      {activeSub ? (
        <div className="mx-auto mt-10 max-w-sm rounded-2xl border border-lime/40 bg-lime/5 p-6 text-center">
          <ProBadge size="md" className="mx-auto" />
          <p className="mt-3 font-semibold">You&apos;re a Crease Pro member</p>
          <p className="mt-1 text-sm text-muted">
            Renews on {new Date(activeSub.current_period_end).toLocaleDateString(undefined, {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
      ) : (
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          <SubscriptionCard variant="free" action={<p className="text-center text-sm text-muted">Your current plan</p>} />
          <SubscriptionCard
            variant="pro"
            action={<CheckoutButton userName={profile.full_name} userEmail={user.email ?? ""} />}
          />
        </div>
      )}

      <p className="mx-auto mt-8 max-w-lg text-center text-xs text-muted">
        Payments are processed securely by Razorpay. Crease Pro auto-renews monthly and priority placement
        never overrides a match organizer&apos;s final decision.
      </p>
    </div>
  );
}
