import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { FileCheck2, Trophy, Play, Loader2, BarChart3 } from "lucide-react";
import { mockLoader } from "./mock.index.server";
import { requireAuthUser } from "@/lib/backendAuth";

export const Route = createFileRoute("/mock/")({
  beforeLoad: async () => {
    const user = await requireAuthUser();
    if (!user) throw redirect({ to: "/auth", search: { redirect: "/mock" } });
  },
  loader: () => mockLoader(),
  component: MockTests,
});

const parseSections = (value: unknown): { name: string; question_count?: number; duration_minutes?: number }[] => {
  if (Array.isArray(value)) return value as { name: string; question_count?: number; duration_minutes?: number }[];
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? (parsed as { name: string; question_count?: number; duration_minutes?: number }[]) : [];
    } catch {
      return [];
    }
  }
  return [];
};

function MockTests() {
  const loaderData = Route.useLoaderData() as { tests?: any[], error?: string | null } | null;
  const { tests = [], error } = loaderData || {};
  const totalAttempts = tests.reduce((s: number, t) => s + t.userAttempts, 0);
  const bestPct = Math.max(0, ...tests.map((t) => t.bestPct));

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-6xl px-6 py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Mock Tests</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Real exam simulation: timer, sectional locking, auto-submit.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="rounded-full border border-border bg-surface px-2.5 py-1 text-muted-foreground">{totalAttempts} attempted</span>
            {bestPct > 0 && (
              <span className="rounded-full border border-success/30 bg-success/10 px-2.5 py-1 text-success">Best: {bestPct}%</span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {tests.map((t) => {
            const sections = parseSections(t.sections);
            const totalQ = Number(t.totalQuestions ?? 0);
            return (
              <div
                key={t.id}
                className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-elevated"
              >
                <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-primary opacity-10 blur-2xl transition-opacity group-hover:opacity-25" />
                <div className="relative">
                  <div className="flex items-start justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
                      <FileCheck2 className="h-5 w-5" />
                    </div>
                    {t.badge && (
                      <span className="rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                        {t.badge}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-4 text-base font-semibold">{t.name}</h3>
                  <p className="mt-0.5 text-[11px] uppercase tracking-wider text-muted-foreground">{t.company}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span>{sections.length} sections</span>
                    <span>·</span>
                    <span>{totalQ} questions</span>
                  </div>
                  {t.userAttempts > 0 && (
                    <div className="mt-3 flex flex-col gap-2">
                      <div className="inline-flex items-center gap-1.5 rounded-md bg-success/10 px-2 py-0.5 text-[11px] text-success">
                        <Trophy className="h-3 w-3" /> {t.userAttempts} attempt{t.userAttempts > 1 ? "s" : ""} • Best {t.bestPct}%
                      </div>
                      {t.lastAttemptId && (
                        <Link
                          to="/mock/result/$attemptId"
                          params={{ attemptId: t.lastAttemptId }}
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-success/40 bg-success/10 px-3 py-1.5 text-xs font-medium text-success transition-colors hover:bg-success/20"
                        >
                          <BarChart3 className="h-3 w-3" /> View Last Result
                        </Link>
                      )}
                    </div>
                  )}
                  <Link
                    to="/mock/take/$slug"
                    params={{ slug: t.slug }}
                    className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-gradient-primary px-3 py-2 text-sm font-medium text-primary-foreground shadow-glow transition-transform hover:scale-[1.02]"
                  >
                    <Play className="h-3.5 w-3.5" /> {t.userAttempts > 0 ? "Resume / retake" : "Start test"}
                  </Link>
                </div>
              </div>
            );
          })}
          {tests.length === 0 && (
            <div className="col-span-full flex items-center justify-center gap-2 rounded-2xl border border-border bg-card p-8 text-sm text-muted-foreground">
              {error ? error : 'No mock tests available. Please try refreshing.'}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}



