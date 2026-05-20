import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@/lib/reactStartShim";
import { adminListUsers, adminToggleAdminRole, adminGrantSubscription, adminRevokeSubscription } from "@/server/admin.functions";
import { Loader2, Shield, Crown, Trophy, Sparkles, Users, Medal, ChevronRight } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/users")({ component: AdminUsers });

type U = {
  id: string; full_name: string | null; avatar_url: string | null; email: string | null;
  college: string | null; branch: string | null; created_at: string;
  is_admin: boolean; isPremium: boolean; points: number; mcq_correct: number; dsa_solved: number;
};

function AdminUsers() {
  const list = useServerFn(adminListUsers);
  const toggle = useServerFn(adminToggleAdminRole);
  const grant = useServerFn(adminGrantSubscription);
  const revoke = useServerFn(adminRevokeSubscription);
  const [users, setUsers] = useState<U[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");

  const reload = () => {
    setLoading(true);
    list()
      .then((r) => {
        const normalized = (r.users ?? []).map((u: any) => ({
          id: String(u.id ?? u._id ?? ""),
          full_name: u.full_name ?? u.fullName ?? null,
          avatar_url: u.avatar_url ?? u.avatarUrl ?? null,
          email: u.email ?? null,
          college: u.college ?? null,
          branch: u.branch ?? null,
          created_at: u.created_at ?? u.createdAt ?? "",
          is_admin: Boolean(u.is_admin ?? u.isAdmin ?? false),
          isPremium: Boolean(u.isPremium ?? false),
          points: Number(u.points ?? 0),
          mcq_correct: Number(u.mcq_correct ?? u.mcqCorrect ?? 0),
          dsa_solved: Number(u.dsa_solved ?? u.dsaSolved ?? 0),
        })) as U[];
        setUsers(normalized);
      })
      .finally(() => setLoading(false));
  };
  useEffect(() => { reload(); /* eslint-disable-next-line */ }, []);

  const onToggle = async (u: U) => {
    try {
      await toggle({ data: { userId: u.id, makeAdmin: !u.is_admin } });
      toast.success(u.is_admin ? "Demoted to user" : "Promoted to admin");
      reload();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
  };

  const onGrantSubscription = async (u: U) => {
    try {
      await grant({ data: { userId: u.id } });
      toast.success("Subscription granted");
      reload();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
  };

  const onRevokeSubscription = async (u: U) => {
    try {
      await revoke({ data: { userId: u.id } });
      toast.success("Subscription revoked");
      reload();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
  };

  const filtered = users.filter((u) => !filter ||
    (u.full_name ?? "").toLowerCase().includes(filter.toLowerCase()) ||
    (u.email ?? "").toLowerCase().includes(filter.toLowerCase()));

  const statsCards = [
    { label: "Users", value: users.length, hint: "Registered accounts", icon: Users, accent: "from-primary/20 to-primary-glow/5" },
    { label: "Admins", value: users.filter((u) => u.is_admin).length, hint: "Privileged users", icon: Crown, accent: "from-warning/20 to-warning/5" },
    { label: "Top 3", value: Math.min(3, users.length), hint: "Leaderboard leaders", icon: Medal, accent: "from-success/20 to-success/5" },
    { label: "Visible", value: filtered.length, hint: "Matches search", icon: Sparkles, accent: "from-destructive/20 to-destructive/5" },
  ];

  if (loading) return <div className="flex justify-center p-8"><Loader2 className="h-4 w-4 animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-4xl border border-primary/25 bg-linear-to-br from-primary/20 via-primary-glow/10 to-transparent p-6 shadow-elevated sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-primary/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 left-0 h-44 w-44 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-primary">
              <Sparkles className="h-3.5 w-3.5" /> Talent Console
            </div>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Admin Users</h1>
            <p className="mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
              Monitor the platform leaderboard, surface top performers, and manage admin access from a cleaner control surface.
            </p>
          </div>
          <div className="rounded-2xl border border-border/70 bg-background/70 px-4 py-3 text-sm text-muted-foreground shadow-sm">
            <span className="font-semibold text-foreground">{users.length}</span> total users, <span className="font-semibold text-foreground">{users.filter((u) => u.is_admin).length}</span> admins
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {statsCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="group relative overflow-hidden rounded-3xl border border-border/70 bg-card p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-elevated">
              <div className={`absolute inset-0 bg-linear-to-br ${card.accent} opacity-60`} />
              <div className="relative flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{card.hint}</p>
                  <p className="mt-4 text-3xl font-semibold tracking-tight text-foreground">{card.value}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{card.label}</p>
                </div>
                <div className="rounded-2xl border border-border/60 bg-background/70 p-3 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-4xl border border-border/70 bg-card shadow-elevated">
        <div className="border-b border-border/60 bg-surface/70 px-5 py-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-primary">Leaderboard</p>
              <h2 className="mt-1 text-base font-semibold">Platform users</h2>
            </div>
            <div className="flex flex-1 flex-col gap-2 lg:max-w-2xl lg:flex-row lg:items-center lg:justify-end">
              <div className="relative w-full lg:max-w-md">
                <input
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder="Search by name or email…"
                  className="h-11 w-full rounded-2xl border border-border/70 bg-background/80 px-4 pr-10 text-sm shadow-sm outline-none transition focus:border-primary/40 focus:ring-2 focus:ring-primary/20"
                />
                <ChevronRight className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              </div>
              <div className="rounded-2xl border border-border/70 bg-background/80 px-3 py-2 text-xs text-muted-foreground">
                Showing <span className="font-semibold text-foreground">{filtered.length}</span> of <span className="font-semibold text-foreground">{users.length}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-160 w-full border-separate border-spacing-0 text-sm">
            <thead className="bg-surface/70 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
              <tr>
                <th className="px-5 py-4 text-left font-medium">#</th>
                <th className="px-5 py-4 text-left font-medium">User</th>
                <th className="px-5 py-4 text-right font-medium">Points</th>
                <th className="px-5 py-4 text-right font-medium">MCQ ✓</th>
                <th className="px-5 py-4 text-right font-medium">DSA Solved</th>
                <th className="px-5 py-4 text-center font-medium">Role</th>
                <th className="px-5 py-4 text-center font-medium">Premium</th>
                <th className="px-5 py-4 text-center font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u, i) => (
                <tr key={u.id} className="border-t border-border/60 transition-colors hover:bg-primary/5">
                  <td className="px-5 py-4 text-xs text-muted-foreground">{i + 1}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-2xl border border-border/60 bg-surface text-xs font-semibold text-primary">
                        {i + 1}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          {i < 3 && <Trophy className={`h-3.5 w-3.5 ${i === 0 ? "text-warning" : i === 1 ? "text-muted-foreground" : "text-orange-500"}`} />}
                          <p className="font-medium text-foreground">{u.full_name ?? "Anonymous"}</p>
                        </div>
                        <p className="mt-1 text-[11px] text-muted-foreground">{u.email}</p>
                        {(u.college || u.branch) && <p className="mt-1 text-[11px] text-muted-foreground">{u.college ?? "Unknown college"}{u.branch ? ` · ${u.branch}` : ""}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-right font-semibold text-primary">{u.points}</td>
                  <td className="px-5 py-4 text-right text-xs text-muted-foreground">{u.mcq_correct}</td>
                  <td className="px-5 py-4 text-right text-xs text-muted-foreground">{u.dsa_solved}</td>
                  <td className="px-5 py-4 text-center">
                    <button onClick={() => onToggle(u)} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition ${u.is_admin ? "border-primary/40 bg-primary/10 text-primary" : "border-border bg-surface text-muted-foreground hover:border-primary/30 hover:bg-primary/5"}`}>
                      {u.is_admin ? <Crown className="h-3 w-3" /> : <Shield className="h-3 w-3" />}
                      {u.is_admin ? "Admin" : "User"}
                    </button>
                  </td>
                  <td className="px-5 py-4 text-center">
                    {u.isPremium ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/40 bg-orange-500/10 px-3 py-1 text-[11px] font-medium text-orange-600">
                        <Crown className="h-3 w-3" /> Pro
                      </span>
                    ) : (
                      <span className="text-[11px] text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      {u.isPremium ? (
                        <button
                          onClick={() => onRevokeSubscription(u)}
                          className="rounded px-2.5 py-1 text-[11px] font-medium transition hover:bg-destructive/20 text-destructive"
                        >
                          Revoke
                        </button>
                      ) : (
                        <button
                          onClick={() => onGrantSubscription(u)}
                          className="rounded px-2.5 py-1 text-[11px] font-medium transition hover:bg-orange-500/20 text-orange-600"
                        >
                          Grant Pro
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center">
                    <div className="mx-auto max-w-sm rounded-2xl border border-dashed border-border/70 bg-surface/60 p-6">
                      <Users className="mx-auto h-10 w-10 text-primary/70" />
                      <p className="mt-3 text-sm font-semibold text-foreground">No users found</p>
                      <p className="mt-1 text-sm text-muted-foreground">Try a different name or email search.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

