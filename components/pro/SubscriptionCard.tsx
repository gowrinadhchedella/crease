import { cn } from "@/lib/utils";

const FREE_FEATURES = [
  "Create a cricket profile",
  "Find players",
  "Find matches",
  "Create matches",
  "Send standard join requests",
  "Connect with players",
];

const PRO_FEATURES = [
  "Priority placement in match join requests",
  "Priority visibility in player search",
  "Pro badge on your profile",
  "Unlimited join requests",
  "Advanced filters",
  "Early notifications for nearby matches",
  "Better match discovery visibility",
];

export function SubscriptionCard({
  variant,
  action,
}: {
  variant: "free" | "pro";
  action?: React.ReactNode;
}) {
  const isPro = variant === "pro";
  const features = isPro ? PRO_FEATURES : FREE_FEATURES;

  return (
    <div
      className={cn(
        "relative flex flex-col rounded-2xl border p-6",
        isPro ? "border-lime bg-lime/[0.04] shadow-[0_0_40px_rgba(139,30,30,0.10)]" : "border-border bg-surface"
      )}
    >
      {isPro && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-lime px-3 py-1 text-xs font-bold uppercase tracking-wide text-lime-foreground">
          Recommended
        </span>
      )}

      <h3 className="text-lg font-bold">{isPro ? "Crease Pro" : "Free"}</h3>
      <p className="mt-1 text-3xl font-black">
        {isPro ? "₹100" : "₹0"}
        <span className="text-sm font-medium text-muted">{isPro ? "/month" : ""}</span>
      </p>

      <ul className="mt-6 flex-1 space-y-2.5 text-sm">
        {features.map((f) => (
          <li key={f} className="flex items-start gap-2">
            <span className={isPro ? "text-lime-dim" : "text-muted"}>✓</span>
            <span className="text-foreground/85">{f}</span>
          </li>
        ))}
      </ul>

      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
