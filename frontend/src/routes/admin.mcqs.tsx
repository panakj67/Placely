import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@/lib/reactStartShim";
import { adminListMcqs, adminUpsertMcq, adminDeleteMcq, adminListAllCategories } from "@/server/admin.functions";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Loader2, Sparkles, ListChecks, Layers3, ChevronRight, Code2 } from "lucide-react";
import { toast } from "sonner";
import { PremiumConfirmDialog } from "@/components/admin/PremiumConfirmDialog";

export const Route = createFileRoute("/admin/mcqs")({
  component: AdminMcqs,
});

type Mcq = {
  id: string;
  category: string;
  topic: string;
  difficulty: "Easy" | "Medium" | "Hard";
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string | null;
};
type Cat = { id: string; name: string; sort_order?: number; sortOrder?: number };
type Topic = { id: string; category_id?: string; categoryId?: string; name: string; sort_order?: number; sortOrder?: number };

const safeOptions = (value: unknown): string[] => {
  // already array
  if (Array.isArray(value)) {
    return value.map(String);
  }

  // json string
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);

      if (Array.isArray(parsed)) {
        return parsed.map(String);
      }
    } catch (err) {
      console.error("Failed to parse options:", err);
    }
  }

  // fallback
  return ["", "", "", ""];
};

