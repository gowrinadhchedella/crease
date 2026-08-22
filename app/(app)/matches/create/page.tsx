import { CreateMatchForm } from "@/components/matches/CreateMatchForm";
import { getCurrentUser } from "@/lib/data";
import { getProUsage } from "@/lib/pro-limits";
import { SmoothLink } from "@/components/transitions/SmoothLink";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/Button";

export const metadata = { title: "Create a Match" };

export default async function CreateMatchPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const usage = await getProUsage(user.id);
  const atLimit = !usage.isPro && (usage.matchesRemaining ?? 0) <= 0;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold">Create a Match</h1>
      <p className="mt-1 text-sm text-muted">Fill your team by creating a match others can join.</p>

      <div className="mt-4 rounded-xl border border-border bg-surface px-4 py-3 text-sm">
        {usage.isPro ? (
          <p className="text-lime-dim">
            Crease Pro: unlimited match creation this month ({usage.matchesCreatedThisMonth} created so far).
          </p>
        ) : (
          <p className="text-muted">
            Free plan:{" "}
            <span className="text-foreground">
              {usage.matchesCreatedThisMonth}/{usage.matchCreateLimit} matches created this month
            </span>
            {" · "}
            <SmoothLink href="/pro" className="font-semibold text-lime-dim hover:underline">
              Upgrade for unlimited
            </SmoothLink>
          </p>
        )}
      </div>

      {atLimit ? (
        <div className="mt-8 rounded-2xl border border-border bg-surface p-8 text-center">
          <h2 className="text-lg font-bold">Monthly create limit reached</h2>
          <p className="mt-2 text-sm text-muted">
            Free users can create 2 matches per month. Upgrade to Crease Pro for unlimited hosting.
          </p>
          <Button href="/pro" className="mt-5">
            Upgrade to Crease Pro
          </Button>
        </div>
      ) : (
        <div className="mt-6">
          <CreateMatchForm />
        </div>
      )}
    </div>
  );
}
