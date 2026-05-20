import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import {
  ArrowUpRight,
  Code2,
  Brain,
  FileCheck2,
  Flame,
  Trophy,
  Target,
  ChevronRight,
  Star,
  Sparkles,
  CheckCircle2,
  Crown,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { useServerFn } from "@/lib/reactStartShim";
import { getUserStats } from "@/server/stats.functions";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/")({
  component: Dashboard,
});

type Stats = Awaited<ReturnType<typeof getUserStats>>;

function StatCard({
  label,
  value,
  delta,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string;
  delta: string;
  icon: typeof Code2;
  accent: string;
}) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-elevated">
      <div className={`absolute -right-10 -top-10 h-32 w-32 rounded-full ${accent} opacity-20 blur-2xl transition-opacity group-hover:opacity-40`} />
      <div className="relative">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</span>
          <Icon className="h-4 w-4 text-muted-foreground" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-3xl font-semibold tracking-tight">{value}</span>
          <span className="text-xs font-medium text-success">{delta}</span>
        </div>
      </div>
    </div>
  );
}

function ProgressBar({ value, color = "bg-gradient-primary" }: { value: number; color?: string }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
      <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${Math.min(100, value)}%` }} />
    </div>
  );
}

function Dashboard() {
  const { user, session, profile } = useAuth();
  const firstName = (profile?.full_name || user?.email?.split("@")[0] || "there").split(" ")[0];
  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  const [stats, setStats] = useState<Stats | null>(null);
  const [showCongrats, setShowCongrats] = useState(false);
  const fetchStats = useServerFn(getUserStats);
  useEffect(() => {
    if (!user || !session?.access_token) return;
    fetchStats().then((data) => {
      setStats(data);
      const dateKey = data?.dailyGoals?.dateKey;
      const shouldShow = Boolean(data?.dailyGoals?.allCompleted);
      if (shouldShow && dateKey) {
        const key = `daily-goals-congrats:${dateKey}`;
        if (!window.localStorage.getItem(key)) {
          setShowCongrats(true);
          window.localStorage.setItem(key, "shown");
        }
      }
    }).catch((e) => console.warn("dashboard stats failed", e));
  }, [user, session?.access_token, fetchStats]);

  const recent = stats?.recentSubmissions[0] as
    | { problem_id: string; problems: { title: string; slug: string; topic: string } | null }
    | undefined;

  const topicMastery = (stats?.dsaTopics ?? [])
    .sort((a, b) => b.solved - a.solved)
    .slice(0, 5);

  const dailyGoals = stats?.dailyGoals?.goals ?? [];
  const dailyCompleted = stats?.dailyGoals?.completedCount ?? 0;
  const dailyTotal = stats?.dailyGoals?.totalCount ?? 3;
  const dailyProgress = Math.round((dailyCompleted / Math.max(1, dailyTotal)) * 100);

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-7xl px-6 py-8">
        {/* Hero */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">{today}</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">
              Welcome back, <span className="text-gradient">{firstName}</span>
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {stats?.points
                ? `You have ${stats.points} points. Keep climbing the leaderboard.`
                : "Start solving to earn points and climb the leaderboard."}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/leaderboard"
              className="inline-flex items-center gap-2 rounded-lg border border-warning/40 bg-warning/10 px-3 py-2.5 text-sm font-medium text-warning"
            >
              <Star className="h-4 w-4" /> {stats?.points ?? 0} pts
            </Link>
            <Link
              to="/dsa"
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-glow transition-transform hover:scale-[1.02]"
            >
              Continue solving <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="DSA Progress" value={stats ? `${stats.solvedCount}/${stats.totalProblems}` : "—"} delta="live" icon={Code2} accent="bg-primary" />
          <StatCard label="Aptitude Acc." value={stats ? `${stats.mcqAccuracy}%` : "—"} delta={stats ? `${stats.mcqTotal} attempted` : ""} icon={Brain} accent="bg-primary-glow" />
          <StatCard label="Mock Best" value={stats?.mockAttempts ? `${stats.mockBestPct}%` : "—"} delta={stats ? `${stats.mockAttempts} taken` : ""} icon={FileCheck2} accent="bg-success" />
          <StatCard label="Streak" value={stats ? `${stats.currentStreak}d` : "0d"} delta={stats ? `best ${stats.longestStreak}d` : ""} icon={Flame} accent="bg-warning" />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Continue + topics */}
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold">Continue where you left off</h2>
                <Link to="/dsa" className="text-xs text-muted-foreground hover:text-foreground">View all</Link>
              </div>
              {recent?.problems ? (
                <Link
                  to="/dsa/problem/$slug"
                  params={{ slug: recent.problems.slug }}
                  className="mt-4 flex items-center justify-between rounded-xl border border-border bg-surface p-4 transition-colors hover:border-primary/40 hover:bg-surface-elevated"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
                      <Code2 className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{recent.problems.title}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{recent.problems.topic}</p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </Link>
              ) : (
                <Link
                  to="/dsa"
                  className="mt-4 flex items-center justify-between rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground hover:border-primary/40 hover:text-foreground"
                >
                  No recent submissions yet — solve your first problem
                  <ChevronRight className="h-4 w-4" />
                </Link>
              )}
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-semibold">Topic mastery</h2>
                <span className="text-xs text-muted-foreground">{topicMastery.length} of {stats?.dsaTopics.length ?? 0} active</span>
              </div>
              <div className="space-y-4">
                {topicMastery.length === 0 && (
                  <p className="text-xs text-muted-foreground">Solve any DSA problem to unlock topic mastery tracking.</p>
                )}
                {topicMastery.map((t) => (
                  <div key={t.topic}>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="font-medium">{t.topic}</span>
                      <span className="text-xs text-muted-foreground">{t.solved}/{t.total}</span>
                    </div>
                    <ProgressBar value={(t.solved / Math.max(t.total, 1)) * 100} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-primary" />
                <h2 className="text-base font-semibold">Daily goals</h2>
              </div>
              <div className="mt-3">
                <div className="mb-1.5 flex items-center justify-between text-xs text-muted-foreground">
                  <span>{dailyCompleted}/{dailyTotal} completed today</span>
                  <span>{dailyProgress}%</span>
                </div>
                <ProgressBar value={dailyProgress} color="bg-gradient-to-r from-amber-400 via-primary to-fuchsia-500" />
              </div>
              <ul className="mt-4 space-y-3 text-sm">
                {dailyGoals.map((g: any) => (
                  <li key={g.id} className={`flex items-center justify-between rounded-lg border px-3 py-2.5 ${g.done ? "border-success/30 bg-success/10" : "border-border bg-surface"}`}>
                    <span className="flex items-center gap-2">
                      {g.done ? <CheckCircle2 className="h-3.5 w-3.5 text-success" /> : <span className="h-3.5 w-3.5 rounded-full border border-muted-foreground/50" />}
                      {g.title}
                    </span>
                    <span className="text-xs text-muted-foreground">{Math.min(Number(g.current ?? 0), Number(g.target ?? 0))} / {g.target}</span>
                  </li>
                ))}
                {!dailyGoals.length && (
                  <li className="rounded-lg border border-border bg-surface px-3 py-2.5 text-xs text-muted-foreground">
                    Daily goals are loading...
                  </li>
                )}
              </ul>
            </div>

            <Link
              to="/leaderboard"
              className="block rounded-2xl border border-border bg-card p-6 shadow-card transition-all hover:-translate-y-0.5 hover:border-warning/40"
            >
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-warning" />
                <h2 className="text-base font-semibold">Leaderboard</h2>
              </div>
              <p className="mt-3 text-2xl font-bold text-gradient">{stats?.points ?? 0} pts</p>
              <p className="mt-1 text-xs text-muted-foreground">+4 correct MCQ · −1 wrong · +10 DSA solved</p>
              <p className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary">View top 10 <ChevronRight className="h-3 w-3" /></p>
            </Link>
          </div>
        </div>
      </div>

      <Dialog open={showCongrats} onOpenChange={setShowCongrats}>
        <DialogContent className="overflow-hidden border-amber-300/40 bg-gradient-to-br from-amber-50 via-background to-fuchsia-100 p-0 sm:max-w-xl">
          <div className="relative p-7">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-amber-400/30 blur-3xl" />
            <div className="absolute -left-10 -bottom-10 h-40 w-40 rounded-full bg-fuchsia-400/20 blur-3xl" />
            <DialogHeader className="relative">
              <div className="mb-3 inline-flex w-fit items-center gap-2 rounded-full border border-amber-300/60 bg-amber-100/80 px-3 py-1 text-xs font-semibold text-amber-900">
                <Crown className="h-3.5 w-3.5" /> Premium Achievement
              </div>
              <DialogTitle className="text-2xl font-bold tracking-tight text-foreground">
                Daily Goals Completed
              </DialogTitle>
              <DialogDescription className="mt-1 text-sm text-foreground/80">
                You finished all 3 daily goals today. This is exactly how top candidates build unstoppable momentum.
              </DialogDescription>
            </DialogHeader>
            <div className="relative mt-5 rounded-xl border border-amber-300/50 bg-white/80 p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-amber-900">
                <Sparkles className="h-4 w-4" /> Keep this streak alive tomorrow for compounding gains.
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}

