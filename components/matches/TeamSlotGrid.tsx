import { TeamSlot } from "@/components/matches/TeamSlot";
import { cn } from "@/lib/utils";

export type TeamParticipant = {
  participantId: string;
  userId: string;
  fullName: string;
  avatarUrl: string | null;
};

export function TeamSlotGrid({
  label,
  slotsTotal,
  slotsFilled,
  participants,
  action,
  onRemoveParticipant,
}: {
  label: string;
  slotsTotal: number;
  slotsFilled: number;
  participants: TeamParticipant[];
  action?: React.ReactNode;
  onRemoveParticipant?: (participantId: string, name: string) => void;
}) {
  const isFull = slotsFilled >= slotsTotal && slotsTotal > 0;
  const phantomCount = Math.max(slotsFilled - participants.length, 0);
  const emptyCount = Math.max(slotsTotal - slotsFilled, 0);

  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-center justify-between">
        <h3 className="font-bold uppercase tracking-wide">{label}</h3>
        <span className={cn("text-sm font-semibold", isFull ? "text-lime-dim" : "text-muted")}>
          {slotsFilled} / {slotsTotal}
        </span>
      </div>

      {isFull && (
        <div className="animate-fade-up mt-2 inline-flex items-center gap-1.5 rounded-full bg-lime/10 px-2.5 py-1 text-xs font-bold text-lime-dim">
          TEAM COMPLETE! 🏏
        </div>
      )}

      <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-5">
        {participants.map((p) => (
          <TeamSlot
            key={p.userId}
            variant="filled"
            name={p.fullName}
            avatarUrl={p.avatarUrl}
            userId={p.userId}
            onRemove={onRemoveParticipant ? () => onRemoveParticipant(p.participantId, p.fullName) : undefined}
          />
        ))}
        {Array.from({ length: phantomCount }).map((_, i) => (
          <TeamSlot key={`phantom-${i}`} variant="phantom" />
        ))}
        {Array.from({ length: emptyCount }).map((_, i) => (
          <TeamSlot key={`empty-${i}`} variant="empty" />
        ))}
      </div>

      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
