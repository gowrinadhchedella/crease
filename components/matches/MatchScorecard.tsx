"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input, Label, Select } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { Avatar } from "@/components/ui/Avatar";
import {
  DISMISSALS,
  dismissalLabel,
  economy,
  strikeRate,
  type InningsData,
  type ScorePlayer,
  type BattingRow,
  type BowlingRow,
} from "@/lib/scorecard";
import { saveInningsScorecard, setMatchStatus } from "@/lib/actions/scorecard";
import { cn } from "@/lib/utils";

function playerName(players: ScorePlayer[], row: { userId: string | null; guestName?: string | null }) {
  if (!row.userId) return row.guestName ?? "Player";
  return players.find((p) => p.userId === row.userId)?.fullName ?? "Player";
}

function playerAvatar(players: ScorePlayer[], row: { userId: string | null; guestName?: string | null }) {
  if (!row.userId) return null;
  return players.find((p) => p.userId === row.userId)?.avatarUrl ?? null;
}

export function MatchScorecard({
  matchId,
  matchStatus,
  isOrganizer,
  players,
  initialInnings,
}: {
  matchId: string;
  matchStatus: string;
  isOrganizer: boolean;
  players: ScorePlayer[];
  initialInnings: InningsData[];
}) {
  const router = useRouter();
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const [tab, setTab] = useState<1 | 2>(1);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    const poll = async () => {
      const response = await fetch(`/api/matches/${matchId}/status`, { cache: "no-store" });
      if (!response.ok) return;
      const result = await response.json();
      if (result.status && result.status !== matchStatus) router.refresh();
    };
    const interval = window.setInterval(poll, 30000);
    return () => window.clearInterval(interval);
  }, [matchId, matchStatus, router]);

  const innings = initialInnings;
  const current = innings.find((i) => i.inningsNumber === tab) ?? innings[0];

  const teamAScore = useMemo(() => {
    const rows = innings.filter((i) => i.battingTeam === "team_a");
    if (!rows.length) return null;
    const last = rows[rows.length - 1];
    return `${last.runs}/${last.wickets}`;
  }, [innings]);

  const teamBScore = useMemo(() => {
    const rows = innings.filter((i) => i.battingTeam === "team_b");
    if (!rows.length) return null;
    const last = rows[rows.length - 1];
    return `${last.runs}/${last.wickets}`;
  }, [innings]);

  function changeStatus(status: "live" | "completed" | "upcoming") {
    startTransition(async () => {
      try {
        await setMatchStatus(matchId, status);
        toast.push(
          status === "live" ? "Match is live — scorecard unlocked" : status === "completed" ? "Match marked completed" : "Match set to upcoming",
          "success"
        );
        router.refresh();
      } catch (e) {
        toast.push(e instanceof Error ? e.message : "Could not update status", "error");
      }
    });
  }

  const showScoreboard = matchStatus === "live" || matchStatus === "completed" || innings.length > 0;

  return (
    <section className="mt-6 overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="border-b border-border bg-gradient-to-r from-[#121826] via-[#162033] to-[#121826] px-5 py-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-lime">Scorecard</p>
            <h2 className="mt-1 text-xl font-black tracking-tight">Live board</h2>
          </div>
          {isOrganizer && (
            <div className="flex flex-wrap gap-2">
              {matchStatus === "upcoming" && (
                <Button size="sm" disabled={pending} onClick={() => changeStatus("live")}>
                  Start match
                </Button>
              )}
              {matchStatus === "live" && (
                <>
                  <Button size="sm" variant="secondary" disabled={pending} onClick={() => setEditing((e) => !e)}>
                    {editing ? "Done viewing" : "Edit scorecard"}
                  </Button>
                  <Button size="sm" disabled={pending} onClick={() => changeStatus("completed")}>
                    End match
                  </Button>
                </>
              )}
            </div>
          )}
        </div>

        <div className="mt-5 grid grid-cols-3 items-center gap-2 text-center">
          <div>
            <p className="text-xs uppercase tracking-wider text-muted">Team A</p>
            <p className="mt-1 text-3xl font-black text-lime-dim">{teamAScore ?? "—"}</p>
          </div>
          <div className="text-sm font-bold text-muted">vs</div>
          <div>
            <p className="text-xs uppercase tracking-wider text-muted">Team B</p>
            <p className="mt-1 text-3xl font-black text-lime-dim">{teamBScore ?? "—"}</p>
          </div>
        </div>
      </div>

      {!showScoreboard && (
        <div className="px-5 py-10 text-center text-sm text-muted">
          {isOrganizer
            ? "When everyone has joined, tap Start match to open the scorecard."
            : "Scorecard will appear once the organizer starts the match."}
        </div>
      )}

      {showScoreboard && current && (
        <div className="px-4 py-4 sm:px-5">
          <div className="mb-4 flex gap-2">
            {[1, 2].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setTab(n as 1 | 2)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors",
                  tab === n ? "bg-lime text-lime-foreground" : "bg-surface-raised text-muted hover:text-foreground"
                )}
              >
                Innings {n}
              </button>
            ))}
          </div>

          {editing && isOrganizer && matchStatus === "live" ? (
            <ScorecardEditor
              matchId={matchId}
              innings={current}
              players={players}
              onSaved={() => {
                setEditing(false);
                router.refresh();
              }}
            />
          ) : (
            <ScorecardView innings={current} players={players} />
          )}
        </div>
      )}
    </section>
  );
}