function AdminMcqs() {
  const list = useServerFn(adminListMcqs);
  const upsert = useServerFn(adminUpsertMcq);
  const del = useServerFn(adminDeleteMcq);
  const listAllCategories = useServerFn(adminListAllCategories);
  const [items, setItems] = useState<Mcq[]>([]);
  const [cats, setCats] = useState<Cat[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Mcq> | null>(null);
  const [editBooting, setEditBooting] = useState(false);
  const [filter, setFilter] = useState("");
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const openEditor = (payload: Partial<Mcq>) => {
    setEditBooting(true);
    setEditing(payload);
    window.setTimeout(() => setEditBooting(false), 180);
  };

  const reload = () => {
    setLoading(true);
    Promise.all([list(), listAllCategories()])
      .then(([mcqRes, catRes]) => {
        const normalized = (mcqRes.questions ?? []).map((q: any) => ({
          id: String(q.id ?? q._id ?? ""),
          ...q,
          options: safeOptions(q.options),
        }));
        const normalizedCats = (catRes.aptitudeCategories ?? []).map((c: any) => ({
          id: String(c.id ?? c._id ?? ""),
          name: String(c.name ?? ""),
          sort_order: Number(c.sort_order ?? c.sortOrder ?? 0),
        }));
        const normalizedTopics = (catRes.aptitudeTopics ?? []).map((t: any) => ({
          id: String(t.id ?? t._id ?? ""),
          category_id: String(t.category_id ?? t.categoryId ?? ""),
          name: String(t.name ?? ""),
          sort_order: Number(t.sort_order ?? t.sortOrder ?? 0),
        }));
        setItems(normalized);
        setCats(normalizedCats as Cat[]);
        setTopics(normalizedTopics as Topic[]);
      })
      .finally(() => setLoading(false));
  };
  useEffect(() => { reload(); /* eslint-disable-next-line */ }, []);

  const sortedCats = [...cats].sort(
    (a, b) => Number(a.sort_order ?? a.sortOrder ?? 0) - Number(b.sort_order ?? b.sortOrder ?? 0)
  );

  const topicsForCategory = (categoryName?: string) => {
    const c = sortedCats.find((x) => x.name === categoryName);
    if (!c) return [] as Topic[];
    return topics
      .filter((t) => String(t.category_id ?? t.categoryId) === String(c.id))
      .sort((a, b) => Number(a.sort_order ?? a.sortOrder ?? 0) - Number(b.sort_order ?? b.sortOrder ?? 0));
  };

  const categoryNames = sortedCats.map((c) => c.name);

  const save = async () => {
    if (!editing) return;
    const category = editing.category || categoryNames[0] || "";
    const allowedTopics = topicsForCategory(category).map((t) => t.name);
    const topic = editing.topic || allowedTopics[0] || "";

    if (!category || !categoryNames.includes(category)) {
      toast.error("Please select a valid category from database.");
      return;
    }
    if (!topic || !allowedTopics.includes(topic)) {
      toast.error("Please select a valid topic for the selected category.");
      return;
    }
    const question = String(editing.question ?? "").trim();
    if (!question) {
      toast.error("Question is required.");
      return;
    }
    const options = safeOptions(editing.options).map((o) => String(o ?? "").trim());
    if (options.length < 2 || options.some((o) => !o)) {
      toast.error("All options are required.");
      return;
    }
    const correctIndex = Number(editing.correctIndex ?? 0);
    if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= options.length) {
      toast.error("Please select a valid correct option.");
      return;
    }

    try {
      await upsert({
  data: {
    id: editing.id,
    category,
    topic,
    difficulty:
      (editing.difficulty as "Easy" | "Medium" | "Hard") || "Medium",
    question,
    options,

    correctIndex,

    explanation: editing.explanation ?? null,
  },
});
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

  const filtered = items.filter((q) =>
    !filter || q.question.toLowerCase().includes(filter.toLowerCase()) ||
    q.topic.toLowerCase().includes(filter.toLowerCase()) ||
    q.category.toLowerCase().includes(filter.toLowerCase())
  );

  const statsCards = [
    { label: "Total MCQs", value: items.length, hint: "Question bank", icon: ListChecks, accent: "from-primary/20 to-primary-glow/5" },
    { label: "Categories", value: categoryNames.length, hint: "Configured buckets", icon: Layers3, accent: "from-warning/20 to-warning/5" },
    { label: "Topics", value: topics.length, hint: "Available topics", icon: Code2, accent: "from-success/20 to-success/5" },
    { label: "Visible", value: filtered.length, hint: "Matches filter", icon: Sparkles, accent: "from-destructive/20 to-destructive/5" },
  ];

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-4xl border border-primary/25 bg-linear-to-br from-primary/20 via-primary-glow/10 to-transparent p-6 shadow-elevated sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-primary/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 left-0 h-44 w-44 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-primary">
              <Sparkles className="h-3.5 w-3.5" /> Content Studio
            </div>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Admin MCQ Library</h1>
            <p className="mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
              Curate aptitude questions from a polished control surface with quick search, elegant filtering, and a faster editing flow.
            </p>
          </div>
          <button type="button" onClick={() => openEditor({ category: categoryNames[0] ?? "", topic: topicsForCategory(categoryNames[0])?.[0]?.name ?? "", difficulty: "Medium", question: "", options: ["", "", "", ""], correctIndex: 0 })} className="inline-flex items-center gap-2 rounded-2xl bg-gradient-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-[1.02]">
            <Plus className="h-4 w-4" /> New MCQ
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
              <p className="text-xs uppercase tracking-[0.2em] text-primary">Question Bank</p>
              <h2 className="mt-1 text-base font-semibold">MCQ Questions</h2>
            </div>
            <div className="flex flex-1 flex-col gap-2 lg:max-w-2xl lg:flex-row lg:items-center lg:justify-end">
              <div className="relative w-full lg:max-w-md">
                <input
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder="Search question, topic, category…"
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
                  <th className="px-5 py-4 text-left font-medium">Question</th>
                  <th className="px-5 py-4 text-left font-medium">Category</th>
                  <th className="px-5 py-4 text-left font-medium">Topic</th>
                  <th className="px-5 py-4 text-left font-medium">Difficulty</th>
                  <th className="px-5 py-4 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, 200).map((q, index) => (
                  <tr key={q.id} className="border-t border-border/60 transition-colors hover:bg-primary/5">
                    <td className="px-5 py-4">
                      <div className="flex items-start gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl border border-border/60 bg-surface text-xs font-semibold text-primary">
                          {String(index + 1).padStart(2, "0")}
                        </div>
                        <div className="min-w-0">
                          <p className="line-clamp-2 font-medium text-foreground">{q.question}</p>
                          <p className="mt-1 text-[11px] text-muted-foreground">{q.options.length} options · Correct option #{q.correctIndex + 1}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">{q.category}</td>
                    <td className="px-5 py-4 text-muted-foreground">{q.topic}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-medium ${q.difficulty === "Hard" ? "border-destructive/40 bg-destructive/10 text-destructive" : q.difficulty === "Medium" ? "border-warning/40 bg-warning/15 text-warning" : "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"}`}>
                        {q.difficulty}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button type="button" onClick={() => openEditor(q)} className="rounded-xl border border-border bg-background px-3 py-2 text-xs font-medium transition hover:border-primary/35 hover:bg-primary/5">
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" onClick={() => setDeleteTargetId(q.id)} className="rounded-xl border border-destructive/40 bg-destructive/5 px-3 py-2 text-xs font-medium text-destructive transition hover:bg-destructive/10">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <div className="mx-auto max-w-sm rounded-2xl border border-dashed border-border/70 bg-surface/60 p-6">
                        <ListChecks className="mx-auto h-10 w-10 text-primary/70" />
                        <p className="mt-3 text-sm font-semibold text-foreground">No questions found</p>
                        <p className="mt-1 text-sm text-muted-foreground">Try a different search term or create a new MCQ.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <Dialog open={Boolean(editing)} onOpenChange={(open) => { if (!open) { setEditing(null); setEditBooting(false); } }}>
        <DialogContent forceMount className="max-w-2xl rounded-4xl border border-border/70 bg-card p-0 shadow-elevated">
          {editing && !editBooting && (
            <>
              <DialogHeader className="border-b border-border/70 bg-surface/60 px-6 py-4">
                <DialogTitle className="text-base">{editing.id ? "Edit MCQ" : "New MCQ"}</DialogTitle>
              </DialogHeader>
              <div className="max-h-[70vh] space-y-5 overflow-y-auto px-6 py-5">
                <div className="grid gap-3 md:grid-cols-3">
                  <select
                    value={editing.category ?? categoryNames[0] ?? ""}
                    onChange={(e) => {
                      const nextCategory = e.target.value;
                      const nextTopic = topicsForCategory(nextCategory)[0]?.name ?? "";
                      setEditing({ ...editing, category: nextCategory, topic: nextTopic });
                    }}
                    className="h-10 rounded-lg border border-input bg-surface px-3 text-sm outline-none transition-colors focus:border-primary/50"
                  >
                    {categoryNames.map((name) => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                  <select
                    value={editing.topic ?? topicsForCategory(editing.category ?? categoryNames[0])?.[0]?.name ?? ""}
                    onChange={(e) => setEditing({ ...editing, topic: e.target.value })}
                    className="h-10 rounded-lg border border-input bg-surface px-3 text-sm outline-none transition-colors focus:border-primary/50"
                  >
                    {topicsForCategory(editing.category ?? categoryNames[0]).length === 0 && (
                      <option value="">No topics</option>
                    )}
                    {topicsForCategory(editing.category ?? categoryNames[0]).map((t) => (
                      <option key={t.id} value={t.name}>{t.name}</option>
                    ))}
                  </select>
                  <select
                    value={editing.difficulty ?? "Medium"}
                    onChange={(e) => setEditing({ ...editing, difficulty: e.target.value as "Easy" | "Medium" | "Hard" })}
                    className="h-10 rounded-lg border border-input bg-surface px-3 text-sm outline-none transition-colors focus:border-primary/50"
                  >
                    <option>Easy</option><option>Medium</option><option>Hard</option>
                  </select>
                </div>

                <textarea
                  value={editing.question ?? ""}
                  onChange={(e) => setEditing({ ...editing, question: e.target.value })}
                  placeholder="Question"
                  rows={4}
                  className="w-full rounded-2xl border border-input bg-surface p-3 text-sm outline-none transition-colors focus:border-primary/50"
                />

                <div className="space-y-2 rounded-2xl border border-border/70 bg-surface/40 p-3">
                  <p className="text-xs font-medium text-muted-foreground">Options (select the correct answer)</p>
                  {safeOptions(editing.options).map((opt, i) => (
                    <label key={i} className="flex items-center gap-3 rounded-xl border border-border/60 bg-card px-3 py-2 transition-colors hover:border-primary/30">
                      <input
                        type="radio"
                        checked={editing.correctIndex === i}
                        onChange={() => setEditing({ ...editing, correctIndex: i })}
                        className="h-4 w-4 accent-primary"
                      />
                      <input
                        value={opt}
                        onChange={(e) => {
                          const opts = [...safeOptions(editing.options)];
                          opts[i] = e.target.value;
                          setEditing({ ...editing, options: opts });
                        }}
                        placeholder={`Option ${i + 1}`}
                        className="h-9 flex-1 rounded-lg border border-input bg-surface px-2 text-sm outline-none transition-colors focus:border-primary/50"
                      />
                    </label>
                  ))}
                </div>

                <textarea
                  value={editing.explanation ?? ""}
                  onChange={(e) => setEditing({ ...editing, explanation: e.target.value })}
                  placeholder="Explanation (optional)"
                  rows={4}
                  className="w-full rounded-2xl border border-input bg-surface p-3 text-sm outline-none transition-colors focus:border-primary/50"
                />
              </div>
              <div className="flex justify-end gap-2 border-t border-border/70 px-6 py-4">
                <button type="button" onClick={() => setEditing(null)} className="rounded-xl border border-border px-4 py-2 text-sm hover:bg-surface">Cancel</button>
                <button type="button" onClick={save} className="rounded-xl bg-gradient-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-glow">Save</button>
              </div>
            </>
          )}
          {editing && editBooting && (
            <div className="flex h-64 items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Opening editor...
            </div>
          )}
        </DialogContent>
      </Dialog>

      <PremiumConfirmDialog
        open={Boolean(deleteTargetId)}
        title="Delete MCQ Question"
        description="This question will be permanently removed from the bank. This action cannot be undone."
        confirmLabel="Delete Question"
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

