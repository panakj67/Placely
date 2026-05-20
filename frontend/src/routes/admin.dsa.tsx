import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@/lib/reactStartShim";
import { adminListProblems, adminUpsertProblem, adminDeleteProblem, adminGetProblem } from "@/server/admin.functions";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, X, Loader2, Sparkles, Code2, Layers3, Trophy, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { PremiumConfirmDialog } from "@/components/admin/PremiumConfirmDialog";

export const Route = createFileRoute("/admin/dsa")({ component: AdminDsa });

type Problem = {
  id: string; slug: string; title: string; difficulty: "Easy" | "Medium" | "Hard";
  topic: string; tags: string[]; companies: string[]; is_premium: boolean; order_index: number;
};
type Example = { input: string; output: string; explanation?: string | null };
type TestCase = { stdin: string; expected_output: string; is_sample: boolean; weight: number };

const blankProblem = (): Omit<EditState, "id"> => ({
  slug: "", title: "", description: "", difficulty: "Medium",
  topic: "Arrays", tags: [] as string[], companies: [] as string[], constraints: "",
  examples: [{ input: "", output: "", explanation: "" }],
  starter_code: { "C++": "", Python: "", Java: "", JavaScript: "" },
  solution_code: {},
  time_limit_ms: 2000, memory_limit_mb: 256, is_premium: false, order_index: 0,
  testCases: [{ stdin: "", expected_output: "", is_sample: true, weight: 1 }],
});

type EditState = ReturnType<typeof blankProblem> & { id?: string };

