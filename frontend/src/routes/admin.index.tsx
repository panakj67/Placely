import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@/lib/reactStartShim";
import { adminDashboardStats, adminGetAIStats } from "@/server/admin.functions";
import { ListChecks, Code2, FileCheck2, Users, Trophy, ArrowRight, Loader2, Sparkles, Layers3, Radio } from "lucide-react";

export const Route = createFileRoute("/admin/")({ component: AdminDashboard });

function AdminDashboard() {
  const fetchStats = useServerFn(adminDashboardStats);
  const [stats, setStats] = useState<Awaited<ReturnType<typeof adminDashboardStats>> | null>(null);
  const fetchAI = useServerFn(adminGetAIStats);
  const [aiStats, setAiStats] = useState<any | null>(null);
  useEffect(() => { fetchStats().then(setStats).catch(() => {}); }, [fetchStats]);
  useEffect(() => { fetchAI().then(setAiStats).catch(() => {}); }, [fetchAI]);

  if (!stats) return <div className="flex justify-center p-12 text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin" /></div>;

  const cards = [
    { label: "MCQ Questions", value: stats.counts.mcqs, icon: ListChecks, to: "/admin/mcqs", grad: "from-primary/20 to-primary-glow/5", hint: "Question bank" },
    { label: "DSA Problems", value: stats.counts.problems, icon: Code2, to: "/admin/dsa", grad: "from-warning/20 to-warning/5", hint: "Coding library" },
    { label: "Mock Tests", value: stats.counts.mocks, icon: FileCheck2, to: "/admin/mocks", grad: "from-success/20 to-success/5", hint: "Live assessments" },
    { label: "Users", value: stats.counts.users, icon: Users, to: "/admin/users", grad: "from-destructive/20 to-destructive/5", hint: "Active users" },
  ];

  const quickLinks = [
    { label: "Create MCQ", to: "/admin/mcqs", icon: ListChecks, text: "Build new aptitude content" },
    { label: "Add Problem", to: "/admin/dsa", icon: Code2, text: "Publish a fresh coding challenge" },
    { label: "Launch Mock", to: "/admin/mocks", icon: FileCheck2, text: "Prepare a full mock test" },
    { label: "AI Keys", to: "/admin/ai", icon: Trophy, text: "Inspect AI provider usage and tokens" },
    { label: "Open LIVE Arena", to: "/admin/live-arena", icon: Radio, text: "Configure a real-time test" },
  ];

  const topPerformers = (stats.topPerformers || []).slice(0, 8);
  const topUsers = topPerformers.map((user: any, index: number) => ({
    ...user,
    rank: index + 1,
    totalSolved: Number(user.mcq_correct ?? 0) + Number(user.dsa_solved ?? 0),
  }));

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-4xl border border-primary/25 bg-linear-to-br from-primary/20 via-primary-glow/10 to-transparent p-6 shadow-elevated sm:p-8">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary/20 blur-3xl" />
        <div className="pointer-events-none absolute -left-10 -bottom-12 h-40 w-40 rounded-full bg-primary-glow/15 blur-3xl" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-primary">
              <Sparkles className="h-3.5 w-3.5" /> Admin Console
            </div>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Welcome back, Admin</h1>
            <p className="mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
              Manage the entire platform from a polished control center. Review content, inspect usage, and launch LIVE tests from one place.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 rounded-[24px] border border-border/60 bg-background/75 p-4 shadow-card backdrop-blur">
            <div className="rounded-2xl border border-border/60 bg-surface/60 p-3">
              <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Console</p>
              <p className="mt-2 text-lg font-semibold text-foreground">Premium</p>
            </div>
            <div className="rounded-2xl border border-border/60 bg-surface/60 p-3">
              <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Mode</p>
              <p className="mt-2 text-lg font-semibold text-primary">Operational</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.label} to={c.to} className={`group relative overflow-hidden rounded-3xl border border-border/70 bg-card p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-elevated`}>
            <div className={`absolute inset-0 bg-linear-to-br ${c.grad} opacity-60`} />
            <div className="relative flex items-start justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{c.hint}</p>
                <p className="mt-4 text-3xl font-semibold tracking-tight text-foreground">{c.value}</p>
                <p className="mt-1 text-xs text-muted-foreground">{c.label}</p>
              </div>
              <div className="rounded-2xl border border-border/60 bg-background/70 p-3 text-primary shadow-sm">
                <c.icon className="h-5 w-5" />
              </div>
            </div>
            <ArrowRight className="relative mt-8 h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="overflow-hidden rounded-4xl border border-border/70 bg-card shadow-card">
          <div className="border-b border-border/60 bg-surface/70 px-5 py-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-primary">Platform Snapshot</p>
                <h2 className="mt-1 text-base font-semibold">User Detail Stats</h2>
              </div>
              <Link to="/admin/users" className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/30 hover:text-foreground">
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-160 w-full border-separate border-spacing-0 text-sm">
              <thead className="bg-surface/70 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                <tr>
                  <th className="px-5 py-4 text-left font-medium">Rank</th>
                  <th className="px-5 py-4 text-left font-medium">User</th>
                  <th className="px-5 py-4 text-left font-medium">MCQ</th>
                  <th className="px-5 py-4 text-left font-medium">DSA</th>
                  <th className="px-5 py-4 text-left font-medium">Solved</th>
                  <th className="px-5 py-4 text-right font-medium">Points</th>
                </tr>
              </thead>
              <tbody>
                {topUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-12 text-center text-sm text-muted-foreground">No activity yet.</td>
                  </tr>
                ) : topUsers.map((p) => (
                  <tr key={p.user_id} className="border-t border-border/60 transition-colors hover:bg-primary/5">
                    <td className="px-5 py-4">
                      <span className={`inline-flex h-8 min-w-8 items-center justify-center rounded-full border px-2 text-xs font-semibold ${p.rank === 1 ? "border-warning/40 bg-warning/15 text-warning" : p.rank === 2 ? "border-slate-300/40 bg-slate-200/10 text-slate-300" : p.rank === 3 ? "border-amber-700/40 bg-amber-700/10 text-amber-300" : "border-border bg-surface text-muted-foreground"}`}>
                        #{p.rank}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-2xl border border-border/60 bg-surface text-xs font-semibold text-primary">
                          {p.avatar_url ? <img src={p.avatar_url} alt="" className="h-full w-full object-cover" /> : (p.full_name ?? "A").slice(0, 1).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{p.full_name ?? "Anonymous"}</p>
                          <p className="text-[11px] text-muted-foreground">{p.user_id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">{p.mcq_correct} correct</td>
                    <td className="px-5 py-4 text-muted-foreground">{p.dsa_solved} solved</td>
                    <td className="px-5 py-4 text-muted-foreground">{p.totalSolved} total</td>
                    <td className="px-5 py-4 text-right font-semibold text-primary">{p.points} pts</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-4xl border border-border/70 bg-card p-5 shadow-card">
            <div className="flex items-center gap-2">
              <Layers3 className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold">Quick Actions</h2>
            </div>
            <div className="mt-4 space-y-3">
              {quickLinks.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  className="group flex items-center gap-3 rounded-2xl border border-border/70 bg-surface/60 px-4 py-3 transition-all hover:border-primary/35 hover:bg-primary/5"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-border/60 bg-background text-primary">
                    <item.icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground">{item.label}</p>
                    <p className="truncate text-xs text-muted-foreground">{item.text}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-4xl border border-primary/20 bg-linear-to-br from-primary/15 via-primary-glow/10 to-transparent p-5 shadow-elevated">
            <p className="text-xs uppercase tracking-[0.18em] text-primary">Signal</p>
            <h3 className="mt-1 text-base font-semibold">Platform overview</h3>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl border border-border/60 bg-background/70 p-3">
                <p className="text-[11px] text-muted-foreground">Content pools</p>
                <p className="mt-1 text-lg font-semibold">4</p>
              </div>
              <div className="rounded-2xl border border-border/60 bg-background/70 p-3">
                <p className="text-[11px] text-muted-foreground">Admin sections</p>
                <p className="mt-1 text-lg font-semibold">6</p>
              </div>
              <div className="rounded-2xl border border-border/60 bg-background/70 p-3">
                <p className="text-[11px] text-muted-foreground">LIVE Arena</p>
                <p className="mt-1 text-lg font-semibold">Enabled</p>
              </div>
              <div className="rounded-2xl border border-border/60 bg-background/70 p-3">
                <p className="text-[11px] text-muted-foreground">Moderation</p>
                <p className="mt-1 text-lg font-semibold">Active</p>
              </div>
            </div>
          </div>
          {aiStats && (
            <Link
              to="/admin/ai"
              className="block rounded-4xl border border-border/70 bg-card p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-elevated"
            >
              <div className="flex items-center gap-2">
                <Layers3 className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-semibold">AI Provider</h2>
                <span className="ml-auto text-xs text-muted-foreground">Open details</span>
              </div>
              <div className="mt-4 text-sm">
                <p className="text-xs text-muted-foreground">Provider</p>
                <p className="font-medium">{aiStats.provider}</p>
                <p className="mt-3 text-xs text-muted-foreground">Key usage</p>
                <div className="mt-2 space-y-2">
                  {aiStats.stats.map((s: any) => (
                    <div key={s.keyIndex} className="flex items-center justify-between rounded-lg border px-3 py-2">
                      <div>
                        <p className="text-sm font-medium">Key #{s.keyIndex} {s.keyPreview}</p>
                        <p className="text-xs text-muted-foreground">Status: {s.status} · Requests: {s.requests} · Errors: {s.errors}</p>
                      </div>
                      <div className="text-right text-xs text-muted-foreground">Avg {s.avgLatency}ms · Err {s.errorRate}%</div>
                    </div>
                  ))}
                </div>
              </div>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