function ScorecardView({ innings, players }: { innings: InningsData; players: ScorePlayer[] }) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2 rounded-xl border border-border bg-surface-raised px-4 py-3">
        <div>
          <p className="text-xs text-muted">
            Batting · {innings.battingTeam === "team_a" ? "Team A" : "Team B"}
          </p>
          <p className="text-2xl font-black">
            {innings.runs}/{innings.wickets}
            <span className="ml-2 text-base font-semibold text-muted">({innings.overs} ov)</span>
          </p>
        </div>
        <p className="text-sm text-muted">Extras {innings.extras}</p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead className="bg-surface-raised text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-3 py-2 font-semibold">Batter</th>
              <th className="px-2 py-2 text-right font-semibold">R</th>
              <th className="px-2 py-2 text-right font-semibold">B</th>
              <th className="px-2 py-2 text-right font-semibold">4s</th>
              <th className="px-2 py-2 text-right font-semibold">6s</th>
              <th className="px-2 py-2 text-right font-semibold">SR</th>
              <th className="px-3 py-2 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {innings.batting.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center text-muted">
                  No batting entries yet
                </td>
              </tr>
            ) : (
              innings.batting.map((row) => (
                <tr key={row.userId} className="border-t border-border/70">
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <Avatar src={playerAvatar(players, row)} name={playerName(players, row)} size="sm" />
                      <span className="font-medium">{playerName(players, row)}</span>
                    </div>
                  </td>
                  <td className="px-2 py-2.5 text-right font-bold">{row.runs}</td>
                  <td className="px-2 py-2.5 text-right text-muted">{row.balls}</td>
                  <td className="px-2 py-2.5 text-right">{row.fours}</td>
                  <td className="px-2 py-2.5 text-right">{row.sixes}</td>
                  <td className="px-2 py-2.5 text-right text-muted">{strikeRate(row.runs, row.balls)}</td>
                  <td className="px-3 py-2.5 text-xs text-muted">{dismissalLabel(row.dismissal)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[480px] text-left text-sm">
          <thead className="bg-surface-raised text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-3 py-2 font-semibold">Bowler</th>
              <th className="px-2 py-2 text-right font-semibold">O</th>
              <th className="px-2 py-2 text-right font-semibold">M</th>
              <th className="px-2 py-2 text-right font-semibold">R</th>
              <th className="px-2 py-2 text-right font-semibold">W</th>
              <th className="px-3 py-2 text-right font-semibold">Econ</th>
            </tr>
          </thead>
          <tbody>
            {innings.bowling.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-6 text-center text-muted">
                  No bowling entries yet
                </td>
              </tr>
            ) : (
              innings.bowling.map((row) => (
                <tr key={row.userId} className="border-t border-border/70">
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <Avatar src={playerAvatar(players, row)} name={playerName(players, row)} size="sm" />
                      <span className="font-medium">{playerName(players, row)}</span>
                    </div>
                  </td>
                  <td className="px-2 py-2.5 text-right">{row.overs}</td>
                  <td className="px-2 py-2.5 text-right text-muted">{row.maidens}</td>
                  <td className="px-2 py-2.5 text-right">{row.runs}</td>
                  <td className="px-2 py-2.5 text-right font-bold text-lime-dim">{row.wickets}</td>
                  <td className="px-3 py-2.5 text-right text-muted">{economy(row.runs, row.overs)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ScorecardEditor({
  matchId,
  innings,
  players,
  onSaved,
}: {
  matchId: string;
  innings: InningsData;
  players: ScorePlayer[];
  onSaved: () => void;
}) {
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const [battingTeam, setBattingTeam] = useState<"team_a" | "team_b">(innings.battingTeam);
  const [runs, setRuns] = useState(innings.runs);
  const [wickets, setWickets] = useState(innings.wickets);
  const [overs, setOvers] = useState(innings.overs);
  const [extras, setExtras] = useState(innings.extras);
  const [batting, setBatting] = useState<BattingRow[]>(
    innings.batting.length
      ? innings.batting
      : []
  );
  const [bowling, setBowling] = useState<BowlingRow[]>(innings.bowling.length ? innings.bowling : []);

  const battingSide = players.filter((p) => p.teamLabel === battingTeam);
  const bowlingSide = players.filter((p) => p.teamLabel !== battingTeam);

  function addBatter() {
    const available = battingSide.find((p) => !batting.some((b) => b.userId === p.userId));
    if (!available) {
      toast.push("All batting-side players are already listed", "info");
      return;
    }
    setBatting((rows) => [
      ...rows,
      {
        userId: available.userId,
        battingOrder: rows.length + 1,
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
        dismissal: "not_out",
      },
    ]);
  }

  function addBowler() {
    const available = bowlingSide.find((p) => !bowling.some((b) => b.userId === p.userId));
    if (!available) {
      toast.push("All bowling-side players are already listed", "info");
      return;
    }
    setBowling((rows) => [
      ...rows,
      { userId: available.userId, overs: 0, maidens: 0, runs: 0, wickets: 0 },
    ]);
  }

  function save() {
    startTransition(async () => {
      try {
        await saveInningsScorecard(matchId, innings.id, {
          battingTeam,
          runs,
          wickets,
          overs,
          extras,
          batting,
          bowling,
        });
        toast.push("Scorecard saved", "success");
        onSaved();
      } catch (e) {
        toast.push(e instanceof Error ? e.message : "Could not save scorecard", "error");
      }
    });
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="col-span-2 sm:col-span-1">
          <Label>Batting team</Label>
          <Select
            value={battingTeam}
            onChange={(e) => setBattingTeam(e.target.value as "team_a" | "team_b")}
          >
            <option value="team_a">Team A</option>
            <option value="team_b">Team B</option>
          </Select>
        </div>
        <div>
          <Label>Runs</Label>
          <Input type="number" min={0} value={runs} onChange={(e) => setRuns(Number(e.target.value) || 0)} />
        </div>
        <div>
          <Label>Wickets</Label>
          <Input type="number" min={0} max={15} value={wickets} onChange={(e) => setWickets(Number(e.target.value) || 0)} />
        </div>
        <div>
          <Label>Overs</Label>
          <Input type="number" min={0} step={0.1} value={overs} onChange={(e) => setOvers(Number(e.target.value) || 0)} />
        </div>
        <div>
          <Label>Extras</Label>
          <Input type="number" min={0} value={extras} onChange={(e) => setExtras(Number(e.target.value) || 0)} />
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-bold">Batting</h3>
          <Button type="button" size="sm" variant="secondary" onClick={addBatter}>
            Add batter
          </Button>
        </div>
        <div className="space-y-3">
          {batting.map((row, idx) => (
            <div key={row.id ?? row.userId ?? idx} className="grid grid-cols-2 gap-2 rounded-xl border border-border p-3 sm:grid-cols-7">
              <div className="col-span-2 sm:col-span-2">
                <Label>Player</Label>
                <Select
                  value={row.userId ?? ""}
                  onChange={(e) => {
                    const next = [...batting];
                    next[idx] = { ...row, userId: e.target.value };
                    setBatting(next);
                  }}
                >
                  {battingSide.map((p) => (
                    <option key={p.userId} value={p.userId}>
                      {p.fullName}
                    </option>
                  ))}
                </Select>
              </div>
              {(["runs", "balls", "fours", "sixes"] as const).map((key) => (
                <div key={key}>
                  <Label>{key}</Label>
                  <Input
                    type="number"
                    min={0}
                    value={row[key]}
                    onChange={(e) => {
                      const next = [...batting];
                      next[idx] = { ...row, [key]: Number(e.target.value) || 0 };
                      setBatting(next);
                    }}
                  />
                </div>
              ))}
              <div>
                <Label>Out</Label>
                <Select
                  value={row.dismissal}
                  onChange={(e) => {
                    const next = [...batting];
                    next[idx] = { ...row, dismissal: e.target.value as BattingRow["dismissal"] };
                    setBatting(next);
                  }}
                >
                  {DISMISSALS.map((d) => (
                    <option key={d.value} value={d.value}>
                      {d.label}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="col-span-2 flex items-end sm:col-span-7">
                <button
                  type="button"
                  className="text-xs text-red-400 hover:underline"
                  onClick={() => setBatting((rows) => rows.filter((_, i) => i !== idx))}
                >
                  Remove batter
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-bold">Bowling</h3>
          <Button type="button" size="sm" variant="secondary" onClick={addBowler}>
            Add bowler
          </Button>
        </div>
        <div className="space-y-3">
          {bowling.map((row, idx) => (
            <div key={row.id ?? row.userId ?? idx} className="grid grid-cols-2 gap-2 rounded-xl border border-border p-3 sm:grid-cols-5">
              <div className="col-span-2">
                <Label>Player</Label>
                <Select
                  value={row.userId ?? ""}
                  onChange={(e) => {
                    const next = [...bowling];
                    next[idx] = { ...row, userId: e.target.value };
                    setBowling(next);
                  }}
                >
                  {bowlingSide.map((p) => (
                    <option key={p.userId} value={p.userId}>
                      {p.fullName}
                    </option>
                  ))}
                </Select>
              </div>
              {(["overs", "maidens", "runs", "wickets"] as const).map((key) => (
                <div key={key}>
                  <Label>{key}</Label>
                  <Input
                    type="number"
                    min={0}
                    step={key === "overs" ? 0.1 : 1}
                    value={row[key]}
                    onChange={(e) => {
                      const next = [...bowling];
                      next[idx] = { ...row, [key]: Number(e.target.value) || 0 };
                      setBowling(next);
                    }}
                  />
                </div>
              ))}
              <div className="col-span-2 flex items-end sm:col-span-5">
                <button
                  type="button"
                  className="text-xs text-red-400 hover:underline"
                  onClick={() => setBowling((rows) => rows.filter((_, i) => i !== idx))}
                >
                  Remove bowler
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Button type="button" disabled={pending} onClick={save}>
        {pending ? "Saving…" : "Save innings"}
      </Button>
    </div>
  );
}
