import { createFileRoute, redirect } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { Trophy, Crown, Medal, Sparkles, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useServerFn } from "@/lib/reactStartShim";
import { getLeaderboard, type LeaderRow } from "@/server/stats.functions";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { requireAuthUser } from "@/lib/backendAuth";

export const Route = createFileRoute("/leaderboard")({
  beforeLoad: async () => {
    const user = await requireAuthUser();
    if (!user) throw redirect({ to: "/auth", search: { redirect: "/leaderboard" } });
  },
  component: Leaderboard,
});

type Period = "all" | "week" | "month";

function initials(name: string | null) {
  if (!name) return "U";
  return name.split(" ").map((p) => p[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
}

function Leaderboard() {
  const fetchLb = useServerFn(getLeaderboard);
  const [period, setPeriod] = useState<Period>("all");
  const [rows, setRows] = useState<LeaderRow[]>([]);
  const [me, setMe] = useState<LeaderRow | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchLb({ data: { period } })
      .then((r) => {
        setRows(r.rows);
        setMe(r.me);
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, [period, fetchLb]);

  const top3 = rows.slice(0, 3);
  const rest = rows.slice(3);
  const podiumOrder = [1, 0, 2]; // visually 2nd, 1st, 3rd

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-5xl px-6 py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 text-3xl font-semibold tracking-tight">
              <Trophy className="h-7 w-7 text-warning" /> Leaderboard
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              +4 per correct MCQ · −1 per wrong · +10 per DSA solved
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1 shadow-card">
            {(["all", "week", "month"] as const).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                  period === p ? "bg-gradient-primary text-primary-foreground shadow-glow" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {p === "all" ? "All-time" : p === "week" ? "Weekly" : "Monthly"}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 rounded-2xl border border-border bg-card p-12 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading leaderboard…
          </div>
        ) : (
          <>
            {/* Podium */}
            <div className="mb-6 grid grid-cols-3 gap-3">
              {podiumOrder.map((idx, i) => {
                const r = top3[idx];
                if (!r) return <div key={i} className="rounded-2xl border border-dashed border-border bg-card/30" />;
                const heights = ["h-40", "h-52", "h-36"]; // 2nd, 1st, 3rd
                const accents = [
                  "from-zinc-400/30 to-zinc-500/10 border-zinc-400/30",
                  "from-warning/30 to-warning/5 border-warning/40",
                  "from-amber-700/30 to-amber-700/5 border-amber-700/30",
                ];
                const icons = [Medal, Crown, Medal];
                const Icon = icons[i];
                const isMe = r.user_id === me?.user_id;
                return (
                  <div
                    key={r.user_id}
                    className={`relative flex ${heights[i]} flex-col items-center justify-end rounded-2xl border bg-gradient-to-b ${accents[i]} p-4 shadow-card`}
                  >
                    <div className="absolute -top-8 flex flex-col items-center">
                      <Avatar className="h-16 w-16 border-4 border-background shadow-elevated">
                        {r.avatar_url && <AvatarImage src={r.avatar_url} />}
                        <AvatarFallback className="bg-gradient-primary text-primary-foreground">
                          {initials(r.full_name)}
                        </AvatarFallback>
                      </Avatar>
                      <Icon className={`mt-1 h-5 w-5 ${idx === 0 ? "text-warning" : idx === 1 ? "text-zinc-400" : "text-amber-700"}`} />
                    </div>
                    <div className="mt-12 w-full text-center">
                      <p className="truncate text-sm font-semibold">{r.full_name || "Anonymous"}{isMe && " (you)"}</p>
                      <p className="mt-1 text-2xl font-bold text-gradient">{r.points}</p>
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">points</p>
                      <div className="mt-1 flex items-center justify-center gap-2 text-[10px] text-muted-foreground">
                        <span>{r.mcq_correct} MCQ</span>·<span>{r.dsa_solved} DSA</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Rest of top 10 */}
            <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
              {rest.map((r) => {
                const isMe = r.user_id === me?.user_id;
                return (
                  <div
                    key={r.user_id}
                    className={`flex items-center gap-4 border-t border-border/60 px-5 py-3 first:border-t-0 ${
                      isMe ? "bg-primary/5" : ""
                    }`}
                  >
                    <span className="w-8 text-sm font-semibold text-muted-foreground">#{r.rank}</span>
                    <Avatar className="h-9 w-9">
                      {r.avatar_url && <AvatarImage src={r.avatar_url} />}
                      <AvatarFallback className="bg-surface text-xs">{initials(r.full_name)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-medium">{r.full_name || "Anonymous"}{isMe && " (you)"}</p>
                      <p className="text-[11px] text-muted-foreground">{r.mcq_correct} MCQ correct · {r.dsa_solved} DSA solved</p>
                    </div>
                    <div className="text-right">
                      <p className="text-base font-semibold">{r.points}</p>
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">pts</p>
                    </div>
                  </div>
                );
              })}
              {rows.length === 0 && (
                <p className="px-5 py-8 text-center text-sm text-muted-foreground">No scores yet — be the first!</p>
              )}
            </div>

            {/* Your rank */}
            {me && me.rank === 0 && (
              <div className="mt-4 flex items-center gap-4 rounded-2xl border border-primary/30 bg-primary/5 p-4 shadow-card">
                <Sparkles className="h-5 w-5 text-primary" />
                <div className="flex-1">
                  <p className="text-sm font-medium">You're not in the Top 10 yet</p>
                  <p className="text-xs text-muted-foreground">Keep solving to climb the ranks.</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-semibold">{me.points}</p>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">your points</p>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}




