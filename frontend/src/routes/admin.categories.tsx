import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@/lib/reactStartShim";
import {
  adminListAllCategories, adminUpsertAptitudeCategory, adminDeleteAptitudeCategory,
  adminUpsertAptitudeTopic, adminDeleteAptitudeTopic, adminUpsertDsaTopic, adminDeleteDsaTopic,
} from "@/server/admin.functions";
import { Plus, Trash2, Loader2, FolderTree, Sparkles, Layers3, TreePine, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { PremiumConfirmDialog } from "@/components/admin/PremiumConfirmDialog";

export const Route = createFileRoute("/admin/categories")({ component: AdminCategories });

type Cat = { id: string; name: string; sort_order: number };
type Topic = { id: string; category_id: string; name: string; sort_order: number };

function AdminCategories() {
  const list = useServerFn(adminListAllCategories);
  const upsertCat = useServerFn(adminUpsertAptitudeCategory);
  const delCat = useServerFn(adminDeleteAptitudeCategory);
  const upsertTopic = useServerFn(adminUpsertAptitudeTopic);
  const delTopic = useServerFn(adminDeleteAptitudeTopic);
  const upsertDsa = useServerFn(adminUpsertDsaTopic);
  const delDsa = useServerFn(adminDeleteDsaTopic);

  const [cats, setCats] = useState<Cat[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [dsa, setDsa] = useState<Cat[]>([]);
  const [loading, setLoading] = useState(true);
  const [newCat, setNewCat] = useState("");
  const [newDsa, setNewDsa] = useState("");
  const [newTopic, setNewTopic] = useState<Record<string, string>>({});
  const [confirmState, setConfirmState] = useState<null | { kind: "cat" | "topic" | "dsa"; id: string; title: string; description: string }>(null);

  const statsCards = [
    { label: "Categories", value: cats.length, hint: "Aptitude groups", icon: FolderTree, accent: "from-primary/20 to-primary-glow/5" },
    { label: "Topics", value: topics.length, hint: "Aptitude topics", icon: Layers3, accent: "from-warning/20 to-warning/5" },
    { label: "DSA Topics", value: dsa.length, hint: "Coding taxonomy", icon: TreePine, accent: "from-success/20 to-success/5" },
    { label: "Total Nodes", value: cats.length + topics.length + dsa.length, hint: "Current library", icon: Sparkles, accent: "from-destructive/20 to-destructive/5" },
  ];

  const reload = async () => {
    setLoading(true);
    const r = await list();
    const normalizedCats = (r.aptitudeCategories ?? []).map((c: any) => ({
      id: String(c.id ?? c._id ?? ""),
      name: String(c.name ?? ""),
      sort_order: Number(c.sort_order ?? c.sortOrder ?? 0),
    }));
    const normalizedTopics = (r.aptitudeTopics ?? []).map((t: any) => ({
      id: String(t.id ?? t._id ?? ""),
      category_id: String(t.category_id ?? t.categoryId ?? ""),
      name: String(t.name ?? ""),
      sort_order: Number(t.sort_order ?? t.sortOrder ?? 0),
    }));
    const normalizedDsa = (r.dsaTopics ?? []).map((d: any) => ({
      id: String(d.id ?? d._id ?? ""),
      name: String(d.name ?? ""),
      sort_order: Number(d.sort_order ?? d.sortOrder ?? 0),
    }));

    setCats(normalizedCats as Cat[]);
    setTopics(normalizedTopics as Topic[]);
    setDsa(normalizedDsa as Cat[]);
    setLoading(false);
  };
  useEffect(() => { reload(); /* eslint-disable-next-line */ }, []);

  const addCat = async () => {
    if (!newCat.trim()) {
      toast.error("Category name is required.");
      return;
    }
    if (cats.some((c) => c.name.toLowerCase() === newCat.trim().toLowerCase())) {
      toast.error("Category already exists.");
      return;
    }
    await upsertCat({ data: { name: newCat.trim(), sort_order: cats.length + 1 } });
    setNewCat(""); toast.success("Category added"); reload();
  };
  const addTopic = async (catId: string) => {
    const name = newTopic[catId]?.trim();
    if (!name) {
      toast.error("Topic name is required.");
      return;
    }
    if (topics.some((t) => t.category_id === catId && t.name.toLowerCase() === name.toLowerCase())) {
      toast.error("Topic already exists in this category.");
      return;
    }
    await upsertTopic({ data: { category_id: catId, name, sort_order: 0 } });
    setNewTopic({ ...newTopic, [catId]: "" }); toast.success("Topic added"); reload();
  };
  const addDsa = async () => {
    if (!newDsa.trim()) {
      toast.error("DSA topic name is required.");
      return;
    }
    if (dsa.some((t) => t.name.toLowerCase() === newDsa.trim().toLowerCase())) {
      toast.error("DSA topic already exists.");
      return;
    }
    await upsertDsa({ data: { name: newDsa.trim(), sort_order: dsa.length + 1 } });
    setNewDsa(""); toast.success("DSA topic added"); reload();
  };

  if (loading) return <div className="flex justify-center p-8"><Loader2 className="h-4 w-4 animate-spin" /></div>;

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
            <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Admin Categories</h1>
            <p className="mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
              Organize aptitude and DSA taxonomies in a premium layout with faster creation, clearer hierarchy, and better delete affordances.
            </p>
          </div>
          <div className="rounded-2xl border border-border/70 bg-background/70 px-4 py-3 text-sm text-muted-foreground shadow-sm">
            <span className="font-semibold text-foreground">{cats.length}</span> aptitude groups, <span className="font-semibold text-foreground">{topics.length}</span> topics, <span className="font-semibold text-foreground">{dsa.length}</span> DSA nodes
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

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="overflow-hidden rounded-4xl border border-border/70 bg-card shadow-elevated">
          <div className="border-b border-border/60 bg-surface/70 px-5 py-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-primary">Aptitude Library</p>
                <h2 className="mt-1 text-base font-semibold">Categories and topics</h2>
              </div>
              <div className="rounded-2xl border border-border/70 bg-background/80 px-3 py-2 text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">{cats.length}</span> categories
              </div>
            </div>
          </div>
          <div className="p-5">
            <div className="mb-4 flex gap-2">
              <input value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder="New category (e.g. Verbal)" className="h-11 flex-1 rounded-2xl border border-input bg-surface px-3 text-sm shadow-sm outline-none transition focus:border-primary/40 focus:ring-2 focus:ring-primary/20" />
              <button onClick={addCat} className="inline-flex items-center gap-2 rounded-2xl bg-gradient-primary px-4 text-sm font-medium text-primary-foreground shadow-glow"><Plus className="h-3.5 w-3.5" /> Add</button>
            </div>
            <div className="space-y-3">
              {cats.map((c) => (
                <div key={c.id} className="rounded-3xl border border-border/70 bg-surface/70 p-4 shadow-sm transition hover:border-primary/35">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-sm font-semibold text-foreground">{c.name}</span>
                      <p className="mt-1 text-[11px] text-muted-foreground">Category #{c.sort_order}</p>
                    </div>
                    <button onClick={() => setConfirmState({ kind: "cat", id: c.id, title: "Delete Category", description: `Delete "${c.name}" and all its topics permanently?` })} className="rounded-xl border border-destructive/40 bg-destructive/5 p-2 text-destructive transition hover:bg-destructive/10"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                  <div className="space-y-2">
                    {topics.filter((t) => t.category_id === c.id).map((t) => (
                      <div key={t.id} className="flex items-center justify-between rounded-2xl border border-border bg-card px-3 py-2 text-xs shadow-sm">
                        <span className="text-muted-foreground">{t.name}</span>
                        <button onClick={() => setConfirmState({ kind: "topic", id: t.id, title: "Delete Aptitude Topic", description: `Delete topic "${t.name}" permanently?` })} className="rounded-lg p-1 text-destructive transition hover:bg-destructive/10"><Trash2 className="h-3 w-3" /></button>
                      </div>
                    ))}
                    {topics.filter((t) => t.category_id === c.id).length === 0 && <p className="rounded-2xl border border-dashed border-border/70 px-3 py-3 text-xs text-muted-foreground">No topics yet.</p>}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <input value={newTopic[c.id] ?? ""} onChange={(e) => setNewTopic({ ...newTopic, [c.id]: e.target.value })} placeholder="New topic" className="h-9 flex-1 rounded-xl border border-input bg-card px-3 text-xs outline-none transition focus:border-primary/35 focus:ring-2 focus:ring-primary/15" />
                    <button onClick={() => addTopic(c.id)} className="inline-flex items-center gap-1 rounded-xl border border-primary/20 bg-primary/10 px-3 text-xs font-medium text-primary transition hover:bg-primary/15">Add topic <ChevronRight className="h-3 w-3" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-4xl border border-border/70 bg-card shadow-elevated">
          <div className="border-b border-border/60 bg-surface/70 px-5 py-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-primary">DSA Taxonomy</p>
                <h2 className="mt-1 text-base font-semibold">Topic list</h2>
              </div>
              <div className="rounded-2xl border border-border/70 bg-background/80 px-3 py-2 text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">{dsa.length}</span> topics
              </div>
            </div>
          </div>
          <div className="p-5">
            <div className="mb-4 flex gap-2">
              <input value={newDsa} onChange={(e) => setNewDsa(e.target.value)} placeholder="New DSA topic (e.g. Binary Search)" className="h-11 flex-1 rounded-2xl border border-input bg-surface px-3 text-sm shadow-sm outline-none transition focus:border-primary/40 focus:ring-2 focus:ring-primary/20" />
              <button onClick={addDsa} className="inline-flex items-center gap-2 rounded-2xl bg-gradient-primary px-4 text-sm font-medium text-primary-foreground shadow-glow"><Plus className="h-3.5 w-3.5" /> Add</button>
            </div>
            <div className="space-y-2">
              {dsa.map((t, index) => (
                <div key={t.id} className="flex items-center justify-between rounded-2xl border border-border/70 bg-surface/70 px-4 py-3 shadow-sm transition hover:border-primary/35 hover:bg-primary/5">
                  <div>
                    <p className="text-sm font-medium text-foreground">{t.name}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground">Node #{index + 1}</p>
                  </div>
                  <button onClick={() => setConfirmState({ kind: "dsa", id: t.id, title: "Delete DSA Topic", description: `Delete DSA topic "${t.name}" permanently?` })} className="rounded-xl border border-destructive/40 bg-destructive/5 p-2 text-destructive transition hover:bg-destructive/10"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              ))}
              {dsa.length === 0 && <p className="rounded-2xl border border-dashed border-border/70 px-3 py-3 text-xs text-muted-foreground">No DSA topics yet.</p>}
            </div>
          </div>
        </section>
      </div>

      <PremiumConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title || "Confirm Delete"}
        description={confirmState?.description || "This action cannot be undone."}
        confirmLabel="Delete"
        onCancel={() => setConfirmState(null)}
        onConfirm={async () => {
          if (!confirmState) return;
          if (confirmState.kind === "cat") await delCat({ data: { id: confirmState.id } });
          if (confirmState.kind === "topic") await delTopic({ data: { id: confirmState.id } });
          if (confirmState.kind === "dsa") await delDsa({ data: { id: confirmState.id } });
          setConfirmState(null);
          toast.success("Deleted");
          reload();
        }}
      />
    </div>
  );
}

