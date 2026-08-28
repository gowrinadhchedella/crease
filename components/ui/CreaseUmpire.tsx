"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ScorerSamMascot } from "@/components/ui/ScorerSamMascot";
import { setMatchStatus as startMatchStatus } from "@/lib/actions/scorecard";

type ChatMessage = { role: "user" | "assistant"; text: string };
type RosterPlayer = { id: string; name: string; team: "team_a" | "team_b" };

function matchIdFromPath(pathname: string) {
  const match = pathname.match(/^\/matches\/([^/]+)$/);
  return match?.[1] ?? null;
}

function pageGreeting(pathname: string) {
  if (pathname === "/") return "Hey! I'm Scorer Sam 🏏 Your AI cricket scorekeeper. Open a live match and I'll score it ball by ball.";
  if (pathname.startsWith("/matches/") && pathname !== "/matches/create") return "This is a match centre. I can score ball by ball once the match is live.";
  if (pathname === "/matches" || pathname === "/my-matches") return "I can help you find an upcoming game or review your match history.";
  if (pathname.startsWith("/players")) return "Browse player roles, skill levels, and nearby availability here.";
  if (pathname.startsWith("/stats")) return "This is the stats desk. Compare runs, wickets, and recent performances.";
  if (pathname.startsWith("/pro")) return "Crease Pro gives you priority placement and unlimited match activity.";
  return "I can help you navigate Crease and understand what is on this page.";
}

