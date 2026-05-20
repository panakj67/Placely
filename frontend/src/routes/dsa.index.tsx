import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { ChevronDown, Search, CheckCircle2, Circle, Filter, Loader2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { dsaLoader } from "./dsa.index.server";
import { requireAuthUser } from "@/lib/backendAuth";

export const Route = createFileRoute("/dsa/")({
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search.q === "string" ? search.q : "",
  }),
  beforeLoad: async () => {
    const user = await requireAuthUser();
    if (!user) throw redirect({ to: "/auth", search: { redirect: "/" } });
  },
  loader: () => dsaLoader(),
  component: DSASheet,
});

type Difficulty = "Easy" | "Medium" | "Hard";

const diffStyles: Record<string, string> = {
  Easy: "bg-success/15 text-success border-success/20",
  Medium: "bg-warning/15 text-warning border-warning/20",
  Hard: "bg-destructive/15 text-destructive border-destructive/20",
};

type Problem = {
  id: string;
  slug: string;
  title: string;
  difficulty: Difficulty;
  topic: string;
  tags: string[];
  companies: string[];
  userStatus: string | null;
};

function DSASheet() {
  const loaderData = Route.useLoaderData() as { problems?: Problem[], error?: string | null } | null;
  const search = Route.useSearch();
  const { problems = [], error } = loaderData || {};
  const [filter, setFilter] = useState<"All" | Difficulty>("All");
  const [query, setQuery] = useState(search.q ?? "");
  const [open, setOpen] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setQuery(search.q ?? "");
  }, [search.q]);

  // Group by topic
  const topics = useMemo(() => {
    const groups = new Map<string, Problem[]>();
    for (const p of problems) {
      if (!groups.has(p.topic)) groups.set(p.topic, []);
      groups.get(p.topic)!.push(p);
    }
    return Array.from(groups.entries()).map(([title, items]) => ({ title, items }));
  }, [problems]);

  useEffect(() => {
    setOpen((prev) => {
      if (Object.keys(prev).length) return prev;
      return Object.fromEntries(topics.map((t, i) => [t.title, i < 2]));
    });
  }, [topics]);

  const totalSolved = problems.filter((p) => p.userStatus === "solved").length;

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-6xl px-6 py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">DSA Sheet</h1>
            <p className="mt-1 text-sm text-muted-foreground">Curated, topic-wise problems modeled after the Striver sheet.</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="rounded-full border border-border bg-surface px-2.5 py-1">{totalSolved} / {problems.length} solved</span>
            <span className="rounded-full border border-border bg-surface px-2.5 py-1">{topics.length} topics</span>
          </div>
        </div>

        <div className="mb-5 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-2 shadow-card">
          <div className="relative flex-1 min-w-55">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by problem, tag, company…"
              className="h-9 w-full rounded-md bg-transparent pl-9 pr-3 text-sm placeholder:text-muted-foreground focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-1 rounded-md border border-border bg-surface p-1">
            <Filter className="ml-2 h-3.5 w-3.5 text-muted-foreground" />
            {(["All", "Easy", "Medium", "Hard"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                  filter === f ? "bg-background text-foreground shadow-card" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {topics.map((topic) => {
            const filtered = topic.items.filter(
              (p) =>
                (filter === "All" || p.difficulty === filter) &&
                (query === "" ||
                  p.title.toLowerCase().includes(query.toLowerCase()) ||
                  p.tags.some((t) => t.toLowerCase().includes(query.toLowerCase())) ||
                  p.companies.some((c) => c.toLowerCase().includes(query.toLowerCase()))),
            );
            const solved = topic.items.filter((p) => p.userStatus === "solved").length;
            const isOpen = open[topic.title];

            return (
              <div key={topic.title} className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
                <button
                  onClick={() => setOpen((s) => ({ ...s, [topic.title]: !s[topic.title] }))}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-surface"
                >
                  <div className="flex items-center gap-3">
                    <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${isOpen ? "" : "-rotate-90"}`} />
                    <span className="text-sm font-semibold">{topic.title}</span>
                    <span className="text-xs text-muted-foreground">{solved}/{topic.items.length}</span>
                  </div>
                  <div className="hidden h-1.5 w-32 overflow-hidden rounded-full bg-muted sm:block">
                    <div className="h-full bg-gradient-primary" style={{ width: `${(solved / Math.max(topic.items.length, 1)) * 100}%` }} />
                  </div>
                </button>

                {isOpen && (
                  <div className="border-t border-border">
                    {filtered.map((p) => (
                      <Link
                        key={p.id}
                        to="/dsa/problem/$slug"
                        params={{ slug: p.slug }}
                        className="grid grid-cols-1 gap-2 border-t border-border/60 px-5 py-3 transition-colors hover:bg-surface md:grid-cols-[1fr_100px_140px_140px_40px] md:items-center md:gap-4"
                      >
                        <div className="flex items-center gap-2.5">
                          {p.userStatus === "solved" ? (
                            <CheckCircle2 className="h-4 w-4 text-success" />
                          ) : (
                            <Circle className={`h-4 w-4 ${p.userStatus === "attempted" ? "text-warning" : "text-muted-foreground"}`} />
                          )}
                          <span className="text-sm font-medium">{p.title}</span>
                        </div>
                        <span className={`inline-flex w-fit items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${diffStyles[p.difficulty]}`}>
                          {p.difficulty}
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {p.tags.slice(0, 2).map((t) => (
                            <span key={t} className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">{t}</span>
                          ))}
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {p.companies.slice(0, 2).map((c) => (
                            <span key={c} className="rounded-md border border-border bg-surface px-1.5 py-0.5 text-[10px]">{c}</span>
                          ))}
                        </div>
                        <span className="hidden text-right text-xs text-muted-foreground md:block">→</span>
                      </Link>
                    ))}
                    {filtered.length === 0 && (
                      <p className="border-t border-border/60 px-5 py-6 text-center text-xs text-muted-foreground">No problems match your filters.</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
          {topics.length === 0 && problems.length > 0 && (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-border bg-card p-8 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading problems…
            </div>
          )}
          {problems.length === 0 && (
            <div className="flex items-center justify-center rounded-2xl border border-border bg-card p-8 text-sm text-muted-foreground">
              {error ? error : 'No problems available. Please try refreshing the page.'}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}



