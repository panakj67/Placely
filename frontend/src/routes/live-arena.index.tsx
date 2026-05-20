import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import liveArenaApi from "@/api/liveArenaApi";
import { requireAuthUser } from "@/lib/backendAuth";
import { Radio, Timer, Users, Sparkles, Trophy, Crown, Medal } from "lucide-react";

export const Route = createFileRoute("/live-arena/")({
  beforeLoad: async () => {
    const user = await requireAuthUser();
    if (!user) throw redirect({ to: "/auth", search: { redirect: "/live-arena" } });
  },
  component: LiveArenaIndex,
});

function countdownLabel(value) {
  const now = Date.now();
  const target = new Date(value).getTime();
  const diff = Math.max(0, target - now);
  const totalMinutes = Math.floor(diff / 60000);
  const days = Math.floor(totalMinutes / (24 * 60));
  const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
  const minutes = totalMinutes % 60;
  if (days === 0 && hours === 0) return `${minutes}m`;
  if (days === 0) return `${hours}hr ${minutes}m`;
  if (hours === 0 && minutes === 0) return `${days}day`;
  if (hours === 0) return `${days}day ${minutes}m`;
  if (minutes === 0) return `${days}day ${hours}hr`;
  return `${days}day ${hours}hr ${minutes}m`;
}