export function CreaseUmpire() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [homeOpen, setHomeOpen] = useState(true);
  const [command, setCommand] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [matchStatus, setMatchStatus] = useState<string | null>(null);
  const [roster, setRoster] = useState<RosterPlayer[]>([]);
  const [battingTeam, setBattingTeam] = useState("team_a");
  const [score, setScore] = useState<{ runs: number; wickets: number; overs: number } | null>(null);
  const [strikerId, setStrikerId] = useState("");
  const [nonStrikerId, setNonStrikerId] = useState("");
  const [bowlerId, setBowlerId] = useState("");
  // Guest players (no Crease account) — mutually exclusive with the matching *Id above.
  const [strikerName, setStrikerName] = useState("");
  const [nonStrikerName, setNonStrikerName] = useState("");
  const [bowlerName, setBowlerName] = useState("");
  const [pending, setPending] = useState(false);
  const greetedRef = useRef<string | null>(null);
  const matchId = matchIdFromPath(pathname);
  const isMatchPage = Boolean(matchId);
  const isOpen = pathname === "/" ? homeOpen : open;

  useEffect(() => {
    if (greetedRef.current !== pathname) {
      setMessages([{ role: "assistant", text: pageGreeting(pathname) }]);
      greetedRef.current = pathname;
    }
  }, [pathname]);

  useEffect(() => {
    if (!matchId) return;
    let cancelled = false;
    const refreshContext = async () => {
      const response = await fetch(`/api/umpire/context?matchId=${matchId}`, { cache: "no-store" });
      if (!response.ok || cancelled) return;
      const result = await response.json();
      if (cancelled) return;
      setMatchStatus(result.status ?? null);
      setRoster(result.roster ?? []);
      setBattingTeam(result.battingTeam ?? "team_a");
      setScore(result.score != null ? { runs: result.score, wickets: result.wickets ?? 0, overs: result.overs ?? 0 } : null);
    };
    refreshContext();
    const interval = window.setInterval(refreshContext, 8000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [matchId]);

  async function startScoring() {
    if (!matchId || matchStatus !== "upcoming") return;
    setPending(true);
    try {
      await startMatchStatus(matchId, "live");
      setMessages((prev) => [...prev, { role: "assistant", text: "Match is LIVE. Scorer Sam is ready for the first ball." }]);
      setMatchStatus("live");
      router.refresh();
    } catch (error) {
      setMessages((prev) => [...prev, { role: "assistant", text: error instanceof Error ? error.message : "I could not start scoring." }]);
    } finally {
      setPending(false);
    }
  }

  async function submitCommand(value: string) {
    const trimmed = value.trim();
    if (!trimmed || pending) return;
    setCommand("");
    const nextMessages: ChatMessage[] = [...messages, { role: "user", text: trimmed }];
    setMessages(nextMessages);
    setPending(true);
    try {
      const response = await fetch("/api/umpire/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          matchId,
          pathname,
          message: trimmed,
          history: nextMessages.slice(-8),
          strikerId: strikerId || null,
          nonStrikerId: nonStrikerId || null,
          bowlerId: bowlerId || null,
          strikerName: strikerId ? null : strikerName || null,
          nonStrikerName: nonStrikerId ? null : nonStrikerName || null,
          bowlerName: bowlerId ? null : bowlerName || null,
        }),
      });
      const result = await response.json();
      setMessages((prev) => [...prev, { role: "assistant", text: result.reply ?? result.error ?? "I could not process that." }]);
      if (result.playerUpdates?.strikerId) { setStrikerId(result.playerUpdates.strikerId); setStrikerName(""); }
      else if (result.playerUpdates?.strikerName) { setStrikerName(result.playerUpdates.strikerName); setStrikerId(""); }
      if (result.playerUpdates?.nonStrikerId) { setNonStrikerId(result.playerUpdates.nonStrikerId); setNonStrikerName(""); }
      else if (result.playerUpdates?.nonStrikerName) { setNonStrikerName(result.playerUpdates.nonStrikerName); setNonStrikerId(""); }
      if (result.playerUpdates?.bowlerId) { setBowlerId(result.playerUpdates.bowlerId); setBowlerName(""); }
      else if (result.playerUpdates?.bowlerName) { setBowlerName(result.playerUpdates.bowlerName); setBowlerId(""); }
      if (result.refresh) {
        router.refresh();
        if (matchId) {
          const contextResponse = await fetch(`/api/umpire/context?matchId=${matchId}`, { cache: "no-store" });
          if (contextResponse.ok) {
            const contextResult = await contextResponse.json();
            setMatchStatus(contextResult.status ?? null);
            setScore(contextResult.score != null ? { runs: contextResult.score, wickets: contextResult.wickets ?? 0, overs: contextResult.overs ?? 0 } : null);
          }
        }
      }
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", text: "I could not reach the scoring service. Please try again." }]);
    } finally {
      setPending(false);
    }
  }

  function sendCommand(event: FormEvent) {
    event.preventDefault();
    submitCommand(command);
  }

  return (
    <div className="umpire-agent">
      {isOpen && (
        <section className="umpire-panel" aria-label="Scorer Sam assistant">
          <div className="umpire-panel-header">
            <div className="umpire-identity">
              <ScorerSamMascot size={44} />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-lime">Scorer Sam</p>
                <p className="mt-1 text-xs text-muted">Your live cricket scorekeeper</p>
              </div>
            </div>
            <span className="umpire-live-dot" aria-label="Umpire online" />
          </div>

          {isMatchPage && score && (
            <div className="umpire-score-strip">
              {score.runs}/{score.wickets} <span>({score.overs.toFixed(1)} ov)</span>
            </div>
          )}

          <div className="umpire-messages">
            {messages.map((msg, index) => (
              <p key={index} className={msg.role === "assistant" ? "umpire-message umpire-message-bot" : "umpire-message umpire-message-user"}>
                {msg.text}
              </p>
            ))}
            {pending && <p className="umpire-message umpire-message-bot umpire-message-pending">…</p>}
          </div>

          {isMatchPage && matchStatus === "upcoming" && (
            <button type="button" className="umpire-start" disabled={pending} onClick={startScoring}>
              {pending ? "Starting..." : "Start scoring"}
            </button>
          )}

          {isMatchPage && matchStatus === "live" && (
            <>
              <div className="umpire-player-picks">
                <label>
                  On strike
                  <select value={strikerId} onChange={(event) => { setStrikerId(event.target.value); if (event.target.value) setStrikerName(""); }}>
                    <option value="">Select batter</option>
                    {roster.filter((p) => p.team === battingTeam).map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                  <input
                    className="umpire-guest-input"
                    placeholder="or type a name"
                    value={strikerName}
                    onChange={(event) => { setStrikerName(event.target.value); if (event.target.value) setStrikerId(""); }}
                  />
                </label>
                <label>
                  Non-striker
                  <select value={nonStrikerId} onChange={(event) => { setNonStrikerId(event.target.value); if (event.target.value) setNonStrikerName(""); }}>
                    <option value="">Select batter</option>
                    {roster.filter((p) => p.team === battingTeam).map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                  <input
                    className="umpire-guest-input"
                    placeholder="or type a name"
                    value={nonStrikerName}
                    onChange={(event) => { setNonStrikerName(event.target.value); if (event.target.value) setNonStrikerId(""); }}
                  />
                </label>
                <label>
                  Bowler
                  <select value={bowlerId} onChange={(event) => { setBowlerId(event.target.value); if (event.target.value) setBowlerName(""); }}>
                    <option value="">Select bowler</option>
                    {roster.filter((p) => p.team !== battingTeam).map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                  <input
                    className="umpire-guest-input"
                    placeholder="or type a name"
                    value={bowlerName}
                    onChange={(event) => { setBowlerName(event.target.value); if (event.target.value) setBowlerId(""); }}
                  />
                </label>
              </div>
              {!((strikerId || strikerName) && (nonStrikerId || nonStrikerName) && (bowlerId || bowlerName)) && (
                <p className="umpire-hint">Pick or type the striker, non-striker, and bowler above before scoring a ball.</p>
              )}
              <div className="umpire-quick-actions">
                {["Dot ball", "1 run", "2 runs", "Four", "Six", "Wide", "No ball", "Wicket"].map((action) => (
                  <button key={action} type="button" disabled={pending || !((strikerId || strikerName) && (nonStrikerId || nonStrikerName) && (bowlerId || bowlerName))} onClick={() => submitCommand(action)}>{action}</button>
                ))}
                <button type="button" disabled={pending} onClick={() => submitCommand("Undo")}>Undo</button>
              </div>
            </>
          )}

          <form className="umpire-form" onSubmit={sendCommand}>
            <input
              value={command}
              onChange={(event) => setCommand(event.target.value)}
              placeholder={isMatchPage && matchStatus === "live" ? "Say a scoring action..." : "Ask Scorer Sam..."}
              aria-label="Ask Scorer Sam"
            />
            <button type="submit" disabled={pending || !command.trim()} aria-label="Send command">{pending ? "..." : "↗"}</button>
          </form>
        </section>
      )}
      <button
        type="button"
        className="umpire-orb"
        onClick={() => (pathname === "/" ? setHomeOpen((current) => !current) : setOpen((current) => !current))}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close Scorer Sam" : "Open Scorer Sam"}
        title="Open Scorer Sam"
      >
        <ScorerSamMascot size={40} waving={!isOpen} />
        <span className="umpire-orb-label">SAM</span>
      </button>
    </div>
  );
}