function AdminDsa() {
  const list = useServerFn(adminListProblems);
  const upsert = useServerFn(adminUpsertProblem);
  const del = useServerFn(adminDeleteProblem);
  const getOne = useServerFn(adminGetProblem);
  const [items, setItems] = useState<Problem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<EditState | null>(null);
  const [filter, setFilter] = useState("");
  const [editLoading, setEditLoading] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const reload = () => {
    setLoading(true);
    list().then((r) => {
      const normalized = (r.problems ?? []).map((p: any) => ({
        id: String(p.id ?? p._id ?? ""),
        slug: String(p.slug ?? ""),
        title: String(p.title ?? ""),
        difficulty: (p.difficulty ?? "Medium") as "Easy" | "Medium" | "Hard",
        topic: String(p.topic ?? ""),
        tags: Array.isArray(p.tags) ? p.tags : [],
        companies: Array.isArray(p.companies) ? p.companies : [],
        is_premium: Boolean(p.is_premium ?? p.premium ?? false),
        order_index: Number(p.order_index ?? p.orderIndex ?? 0),
      })) as Problem[];
      setItems(normalized);
    }).finally(() => setLoading(false));
  };
  useEffect(() => { reload(); /* eslint-disable-next-line */ }, []);

  const editProblem = async (id: string) => {
    setEditLoading(true);
    try {
      const { problem, testCases } = await getOne({ data: { id } });
      setEditing({
        id: String(problem?.id ?? problem?._id ?? ""),
        slug: String(problem?.slug ?? ""),
        title: String(problem?.title ?? ""),
        description: String(problem?.description ?? ""),
        difficulty: (problem?.difficulty ?? "Medium") as "Easy" | "Medium" | "Hard",
        topic: String(problem?.topic ?? ""),
        tags: Array.isArray(problem?.tags) ? problem.tags : [],
        companies: Array.isArray(problem?.companies) ? problem.companies : [],
        constraints: problem?.constraints ?? problem?.constraintsText ?? "",
        examples: (problem.examples as Example[]) ?? [],
        starter_code: (problem?.starter_code as Record<string, string>) ?? (problem?.starterCode as Record<string, string>) ?? {},
        solution_code: (problem?.solution_code as Record<string, string>) ?? (problem?.solutionCode as Record<string, string>) ?? {},
        time_limit_ms: Number(problem?.time_limit_ms ?? problem?.timeLimitMs ?? 2000),
        memory_limit_mb: Number(problem?.memory_limit_mb ?? problem?.memoryLimitMb ?? 256),
        is_premium: Boolean(problem?.is_premium ?? problem?.premium ?? false),
        order_index: Number(problem?.order_index ?? problem?.orderIndex ?? 0),
        testCases: (testCases ?? []).map((t: any) => ({ stdin: String(t.stdin ?? ""), expected_output: String(t.expected_output ?? t.expectedOutput ?? ""), is_sample: Boolean(t.is_sample ?? t.sample ?? false), weight: Number(t.weight ?? 1) })),
      });
      console.log("admin.dsa: loaded problem", problem?.id);
      try { toast.success("Problem loaded"); } catch (e) { /* ignore */ }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load problem");
    } finally {
      setEditLoading(false);
    }
  };

  const save = async () => {
    if (!editing) return;
    const title = String(editing.title ?? "").trim();
    const slug = String(editing.slug ?? "").trim();
    const topic = String(editing.topic ?? "").trim();
    const description = String(editing.description ?? "").trim();
    const constraints = String(editing.constraints ?? "").trim();
    if (!title) return void toast.error("Title is required.");
    if (!slug) return void toast.error("Slug is required.");
    if (!topic) return void toast.error("Topic is required.");
    if (!description) return void toast.error("Description is required.");
    if (!constraints) return void toast.error("Constraints are required.");
    if (!editing.tags?.length) return void toast.error("At least one tag is required.");
    if (!editing.companies?.length) return void toast.error("At least one company is required.");
    if (!editing.examples?.length) return void toast.error("At least one example is required.");
    if (editing.examples.some((ex) => !String(ex.input ?? "").trim() || !String(ex.output ?? "").trim())) {
      return void toast.error("Every example must include input and output.");
    }
    if (!editing.testCases?.length) return void toast.error("At least one test case is required.");
    if (editing.testCases.some((tc) => !String(tc.stdin ?? "").trim() || !String(tc.expected_output ?? "").trim())) {
      return void toast.error("Every test case must include stdin and expected output.");
    }
    if (editing.testCases.some((tc) => !Number.isFinite(Number(tc.weight)) || Number(tc.weight) <= 0)) {
      return void toast.error("Test case weight must be greater than 0.");
    }
    try {
      await upsert({ data: { ...editing, title, slug, topic, description, constraints } });
      toast.success("Saved");
      setEditing(null);
      reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Save failed");
    }
  };

  const remove = async (id: string) => {
    await del({ data: { id } });
    toast.success("Deleted");
    reload();
  };

  const filtered = items.filter((p) => !filter ||
    p.title.toLowerCase().includes(filter.toLowerCase()) || p.topic.toLowerCase().includes(filter.toLowerCase()));

  const statsCards = [
    { label: "Problems", value: items.length, hint: "Coding bank", icon: Code2, accent: "from-primary/20 to-primary-glow/5" },
    { label: "Topics", value: Array.from(new Set(items.map((p) => p.topic).filter(Boolean))).length, hint: "Problem groups", icon: Layers3, accent: "from-warning/20 to-warning/5" },
    { label: "Premium", value: items.filter((p) => p.is_premium).length, hint: "Restricted problems", icon: Trophy, accent: "from-success/20 to-success/5" },
    { label: "Visible", value: filtered.length, hint: "Matches search", icon: Sparkles, accent: "from-destructive/20 to-destructive/5" },
  ];

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-4xl border border-primary/25 bg-linear-to-br from-primary/20 via-primary-glow/10 to-transparent p-6 shadow-elevated sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-primary/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 left-0 h-44 w-44 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-primary">
              <Sparkles className="h-3.5 w-3.5" /> Code Studio
            </div>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Admin DSA Library</h1>
            <p className="mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
              Curate coding problems from a premium control surface with quick search, strong metadata, and polished editing.
            </p>
          </div>
          <button onClick={() => setEditing(blankProblem())} className="inline-flex items-center gap-2 rounded-2xl bg-gradient-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-[1.02]">
            <Plus className="h-4 w-4" /> New problem
          </button>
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
              <p className="text-xs uppercase tracking-[0.2em] text-primary">Problem Bank</p>
              <h2 className="mt-1 text-base font-semibold">DSA Problems</h2>
            </div>
            <div className="flex flex-1 flex-col gap-2 lg:max-w-2xl lg:flex-row lg:items-center lg:justify-end">
              <div className="relative w-full lg:max-w-md">
                <input
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder="Search title or topic…"
                  className="h-11 w-full rounded-2xl border border-border/70 bg-background/80 px-4 pr-10 text-sm shadow-sm outline-none transition focus:border-primary/40 focus:ring-2 focus:ring-primary/20"
                />
                <ChevronRight className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              </div>
              <div className="flex items-center gap-2 rounded-2xl border border-border/70 bg-background/80 px-3 py-2 text-xs text-muted-foreground">
                Showing <span className="font-semibold text-foreground">{filtered.length}</span> of <span className="font-semibold text-foreground">{items.length}</span>
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center p-10 text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-160 w-full border-separate border-spacing-0 text-sm">
              <thead className="bg-surface/70 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                <tr>
                  <th className="px-5 py-4 text-left font-medium">Problem</th>
                  <th className="px-5 py-4 text-left font-medium">Topic</th>
                  <th className="px-5 py-4 text-left font-medium">Difficulty</th>
                  <th className="px-5 py-4 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p, index) => (
                  <tr key={p.id} className="border-t border-border/60 transition-colors hover:bg-primary/5">
                    <td className="px-5 py-4">
                      <div className="flex items-start gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl border border-border/60 bg-surface text-xs font-semibold text-primary">
                          {String(index + 1).padStart(2, "0")}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-foreground">{p.title}</p>
                          <p className="mt-1 text-[11px] text-muted-foreground">{p.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">{p.topic}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-medium ${p.difficulty === "Hard" ? "border-destructive/40 bg-destructive/10 text-destructive" : p.difficulty === "Medium" ? "border-warning/40 bg-warning/15 text-warning" : "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"}`}>
                        {p.difficulty}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button onClick={() => editProblem(p.id)} disabled={editLoading} className="rounded-xl border border-border bg-background px-3 py-2 text-xs font-medium transition hover:border-primary/35 hover:bg-primary/5 disabled:opacity-50">
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => setDeleteTargetId(p.id)} className="rounded-xl border border-destructive/40 bg-destructive/5 px-3 py-2 text-xs font-medium text-destructive transition hover:bg-destructive/10">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center">
                      <div className="mx-auto max-w-sm rounded-2xl border border-dashed border-border/70 bg-surface/60 p-6">
                        <Code2 className="mx-auto h-10 w-10 text-primary/70" />
                        <p className="mt-3 text-sm font-semibold text-foreground">No problems found</p>
                        <p className="mt-1 text-sm text-muted-foreground">Try a different search term or create a new coding problem.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Dialog open={Boolean(editing)} onOpenChange={(open) => { if (!open) setEditing(null); }}>
        <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto rounded-4xl border border-border bg-card p-6 shadow-elevated">
          {editing && (
            <>
              <DialogHeader className="mb-4 rounded-2xl border border-border/60 bg-surface/60 px-4 py-3">
                <DialogTitle>{editing.id ? "Edit Problem" : "New Problem"}</DialogTitle>
              </DialogHeader>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <input value={editing.title ?? ""} onChange={(e) => setEditing({ ...editing, title: e.target.value })} placeholder="Title" className="h-9 rounded-md border border-input bg-surface px-2 text-sm" />
                <input value={editing.slug ?? ""} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} placeholder="slug-here" className="h-9 rounded-md border border-input bg-surface px-2 text-sm" />
                <input value={editing.topic ?? ""} onChange={(e) => setEditing({ ...editing, topic: e.target.value })} placeholder="Topic (e.g. Arrays)" className="h-9 rounded-md border border-input bg-surface px-2 text-sm" />
                <select value={editing.difficulty ?? "Medium"} onChange={(e) => setEditing({ ...editing, difficulty: e.target.value as "Easy" | "Medium" | "Hard" })} className="h-9 rounded-md border border-input bg-surface px-2 text-sm">
                  <option>Easy</option><option>Medium</option><option>Hard</option>
                </select>
                <input value={(editing.tags ?? []).join(", ")} onChange={(e) => setEditing({ ...editing, tags: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })} placeholder="tags (comma-separated)" className="h-9 rounded-md border border-input bg-surface px-2 text-sm" />
                <input value={(editing.companies ?? []).join(", ")} onChange={(e) => setEditing({ ...editing, companies: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })} placeholder="Companies (comma-separated)" className="h-9 rounded-md border border-input bg-surface px-2 text-sm" />
              </div>
              <textarea value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} placeholder="Description (Markdown OK)" rows={5} className="w-full rounded-2xl border border-input bg-surface p-3 text-sm font-mono" />
              <textarea value={editing.constraints ?? ""} onChange={(e) => setEditing({ ...editing, constraints: e.target.value })} placeholder="Constraints" rows={3} className="w-full rounded-2xl border border-input bg-surface p-3 text-sm font-mono" />

              <div>
                <p className="mb-2 text-xs font-medium">Examples</p>
                {(editing.examples ?? []).map((ex, i) => (
                  <div key={i} className="mb-2 grid grid-cols-1 gap-1 rounded-2xl border border-border bg-surface p-3">
                    <input value={ex.input} onChange={(e) => { const arr = [...editing.examples]; arr[i] = { ...arr[i], input: e.target.value }; setEditing({ ...editing, examples: arr }); }} placeholder="Input" className="h-8 rounded-lg border border-input bg-card px-2 text-xs" />
                    <input value={ex.output} onChange={(e) => { const arr = [...editing.examples]; arr[i] = { ...arr[i], output: e.target.value }; setEditing({ ...editing, examples: arr }); }} placeholder="Output" className="h-8 rounded-lg border border-input bg-card px-2 text-xs" />
                    <input value={ex.explanation ?? ""} onChange={(e) => { const arr = [...editing.examples]; arr[i] = { ...arr[i], explanation: e.target.value }; setEditing({ ...editing, examples: arr }); }} placeholder="Explanation (optional)" className="h-8 rounded-lg border border-input bg-card px-2 text-xs" />
                  </div>
                ))}
                <button onClick={() => setEditing({ ...editing, examples: [...(editing.examples ?? []), { input: "", output: "", explanation: "" }] })} className="text-xs text-primary">+ Add example</button>
              </div>

              <div>
                <p className="mb-2 text-xs font-medium">Starter Code</p>
                {(['C++', 'Python', 'Java', 'JavaScript'] as const).map((lang) => (
                  <details key={lang} className="mb-1 rounded-2xl border border-border bg-surface">
                    <summary className="cursor-pointer px-2 py-1 text-xs">{lang}</summary>
                    <textarea value={(editing.starter_code ?? {})[lang] ?? ""} onChange={(e) => setEditing({ ...editing, starter_code: { ...(editing.starter_code ?? {}), [lang]: e.target.value } })} rows={6} className="w-full bg-card p-3 font-mono text-xs" />
                  </details>
                ))}
              </div>

              <div>
                <p className="mb-2 text-xs font-medium">Test Cases</p>
                {(editing.testCases ?? []).map((tc, i) => (
                  <div key={i} className="mb-2 rounded-2xl border border-border bg-surface p-3">
                    <div className="grid grid-cols-2 gap-1">
                      <textarea value={tc.stdin ?? ""} onChange={(e) => { const arr = [...(editing.testCases ?? [])]; arr[i] = { ...arr[i], stdin: e.target.value }; setEditing({ ...editing, testCases: arr }); }} placeholder="stdin" rows={2} className="rounded-lg border border-input bg-card p-2 font-mono text-xs" />
                      <textarea value={tc.expected_output ?? ""} onChange={(e) => { const arr = [...(editing.testCases ?? [])]; arr[i] = { ...arr[i], expected_output: e.target.value }; setEditing({ ...editing, testCases: arr }); }} placeholder="expected" rows={2} className="rounded-lg border border-input bg-card p-2 font-mono text-xs" />
                    </div>
                    <div className="mt-1 flex items-center gap-3 text-[11px]">
                      <label className="inline-flex items-center gap-1"><input type="checkbox" checked={Boolean(tc.is_sample)} onChange={(e) => { const arr = [...(editing.testCases ?? [])]; arr[i] = { ...arr[i], is_sample: e.target.checked }; setEditing({ ...editing, testCases: arr }); }} /> Sample</label>
                      <input type="number" value={Number(tc.weight ?? 1)} onChange={(e) => { const arr = [...(editing.testCases ?? [])]; arr[i] = { ...arr[i], weight: parseInt(e.target.value) || 1 }; setEditing({ ...editing, testCases: arr }); }} className="h-6 w-16 rounded-lg border border-input bg-card px-1 text-xs" />
                      <button onClick={() => { const arr = [...(editing.testCases ?? [])]; arr.splice(i, 1); setEditing({ ...editing, testCases: arr }); }} className="ml-auto text-destructive"><X className="h-3 w-3" /></button>
                    </div>
                  </div>
                ))}
                <button onClick={() => setEditing({ ...editing, testCases: [...(editing.testCases ?? []), { stdin: "", expected_output: "", is_sample: false, weight: 1 }] })} className="text-xs text-primary">+ Add test case</button>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setEditing(null)} className="rounded-xl border border-border px-4 py-2 text-sm">Cancel</button>
              <button onClick={save} className="rounded-xl bg-gradient-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-glow">Save</button>
            </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <PremiumConfirmDialog
        open={Boolean(deleteTargetId)}
        title="Delete DSA Problem"
        description="This will delete the problem and all linked test cases permanently. This action cannot be undone."
        confirmLabel="Delete Problem"
        onCancel={() => setDeleteTargetId(null)}
        onConfirm={async () => {
          if (!deleteTargetId) return;
          await remove(deleteTargetId);
          setDeleteTargetId(null);
        }}
      />
    </div>
  );
}

