import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Sparkles, Trophy, Flame, Code2, Save, Loader2, X, Brain, Star, Activity, Radar, TrendingUp, Target, Crown } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { useServerFn } from "@/lib/reactStartShim";
import { getUserStats } from "@/server/stats.functions";
import { toast } from "sonner";
import { z } from "zod";
import { profileApi } from "@/api/profileApi";

export const Route = createFileRoute("/profile")({
  component: Profile,
});

const COMPANIES = ["TCS", "Infosys", "Wipro", "Accenture", "Cognizant", "Capgemini", "HCL", "Amazon", "Microsoft", "Google"];

const profileSchema = z.object({
  full_name: z.string().trim().min(1, "Name required").max(100),
  college: z.string().trim().max(150).optional().or(z.literal("")),
  branch: z.string().trim().max(100).optional().or(z.literal("")),
  graduation_year: z.number().int().min(2020).max(2035).optional().nullable(),
});

function Profile() {
  const { user, profile, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState("");
  const [college, setCollege] = useState("");
  const [branch, setBranch] = useState("");
  const [year, setYear] = useState<string>("");
  const [companies, setCompanies] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState<Awaited<ReturnType<typeof getUserStats>> | null>(null);
  const fetchStats = useServerFn(getUserStats);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name ?? "");
      setCollege(profile.college ?? "");
      setBranch(profile.branch ?? "");
      setYear(profile.graduation_year?.toString() ?? "");
      setCompanies(profile.target_companies ?? []);
    }
  }, [profile]);

  useEffect(() => {
    if (!user) return;
    fetchStats().then(setStats).catch(console.warn);
  }, [user, fetchStats]);

  const toggleCompany = (c: string) => {
    setCompanies((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const parsed = profileSchema.safeParse({
        full_name: fullName,
        college,
        branch,
        graduation_year: year ? parseInt(year, 10) : null,
      });
      if (!parsed.success) {
        toast.error(parsed.error.issues[0].message);
        return;
      }

      await profileApi.updateMe({
        fullName: parsed.data.full_name,
        college: parsed.data.college || null,
        branch: parsed.data.branch || null,
        graduationYear: parsed.data.graduation_year ?? null,
        targetCompanies: companies,
      });
      await refreshProfile();
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const displayName = profile?.full_name || user?.email?.split("@")[0] || "User";
  const initials = displayName.split(" ").map((p) => p[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
  const subtitle = [user?.email, branch || profile?.branch, year || profile?.graduation_year].filter(Boolean).join(" · ");
  const solvedPct = stats ? Math.round((stats.solvedCount / Math.max(1, stats.totalProblems)) * 100) : 0;
  const consistencyIndex = stats ? Math.min(100, Math.round((stats.currentStreak * 6) + (stats.mockAttempts * 5))) : 0;
  const readinessScore = stats ? Math.round((solvedPct * 0.45) + (stats.mcqAccuracy * 0.35) + (Math.min(stats.mockBestPct, 100) * 0.2)) : 0;
  const weakestTopic = stats?.dsaTopics?.length
    ? [...stats.dsaTopics]
        .filter((t) => t.total > 0)
        .sort((a, b) => (a.solved / Math.max(1, a.total)) - (b.solved / Math.max(1, b.total)))[0]
    : null;
  const codingWeight = stats ? Math.round((stats.solvedCount / Math.max(1, stats.solvedCount + stats.mcqTotal)) * 100) : 0;
  const aptitudeWeight = 100 - codingWeight;
  const profileCompletion = Math.round(([
    fullName,
    college,
    branch,
    year,
  ].filter(Boolean).length / 4) * 100);
  const quickStats = [
    { label: "Problems Solved", value: stats ? `${stats.solvedCount}/${stats.totalProblems}` : "—", icon: Code2, accent: "from-primary/20 to-primary-glow/5" },
    { label: "MCQ Accuracy", value: stats ? `${stats.mcqAccuracy}%` : "—", icon: Brain, accent: "from-warning/20 to-warning/5" },
    { label: "Mock Best", value: stats?.mockAttempts ? `${stats.mockBestPct}%` : "—", icon: Trophy, accent: "from-success/20 to-success/5" },
    { label: "Current Streak", value: stats ? `${stats.currentStreak}d` : "—", icon: Flame, accent: "from-destructive/20 to-destructive/5" },
  ];
  const clamp = (v: number) => Math.max(8, Math.min(100, Math.round(v)));
  const performanceBars = [
    { label: "DSA", value: solvedPct, visual: clamp(solvedPct), tone: "from-primary to-primary-glow" },
    { label: "MCQ", value: stats?.mcqAccuracy ?? 0, visual: clamp(stats?.mcqAccuracy ?? 0), tone: "from-warning to-warning/60" },
    { label: "Mock", value: stats?.mockBestPct ?? 0, visual: clamp(stats?.mockBestPct ?? 0), tone: "from-success to-success/60" },
    { label: "Ready", value: readinessScore, visual: clamp(readinessScore), tone: "from-cyan-400 to-primary" },
  ];
  const sparklineValues = [solvedPct, stats?.mcqAccuracy ?? 0, stats?.mockBestPct ?? 0, readinessScore, consistencyIndex].map((value) => clamp(value));
  const sparklinePoints = sparklineValues
    .map((value, index) => `${12 + index * 22},${52 - (value / 100) * 36}`)
    .join(" ");

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-6xl px-6 py-8">
        <div className="relative overflow-hidden rounded-4xl border border-primary/25 bg-linear-to-br from-primary/20 via-primary-glow/10 to-transparent shadow-elevated">
          <div className="pointer-events-none absolute -left-20 -top-20 h-52 w-52 rounded-full bg-primary/25 blur-3xl" />
          <div className="pointer-events-none absolute -right-20 top-10 h-48 w-48 rounded-full bg-warning/20 blur-3xl" />
          <div className="relative grid grid-cols-1 gap-6 p-6 lg:grid-cols-[1.2fr_0.8fr] lg:p-8">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-primary">
                <Sparkles className="h-3.5 w-3.5" /> Profile Studio
              </div>

              <div className="flex flex-wrap items-end gap-4">
                <Avatar className="h-24 w-24 border-4 border-card shadow-card">
                  {profile?.avatar_url && <AvatarImage src={profile.avatar_url} alt={displayName} />}
                  <AvatarFallback className="bg-gradient-primary text-2xl font-semibold text-primary-foreground">{initials || "U"}</AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1">
                  <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{displayName}</h1>
                  <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">{subtitle || user?.email}</p>
                  <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted-foreground">
                    {profile?.is_premium && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/40 bg-orange-500/10 px-3 py-1 font-semibold text-orange-600">
                        <Crown className="h-3.5 w-3.5" /> Pro Member
                      </span>
                    )}
                    {profile?.college && <span className="rounded-full border border-border/70 bg-background/70 px-3 py-1">{profile.college}</span>}
                    {profile?.branch && <span className="rounded-full border border-border/70 bg-background/70 px-3 py-1">{profile.branch}</span>}
                    {profile?.graduation_year && <span className="rounded-full border border-border/70 bg-background/70 px-3 py-1">Batch {profile.graduation_year}</span>}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                {quickStats.map((s) => (
                  <div key={s.label} className="group relative overflow-hidden rounded-3xl border border-border/70 bg-card/80 p-4 shadow-card backdrop-blur transition hover:-translate-y-0.5 hover:border-primary/35">
                    <div className={`absolute inset-0 bg-linear-to-br ${s.accent} opacity-60`} />
                    <div className="relative flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{s.label}</p>
                        <p className="mt-3 text-2xl font-semibold tracking-tight text-foreground">{s.value}</p>
                      </div>
                      <div className="rounded-2xl border border-border/60 bg-background/70 p-2.5 text-primary">
                        <s.icon className="h-4 w-4" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-3xl border border-border/70 bg-background/70 p-5 shadow-card backdrop-blur">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-primary">Profile health</p>
                    <h2 className="mt-1 text-base font-semibold">Completion and progress</h2>
                  </div>
                  <div className="rounded-2xl border border-warning/30 bg-warning/10 px-3 py-2 text-sm font-semibold text-warning">{stats?.points ?? 0} pts</div>
                </div>
                <div className="mt-5 space-y-3">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs text-muted-foreground">
                      <span>Profile completion</span>
                      <span>{profileCompletion}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted">
                      <div className="h-full rounded-full bg-gradient-primary" style={{ width: `${profileCompletion}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs text-muted-foreground">
                      <span>Placement readiness</span>
                      <span>{readinessScore}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted">
                      <div className="h-full rounded-full bg-linear-to-r from-warning to-warning/50" style={{ width: `${readinessScore}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs text-muted-foreground">
                      <span>Consistency</span>
                      <span>{consistencyIndex}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted">
                      <div className="h-full rounded-full bg-linear-to-r from-emerald-400 to-success" style={{ width: `${consistencyIndex}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-border/70 bg-card/80 p-5 shadow-card backdrop-blur">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-primary">Focus area</p>
                    <h3 className="mt-1 text-base font-semibold">Next topic to improve</h3>
                  </div>
                  <Target className="h-4 w-4 text-success" />
                </div>
                <p className="mt-3 text-sm font-medium text-foreground">{weakestTopic?.topic ?? "Keep solving to unlock insights"}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {weakestTopic ? `${weakestTopic.solved}/${weakestTopic.total} solved in this topic.` : "No topic-level trend yet."}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-3xl border border-border/70 bg-gradient-to-br from-primary/18 via-card to-primary-glow/10 p-5 shadow-card">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Placement readiness</p>
              <Radar className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-3 text-4xl font-semibold tracking-tight">{readinessScore}<span className="text-sm text-muted-foreground">/100</span></p>
            <p className="mt-2 text-sm text-muted-foreground">Blend of DSA completion, MCQ accuracy, and mock best score.</p>
          </div>

          <div className="rounded-3xl border border-border/70 bg-gradient-to-br from-primary/12 via-card to-primary-glow/8 p-5 shadow-card">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Consistency index</p>
              <Activity className="h-4 w-4 text-warning" />
            </div>
            <p className="mt-3 text-4xl font-semibold tracking-tight">{consistencyIndex}<span className="text-sm text-muted-foreground">/100</span></p>
            <p className="mt-2 text-sm text-muted-foreground">Based on your current streak and mock participation rhythm.</p>
          </div>

          <div className="rounded-3xl border border-border/70 bg-gradient-to-br from-warning/10 via-card to-transparent p-5 shadow-card">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Activity mix</p>
              <TrendingUp className="h-4 w-4 text-primary" />
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
                  <span>Coding focus</span>
                  <span>{codingWeight}%</span>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div className="h-full rounded-full bg-gradient-primary" style={{ width: `${codingWeight}%` }} />
                </div>
              </div>
              <div>
                <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
                  <span>Aptitude focus</span>
                  <span>{aptitudeWeight}%</span>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div className="h-full rounded-full bg-linear-to-r from-warning to-warning/50" style={{ width: `${aptitudeWeight}%` }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-border/70 bg-card p-5 shadow-card">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Performance signal</h3>
              <Sparkles className="h-4 w-4 text-primary-glow" />
            </div>
            <div className="mt-4 grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
              <div className="rounded-3xl border border-border/70 bg-surface/60 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Mini chart</p>
                  <span className="rounded-full border border-border/70 bg-background px-2 py-0.5 text-[10px] text-muted-foreground">0-100</span>
                </div>
                <div className="mt-4 flex h-36 items-end gap-3">
                  {performanceBars.map((bar) => (
                    <div key={bar.label} className="flex flex-1 flex-col items-center gap-2">
                      <div className="flex w-full flex-1 items-end justify-center rounded-2xl bg-background/60 p-1 shadow-inner">
                        <div className={`w-full rounded-2xl bg-linear-to-t ${bar.tone}`} style={{ height: `${bar.visual}%` }} />
                      </div>
                      <div className="text-center">
                        <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">{bar.label}</p>
                        <p className="mt-0.5 text-xs font-semibold text-foreground">{bar.value}%</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border border-border/70 bg-surface/60 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Trend line</p>
                  <span className="text-[10px] text-muted-foreground">latest 5 signals</span>
                </div>
                <div className="mt-4 rounded-2xl border border-border/60 bg-background/70 p-3">
                  <svg viewBox="0 0 120 60" className="h-28 w-full overflow-visible" role="img" aria-label="Performance trend chart">
                    <defs>
                      <linearGradient id="performanceTrend" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="currentColor" stopOpacity="0.45" />
                        <stop offset="100%" stopColor="currentColor" stopOpacity="0.05" />
                      </linearGradient>
                    </defs>
                    <path d={`M ${sparklinePoints.replaceAll(" ", " L ")}`} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-primary" />
                    <path d={`M ${sparklinePoints.replaceAll(" ", " L ")} L 108,56 L 12,56 Z`} fill="url(#performanceTrend)" className="text-primary" />
                    {sparklineValues.map((value, index) => (
                      <circle key={index} cx={12 + index * 22} cy={52 - (value / 100) * 36} r="2.5" className="fill-background stroke-primary" strokeWidth="1.5" />
                    ))}
                  </svg>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[10px] text-muted-foreground">
                  <span>DSA → MCQ</span>
                  <span>Mock → Ready</span>
                  <span>Consistency</span>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-border/70 bg-card p-5 shadow-card">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Profile summary</h3>
              <Star className="h-4 w-4 text-warning" />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl border border-border bg-surface p-3">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Email</p>
                <p className="mt-1 truncate font-medium text-foreground">{user?.email ?? "Unknown"}</p>
              </div>
              <div className="rounded-2xl border border-border bg-surface p-3">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Target companies</p>
                <p className="mt-1 font-medium text-foreground">{companies.length} selected</p>
              </div>
              <div className="rounded-2xl border border-border bg-surface p-3">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">College</p>
                <p className="mt-1 truncate font-medium text-foreground">{college || "Not set"}</p>
              </div>
              <div className="rounded-2xl border border-border bg-surface p-3">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Branch</p>
                <p className="mt-1 truncate font-medium text-foreground">{branch || "Not set"}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Edit profile */}
        <div className="mt-6 rounded-3xl border border-border/70 bg-gradient-to-br from-success/10 via-card to-transparent p-6 shadow-card">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold">Edit profile</h2>
              <p className="mt-1 text-xs text-muted-foreground">Tell us about your placement goals so we can personalize your prep.</p>
            </div>
            <div className="rounded-2xl border border-border/70 bg-surface px-3 py-2 text-xs text-muted-foreground">
              Keep this updated for better recommendations
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Full name</label>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-surface px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">College</label>
              <input
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                placeholder="e.g. VIT Vellore"
                className="h-10 w-full rounded-lg border border-input bg-surface px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Branch</label>
              <input
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                placeholder="e.g. CSE"
                className="h-10 w-full rounded-lg border border-input bg-surface px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Graduation year</label>
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="2026"
                min={2020}
                max={2035}
                className="h-10 w-full rounded-lg border border-input bg-surface px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40"
              />
            </div>
          </div>

          <div className="mt-5">
            <label className="mb-2 block text-xs font-medium text-muted-foreground">Target companies</label>
            <div className="flex flex-wrap gap-2">
              {COMPANIES.map((c) => {
                const active = companies.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleCompany(c)}
                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "border-primary/40 bg-primary/15 text-foreground"
                        : "border-border bg-surface text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {c}
                    {active && <X className="h-3 w-3" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-glow disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              Save changes
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

