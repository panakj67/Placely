import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import {
  Brain,
  ChevronRight,
  Sparkles,
  Target,
  TrendingDown,
  Loader2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useServerFn } from "@/lib/reactStartShim";
import { aptitudeLoader } from "./aptitude.index.server";
import { getAptitudeStats } from "@/server/aptitude.functions";
import { requireAuthUser } from "@/lib/backendAuth";

export const Route = createFileRoute("/aptitude/")({
  beforeLoad: async () => {
    const user = await requireAuthUser();
    if (!user) throw redirect({ to: "/auth", search: { redirect: "/aptitude" } });
  },
  loader: () => aptitudeLoader(),
  component: AptitudeHome,
});

const categoryStyles: Record<string, { grad: string; glow: string }> = {
  Quantitative: { grad: "from-primary/20 to-primary-glow/10", glow: "bg-primary" },
  "Logical Reasoning": { grad: "from-warning/20 to-warning/5", glow: "bg-warning" },
  Verbal: { grad: "from-success/20 to-success/5", glow: "bg-success" },
};

function AptitudeHome() {
  const loaderData = Route.useLoaderData() as { categories?: any[], error?: string | null } | null;
  const { categories = [], error } = loaderData || {};
  const fetchStats = useServerFn(getAptitudeStats);
  const [stats, setStats] = useState<{
    total: number;
    correct: number;
    accuracy: number;
    weak: { topic: string; category: string; accuracy: number; attempted: number }[];
  } | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;

    fetchStats()
      .then((data) => {
        if (!isActive) return;
        setStats({
          total: Number(data?.total ?? 0),
          correct: Number(data?.correct ?? 0),
          accuracy: Number(data?.accuracy ?? 0),
          weak: Array.isArray(data?.weak) ? data.weak : [],
        });
      })
      .catch((err) => {
        console.error("Failed to load aptitude stats:", err);
        if (!isActive) return;
        setStats(null);
      })
      .finally(() => {
        if (isActive) setStatsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [fetchStats]);

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-6xl px-6 py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Aptitude</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              IndiaBix-style topic-wise practice with crisp explanations.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="rounded-full border border-border bg-surface px-2.5 py-1 text-muted-foreground">
              {statsLoading ? "Loading attempts..." : `${stats?.total ?? 0} attempted`}
            </span>
            <span className="rounded-full border border-success/30 bg-success/10 px-2.5 py-1 text-success">
              {statsLoading ? "Loading accuracy..." : `${stats?.accuracy ?? 0}% accuracy`}
            </span>
          </div>
        </div>

        {stats && stats.weak.length > 0 && (
          <div className="mb-6 rounded-2xl border border-warning/30 bg-warning/5 p-5 shadow-card">
            <div className="flex items-center gap-2 text-sm font-semibold text-warning">
              <TrendingDown className="h-4 w-4" /> Weak topics — focus here
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {stats.weak.slice(0, 6).map((w) => (
                <Link
                  key={`${w.category}-${w.topic}`}
                  to="/aptitude/practice/$category/$topic"
                  params={{ category: w.category, topic: w.topic }}
                  className="inline-flex items-center gap-2 rounded-full border border-warning/30 bg-card px-3 py-1.5 text-xs font-medium hover:border-warning/60"
                >
                  <span>{w.topic}</span>
                  <span className="text-[10px] text-warning">{w.accuracy}%</span>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-6">
          {(categories as Array<{ name: string; topics: Array<{ name: string; total: number; solved: number }> }>).map((cat) => {
            const styles = categoryStyles[cat.name] ?? categoryStyles.Quantitative;
            const totalQ = cat.topics.reduce((s: number, t) => s + t.total, 0);
            const totalSolved = cat.topics.reduce((s: number, t) => s + t.solved, 0);
            return (
              <section
                key={cat.name}
                className={`relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br ${styles.grad} p-1 shadow-card`}
              >
                <div className="absolute -right-16 -top-16 h-44 w-44 rounded-full bg-primary opacity-10 blur-3xl" />
                <div className="relative rounded-[15px] bg-card/80 p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${styles.glow} bg-opacity-15 text-foreground`}>
                        <Brain className="h-5 w-5" />
                      </div>
                      <div>
                        <h2 className="text-lg font-semibold">{cat.name}</h2>
                        <p className="text-xs text-muted-foreground">
                          {cat.topics.length} topics · {totalQ} questions · {totalSolved} solved
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {cat.topics.map((t) => {
                      const pct = t.total ? Math.round((t.solved / t.total) * 100) : 0;
                      return (
                        <Link
                          key={t.name}
                          to="/aptitude/practice/$category/$topic"
                          params={{ category: cat.name, topic: t.name }}
                          className="group flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:bg-surface-elevated"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <Sparkles className="h-3 w-3 text-muted-foreground group-hover:text-primary" />
                              <p className="truncate text-sm font-medium">{t.name}</p>
                            </div>
                            <div className="mt-1.5 flex items-center gap-2 text-[11px] text-muted-foreground">
                              <span>{t.solved}/{t.total}</span>
                              <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
                                <div className="h-full bg-gradient-primary transition-all" style={{ width: `${pct}%` }} />
                              </div>
                              <span>{pct}%</span>
                            </div>
                          </div>
                          <ChevronRight className="ml-2 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </section>
            );
          })}

          {categories.length === 0 && (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-border bg-card p-8 text-sm text-muted-foreground">
              {error ? error : 'No topics available. Please try refreshing.'}
            </div>
          )}
        </div>

        <div className="mt-8 flex items-center justify-between rounded-2xl border border-border bg-card p-5 shadow-card">
          <div className="flex items-center gap-3">
            <Target className="h-5 w-5 text-primary" />
            <div>
              <p className="text-sm font-semibold">Ready for the real thing?</p>
              <p className="text-xs text-muted-foreground">Take a timed mock test that simulates TCS / Infosys patterns.</p>
            </div>
          </div>
          <Link
            to="/mock"
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-glow transition-transform hover:scale-[1.02]"
          >
            Mock Tests <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </AppShell>
  );
}




