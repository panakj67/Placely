import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import liveArenaApi from "@/api/liveArenaApi";
import { requireAuthUser } from "@/lib/backendAuth";
import { Crown, Medal, Trophy, Sparkles, ChevronDown, ChevronUp } from "lucide-react";

export const Route = createFileRoute("/live-arena/result/$attemptId")({
  beforeLoad: async () => {
    const user = await requireAuthUser();
    if (!user) throw redirect({ to: "/auth" });
  },
  component: LiveArenaResultPage,
});

function badgeLabel(value) {
  if (value === "diamond") return "Diamond Crown";
  if (value === "gold") return "Gold Trophy";
  if (value === "bronze") return "Bronze Trophy";
  return "Participant";
}

function formatTimeHHMM(totalSeconds) {
  const sec = Math.max(0, Number(totalSeconds || 0));
  const hours = Math.floor(sec / 3600);
  const minutes = Math.floor((sec % 3600) / 60);
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

const badgeStyles = {
  diamond: "border-cyan-300/40 bg-cyan-400/10 text-cyan-200",
  gold: "border-warning/40 bg-warning/15 text-warning",
  bronze: "border-amber-700/40 bg-amber-700/10 text-amber-300",
  participant: "border-border bg-surface text-muted-foreground",
};

const leaderboardAccent = (rank) => {
  if (rank === 1) return { label: "#1", className: "border-warning/40 bg-warning/15 text-warning", icon: Crown };
  if (rank === 2) return { label: "#2", className: "border-slate-300/40 bg-slate-200/10 text-slate-300", icon: Medal };
  if (rank === 3) return { label: "#3", className: "border-amber-700/40 bg-amber-700/10 text-amber-300", icon: Trophy };
  return { label: `#${rank}`, className: "border-border bg-surface text-muted-foreground", icon: Trophy };
};

function LiveArenaResultPage() {
  const { attemptId } = Route.useParams();
  const [result, setResult] = useState(null);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);

  useEffect(() => {
    liveArenaApi.getResult(attemptId).then((res) => setResult(res.data)).catch(() => {});
  }, [attemptId]);

  const topicRows = useMemo(() => (result?.topicBreakdown || []).map((row) => `${row.topic}: ${row.correct}/${row.total} (${row.accuracy}%)`).join("\n"), [result]);
  const codingRows = useMemo(
    () =>
      (result?.codingBreakdown || [])
        .map((row) => `${row.problemTitle}: ${row.passedCount}/${row.totalCount} (${row.status || "submitted"})`)
        .join("\n"),
    [result]
  );

  const downloadReport = () => {
    const data = [
      `Placely LIVE Arena Result`,
      `Test: ${result?.testTitle}`,
      `Score: ${result?.score}`,
      `Rank: ${result?.rank ?? "-"}`,
      `Percentile: ${result?.percentile}%`,
      `Accuracy: ${result?.accuracy}%`,
      `Correct/Incorrect: ${result?.correctCount}/${result?.incorrectCount}`,
      `Coding Score: ${result?.codingScore || 0}`,
      `Coding Testcases: ${result?.codingPassedCount || 0}/${result?.codingTotalCount || 0}`,
      `Time: ${formatTimeHHMM(result?.timeTakenSeconds)} min`,
      "",
      "Topic Breakdown",
      topicRows,
      "",
      "Coding Breakdown",
      codingRows,
    ].join("\n");
    const blob = new Blob([data], { type: "application/pdf" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `placely-live-result-${attemptId}.pdf`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  if (!result) return <AppShell><div className="p-8">Loading result...</div></AppShell>;

  const leaderboardRows = (result?.leaderboard?.length ? result.leaderboard : (result?.topPerformer ? [result.topPerformer] : [])) as any[];
  const uniqueRows = leaderboardRows
    .filter(Boolean)
    .reduce((acc: any[], row: any) => {
      const key = `${row.userName}-${row.rank ?? ""}`;
      if (!acc.some((x: any) => `${x.userName}-${x.rank ?? ""}` === key)) acc.push(row);
      return acc;
    }, [])
    .slice(0, 10);

  const statCards = [
    {
      label: "Score",
      value: result.score,
      hint: "Total points earned",
      icon: Trophy,
      accent: "from-warning/20 to-warning/5",
      iconClass: "text-warning",
    },
    {
      label: "Percentile",
      value: `${result.percentile}%`,
      hint: "Relative to the test pool",
      icon: Sparkles,
      accent: "from-primary/20 to-primary-glow/5",
      iconClass: "text-primary",
    },
    {
      label: "Accuracy",
      value: `${result.accuracy}%`,
      hint: "Objective question precision",
      icon: Medal,
      accent: "from-emerald-500/20 to-emerald-500/5",
      iconClass: "text-emerald-400",
    },
    {
      label: "Time",
      value: `${formatTimeHHMM(result.timeTakenSeconds)} min`,
      hint: "Total time spent",
      icon: ChevronUp,
      accent: "from-sky-500/20 to-sky-500/5",
      iconClass: "text-sky-400",
    },
  ];

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-7xl px-6 py-8">
        <div className="relative overflow-hidden rounded-4xl border border-primary/30 bg-linear-to-br from-primary/20 via-primary-glow/10 to-transparent p-6 shadow-elevated sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-14 h-44 w-44 rounded-full bg-primary/20 blur-3xl" />
          <div className="pointer-events-none absolute -left-8 -bottom-16 h-44 w-44 rounded-full bg-primary-glow/15 blur-3xl" />
          <div className="relative grid gap-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-end">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-primary">
                <Sparkles className="h-3.5 w-3.5" /> Final Result
              </div>
              <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">{result.testTitle}</h1>
              <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
                Rank #{result.rank ?? "-"} · {badgeLabel(result.badge)} · {result.correctCount ?? 0} correct answers · {result.codingPassedCount ?? 0}/{result.codingTotalCount ?? 0} coding tests passed
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-[24px] border border-border/60 bg-background/70 p-4 shadow-card backdrop-blur">
              <div className="rounded-2xl border border-border/60 bg-surface/60 p-3">
                <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Rank</p>
                <p className="mt-2 text-2xl font-semibold text-foreground">#{result.rank ?? "-"}</p>
              </div>
              <div className={`rounded-2xl border px-3 py-3 ${badgeStyles[result.badge] || badgeStyles.participant}`}>
                <p className="text-[10px] uppercase tracking-[0.22em] opacity-80">Badge</p>
                <p className="mt-2 text-sm font-semibold">{badgeLabel(result.badge)}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className={`group relative overflow-hidden rounded-3xl border border-border/70 bg-card p-4 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-elevated`}>
                <div className={`absolute inset-0 bg-linear-to-br ${card.accent} opacity-60`} />
                <div className="relative flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">{card.label}</p>
                    <p className="mt-1 text-2xl font-semibold">{card.value}</p>
                    <p className="mt-2 text-[11px] text-muted-foreground">{card.hint}</p>
                  </div>
                  <div className={`flex h-10 w-10 items-center justify-center rounded-2xl border border-border/60 bg-background/70 ${card.iconClass}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-primary/20 bg-card p-4 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-elevated">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-muted-foreground">Coding Score</p>
                <p className="mt-1 text-2xl font-semibold">{result.codingScore || 0}</p>
              </div>
              <div className="rounded-2xl border border-border/60 bg-surface/70 p-3 text-primary">
                <ChevronDown className="h-4 w-4 -rotate-90" />
              </div>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">Points earned from the coding portion of this test.</p>
          </div>
          <div className="rounded-3xl border border-primary/20 bg-card p-4 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-elevated">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-muted-foreground">Coding Testcases Passed</p>
                <p className="mt-1 text-2xl font-semibold">{result.codingPassedCount || 0}/{result.codingTotalCount || 0}</p>
              </div>
              <div className="rounded-2xl border border-border/60 bg-surface/70 p-3 text-emerald-400">
                <Sparkles className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">Successful submissions that passed the evaluation suite.</p>
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-[28px] border border-primary/20 bg-card shadow-elevated transition-all hover:border-primary/40 hover:shadow-elevated">
          <div className="border-b border-border bg-surface/60 px-5 py-4">
            <p className="text-xs uppercase tracking-[0.2em] text-primary">Detailed Summary</p>
            <h2 className="mt-1 text-base font-semibold">Performance Summary</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-surface/70 text-xs uppercase tracking-[0.14em] text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">Objective Correct</th>
                  <th className="px-4 py-3 text-left font-medium">Objective Incorrect</th>
                  <th className="px-4 py-3 text-left font-medium">Objective Attempted</th>
                  <th className="px-4 py-3 text-left font-medium">DSA Passed</th>
                  <th className="px-4 py-3 text-left font-medium">DSA Total</th>
                  <th className="px-4 py-3 text-left font-medium">DSA Score</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-border/60">
                  <td className="px-4 py-3 font-medium">{result.correctCount ?? 0}</td>
                  <td className="px-4 py-3">{result.incorrectCount ?? 0}</td>
                  <td className="px-4 py-3">{result.attemptedCount ?? 0}</td>
                  <td className="px-4 py-3">{result.codingPassedCount ?? 0}</td>
                  <td className="px-4 py-3">{result.codingTotalCount ?? 0}</td>
                  <td className="px-4 py-3 font-medium text-primary">{result.codingScore ?? 0}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-3xl border border-primary/20 bg-card p-4 shadow-card transition-all hover:border-primary/40 hover:shadow-elevated">
            <p className="text-xs uppercase tracking-[0.2em] text-primary">Analytics</p>
            <h2 className="mt-1 text-sm font-semibold">Topic-wise Breakdown</h2>
            <div className="mt-3 space-y-2">
              {(result.topicBreakdown || []).map((row) => (
                <div key={row.topic} className="rounded-xl border border-border/60 bg-surface px-3 py-2 text-sm transition-all hover:border-primary/30 hover:shadow-glow">
                  <div className="flex items-center justify-between">
                    <span>{row.topic}</span>
                    <span>{row.accuracy}%</span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-muted">
                    <div className="h-2 rounded-full bg-primary" style={{ width: `${Math.min(100, row.accuracy)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-primary/20 bg-card p-4 shadow-card transition-all hover:border-primary/40 hover:shadow-elevated">
            <p className="text-xs uppercase tracking-[0.2em] text-primary">Benchmark</p>
            <h2 className="mt-1 text-sm font-semibold">Compare With Topper</h2>
            {result.topPerformer ? (
              <div className="mt-3 rounded-xl border border-border/60 bg-surface p-3 text-sm">
                <p className="font-medium text-foreground">{result.topPerformer.userName}</p>
                <div className="mt-2 grid grid-cols-3 gap-2 text-xs text-muted-foreground">
                  <div className="rounded-lg border border-border/50 bg-background/60 px-2 py-2">
                    <p>Score</p>
                    <p className="mt-1 text-sm font-semibold text-foreground">{result.topPerformer.score}</p>
                  </div>
                  <div className="rounded-lg border border-border/50 bg-background/60 px-2 py-2">
                    <p>Accuracy</p>
                    <p className="mt-1 text-sm font-semibold text-foreground">{result.topPerformer.accuracy}%</p>
                  </div>
                  <div className="rounded-lg border border-border/50 bg-background/60 px-2 py-2">
                    <p>Rank</p>
                    <p className="mt-1 text-sm font-semibold text-foreground">#{result.topPerformer.rank ?? 1}</p>
                  </div>
                </div>
              </div>
            ) : <p className="mt-3 text-sm text-muted-foreground">Topper data unavailable.</p>}
          </div>
        </div>

        <div className="mt-6 rounded-3xl border border-primary/20 bg-card p-4 shadow-card transition-all hover:border-primary/40 hover:shadow-elevated">
          <p className="text-xs uppercase tracking-[0.2em] text-primary">Coding</p>
          <h2 className="mt-1 text-sm font-semibold">Coding Section Breakdown</h2>
          <div className="mt-3 space-y-2">
            {(result.codingBreakdown || []).length === 0 && <p className="text-sm text-muted-foreground">No coding submissions recorded.</p>}
            {(result.codingBreakdown || []).map((row) => (
              <div key={row.problemId} className="rounded-xl border border-border/60 bg-surface px-3 py-2 text-sm transition-all hover:border-primary/30 hover:shadow-glow">
                <div className="flex items-center justify-between gap-2">
                  <span>{row.problemTitle}</span>
                  <span className="text-muted-foreground">{row.passedCount}/{row.totalCount}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <button onClick={downloadReport} className="rounded-lg bg-gradient-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-[1.02]">Download Result PDF</button>
          <button
            onClick={() => setLeaderboardOpen((v) => !v)}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold shadow-card"
          >
            <Trophy className="h-4 w-4" />
            {leaderboardOpen ? "Hide Leaderboard" : "Show Leaderboard"}
            {leaderboardOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          <a
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border border-border bg-card px-4 py-2 text-sm shadow-card"
          >
            Share Rank on LinkedIn
          </a>
          <Link to="/live-arena" className="rounded-lg border border-border bg-card px-4 py-2 text-sm shadow-card">Back to Arena</Link>
        </div>

        {leaderboardOpen && (
          <div className="mt-6 overflow-hidden rounded-4xl border border-primary/25 bg-linear-to-br from-primary/15 via-primary-glow/10 to-transparent shadow-elevated transition-all hover:border-primary/40 hover:shadow-elevated">
            <div className="flex items-center justify-between border-b border-primary/20 px-5 py-4">
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-primary">Final Standings</p>
                <h2 className="mt-1 flex items-center gap-2 text-lg font-semibold">
                  <Sparkles className="h-4 w-4 text-primary" /> Leaderboard
                </h2>
              </div>
              <div className="text-right text-xs text-muted-foreground">
                <p>Your rank</p>
                <p className="mt-1 text-base font-semibold text-foreground">#{result.rank ?? "-"}</p>
              </div>
            </div>

            <div className="p-4">
              {uniqueRows.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border/70 bg-background/60 px-4 py-8 text-center text-sm text-muted-foreground">
                  <Trophy className="mx-auto h-8 w-8 text-primary/70" />
                  <p className="mt-3 font-medium text-foreground">Leaderboard data unavailable.</p>
                  <p className="mt-1">No peer rankings were returned for this result yet.</p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-[24px] border border-border/70 bg-background/60 transition-all hover:border-primary/35 hover:shadow-glow">
                  <table className="min-w-full text-sm">
                    <thead className="bg-surface/70 text-xs uppercase tracking-[0.14em] text-muted-foreground">
                      <tr>
                        <th className="px-3 py-3 text-left font-medium">Rank</th>
                        <th className="px-3 py-3 text-left font-medium">User</th>
                        <th className="px-3 py-3 text-left font-medium">Score</th>
                        <th className="px-3 py-3 text-left font-medium">Accuracy</th>
                        <th className="px-3 py-3 text-left font-medium">Obj Correct</th>
                        <th className="px-3 py-3 text-left font-medium">Obj Incorrect</th>
                        <th className="px-3 py-3 text-left font-medium">DSA Passed</th>
                        <th className="px-3 py-3 text-left font-medium">DSA Total</th>
                        <th className="px-3 py-3 text-left font-medium">DSA Score</th>
                      </tr>
                    </thead>
                    <tbody>
                      {uniqueRows.map((row: any, idx: number) => {
                        const rank = Number(row.rank || idx + 1);
                        const isTop = rank <= 3;
                        const isMe = rank === result.rank;
                        const badge = leaderboardAccent(rank);
                        const Icon = badge.icon;
                        return (
                          <tr
                            key={`${row.userName}-${rank}-${idx}`}
                            className={`border-t border-border/60 ${isTop ? "bg-primary/5" : ""} ${isMe ? "bg-primary/10" : ""}`}
                          >
                            <td className="px-3 py-3 font-semibold">
                              <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${badge.className}`}>
                                <Icon className="h-3.5 w-3.5" />
                                {badge.label}
                              </span>
                            </td>
                            <td className="px-3 py-3">
                              <p className="font-medium text-foreground">{row.userName || "Participant"}</p>
                              <p className="text-[11px] text-muted-foreground">{isMe ? "You" : isTop ? "Top performer" : "Ranked participant"}</p>
                            </td>
                            <td className="px-3 py-3 font-semibold text-primary">{row.score ?? 0}</td>
                            <td className="px-3 py-3">{row.accuracy ?? 0}%</td>
                            <td className="px-3 py-3">{row.correctCount ?? 0}</td>
                            <td className="px-3 py-3">{row.incorrectCount ?? 0}</td>
                            <td className="px-3 py-3">{row.codingPassedCount ?? 0}</td>
                            <td className="px-3 py-3">{row.codingTotalCount ?? 0}</td>
                            <td className="px-3 py-3 font-medium">{row.codingScore ?? 0}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