function testStartLabel(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Invalid start time";
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function LiveArenaIndex() {
  const [tests, setTests] = useState([]);
  const [weekly, setWeekly] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([liveArenaApi.listTests(), liveArenaApi.getWeeklyRankings()])
      .then(([testsRes, weeklyRes]) => {
        setTests(testsRes.data || []);
        setWeekly(weeklyRes.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const grouped = useMemo(() => ({
    upcoming: tests.filter((t) => t.status === "upcoming"),
    ongoing: tests.filter((t) => t.status === "ongoing"),
    completed: tests.filter((t) => t.status === "completed"),
  }), [tests]);
  const weeklyRows = useMemo(() => weekly.slice(0, 10), [weekly]);

  const rankBadge = (rank) => {
    if (rank === 1) return { label: "#1", className: "border-warning/40 bg-warning/15 text-warning", icon: Crown };
    if (rank === 2) return { label: "#2", className: "border-slate-300/40 bg-slate-200/10 text-slate-300", icon: Medal };
    if (rank === 3) return { label: "#3", className: "border-amber-700/40 bg-amber-700/10 text-amber-300", icon: Medal };
    return { label: `#${rank}`, className: "border-border bg-surface text-muted-foreground", icon: Trophy };
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-6 rounded-3xl border border-primary/30 bg-linear-to-br from-primary/20 via-primary-glow/10 to-transparent p-6 shadow-elevated">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-primary">Placely LIVE Placement Test Arena</p>
              <h1 className="mt-2 text-3xl font-semibold">Compete in Real-Time Placement Battles</h1>
              <p className="mt-2 text-sm text-muted-foreground">Timed LIVE tests, instant scoring, dynamic leaderboard, and top-3 trophy finish.</p>
            </div>
            <Sparkles className="h-10 w-10 text-primary animate-pulse" />
          </div>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-border bg-card p-8 text-sm text-muted-foreground">Loading LIVE tests...</div>
        ) : (
          <div className="space-y-7">
            {[
              { key: "ongoing", title: "Ongoing LIVE Tests", pulse: true },
              { key: "upcoming", title: "Upcoming LIVE Tests", pulse: false },
              { key: "completed", title: "Completed Tests", pulse: false },
            ].map((section) => (
              <section key={section.key}>
                <h2 className="mb-3 text-lg font-semibold">{section.title}</h2>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {grouped[section.key].map((test) => (
                    <div key={test.id} className="glass rounded-2xl p-5 shadow-card">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-base font-semibold">{test.title}</h3>
                          <p className="text-xs text-muted-foreground">{test.description}</p>
                        </div>
                        {section.pulse && <span className="h-3 w-3 rounded-full bg-destructive animate-pulse-glow" />}
                      </div>
                      <div className="mt-4 space-y-2 text-xs text-muted-foreground">
                        <div className="flex items-center gap-2"><Timer className="h-3.5 w-3.5" /> {test.durationMinutes} mins</div>
                        <div className="flex items-center gap-2"><Users className="h-3.5 w-3.5" /> {test.participants} participants</div>
                        <div>Starts at {testStartLabel(test.startTime)}</div>
                        <div>{test.totalQuestions} questions · {test.difficulty}</div>
                        <div className="flex flex-wrap gap-1">{(test.topics || []).map((tag) => <span key={tag} className="rounded-full bg-primary/15 px-2 py-0.5 text-primary">{tag}</span>)}</div>
                      </div>
                      <div className="mt-4 flex items-center justify-between">
                        <span className="text-xs text-warning">{section.key === "upcoming" ? `Starts in ${countdownLabel(test.startTime)}` : section.key === "ongoing" ? "LIVE now" : "Completed"}</span>
                        <div className="flex items-center gap-2">
                          {test?.myAttempt?.attemptId && test?.myAttempt?.status !== "joined" && (
                            <Link
                              to="/live-arena/result/$attemptId"
                              params={{ attemptId: test.myAttempt.attemptId }}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold"
                            >
                              View Result
                            </Link>
                          )}
                          <Link to="/live-arena/test/$testId" params={{ testId: test.id }} className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground">
                            <Radio className="h-3.5 w-3.5" /> Join Now
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        <section className="mt-8 overflow-hidden rounded-[28px] border border-border/70 bg-card/90 shadow-elevated backdrop-blur">
          <div className="border-b border-border/60 bg-linear-to-r from-primary/10 via-primary-glow/10 to-transparent px-5 py-4 sm:px-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
                  <Sparkles className="h-3.5 w-3.5" /> Weekly Rankings
                </div>
                <h2 className="mt-3 text-xl font-semibold sm:text-2xl">Weekly Global Rankings</h2>
                <p className="mt-1 text-sm text-muted-foreground">The top performers of the current week across LIVE Arena.</p>
              </div>
              <div className="rounded-2xl border border-border/60 bg-background/60 px-4 py-3 text-right shadow-sm">
                <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Participants shown</p>
                <p className="mt-1 text-2xl font-semibold text-foreground">{weeklyRows.length}</p>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-160 w-full border-separate border-spacing-0">
              <thead>
                <tr className="bg-surface/70 text-left text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                  <th className="px-6 py-4 font-medium">Rank</th>
                  <th className="px-6 py-4 font-medium">Participant</th>
                  <th className="px-6 py-4 font-medium text-right">Weekly Score</th>
                  <th className="px-6 py-4 font-medium text-right">Momentum</th>
                </tr>
              </thead>
              <tbody>
                {weeklyRows.length ? weeklyRows.map((row, index) => {
                  const badge = rankBadge(row.rank);
                  const Icon = badge.icon;
                  const isTopThree = row.rank <= 3;
                  return (
                    <tr
                      key={`${row.rank}-${row.userName}`}
                      className={`border-t border-border/60 transition-colors hover:bg-primary/5 ${index === 0 ? "bg-linear-to-r from-warning/10 via-warning/5 to-transparent" : ""}`}
                    >
                      <td className="border-t border-border/60 px-6 py-4">
                        <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${badge.className}`}>
                          <Icon className="h-3.5 w-3.5" />
                          {badge.label}
                        </div>
                      </td>
                      <td className="border-t border-border/60 px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`flex h-10 w-10 items-center justify-center rounded-2xl border text-sm font-semibold ${isTopThree ? "border-primary/30 bg-primary/10 text-primary" : "border-border bg-surface text-muted-foreground"}`}>
                            {String(row.userName || "U").slice(0, 2).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-foreground">{row.userName || "Anonymous"}</p>
                            <p className="text-[11px] text-muted-foreground">Weekly leaderboard contender</p>
                          </div>
                        </div>
                      </td>
                      <td className="border-t border-border/60 px-6 py-4 text-right">
                        <span className="text-lg font-semibold text-primary">{row.weeklyScore}</span>
                        <span className="ml-1 text-xs text-muted-foreground">pts</span>
                      </td>
                      <td className="border-t border-border/60 px-6 py-4 text-right">
                        <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${isTopThree ? "bg-emerald-500/15 text-emerald-300" : "bg-surface text-muted-foreground"}`}>
                          {index === 0 ? "Leading" : index < 3 ? "Top 3" : "Rising"}
                        </span>
                      </td>
                    </tr>
                  );
                }) : (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center">
                      <div className="mx-auto max-w-sm rounded-2xl border border-dashed border-border/70 bg-surface/60 p-6">
                        <Trophy className="mx-auto h-10 w-10 text-primary/70" />
                        <p className="mt-3 text-sm font-semibold text-foreground">Weekly rankings are warming up</p>
                        <p className="mt-1 text-sm text-muted-foreground">Once users start submitting LIVE tests, the leaderboard will show here in a polished table view.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
