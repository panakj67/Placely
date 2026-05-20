import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@/lib/reactStartShim";
import {
  adminListMockTests,
  adminUpsertMockTest,
  adminDeleteMockTest,
  adminListMcqBank,
  adminGetMockAssignments,
  adminAssignMockQuestions,
  adminListProblems,
  adminGetMockCodeAssignments,
  adminAssignMockCodeProblems,
} from "@/server/admin.functions";
import { Plus, Pencil, Trash2, X, Loader2, ListChecks, FileCode2, Sparkles, Layers3, Trophy, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { PremiumConfirmDialog } from "@/components/admin/PremiumConfirmDialog";

export const Route = createFileRoute("/admin/mocks")({
  component: AdminMocks,
});

type Section = { key: string; name: string; duration_minutes: number; question_count?: number };
type Mock = {
  id: string; slug: string; name: string; company: string; description: string | null;
  duration_minutes: number; badge: string | null; is_premium: boolean; sections: Section[];
};

type CodeProblem = {
  id: string;
  slug: string;
  title: string;
  topic: string;
  difficulty: "Easy" | "Medium" | "Hard";
  description: string | null;
  constraintsText: string | null;
  starterCode: Record<string, string>;
  examples: Array<{ input?: string; output?: string; explanation?: string | null }>;
};

const toSections = (value: unknown): Section[] => {
  if (Array.isArray(value)) return value as Section[];
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? (parsed as Section[]) : [];
    } catch {
      return [];
    }
  }
  return [];
};

function AdminMocks() {
  const list = useServerFn(adminListMockTests);
  const upsert = useServerFn(adminUpsertMockTest);
  const del = useServerFn(adminDeleteMockTest);
  const listMcqBank = useServerFn(adminListMcqBank);
  const getAssignments = useServerFn(adminGetMockAssignments);
  const assignQuestions = useServerFn(adminAssignMockQuestions);
  const listProblems = useServerFn(adminListProblems);
  const getCodeAssignments = useServerFn(adminGetMockCodeAssignments);
  const assignCodeProblems = useServerFn(adminAssignMockCodeProblems);
  const [items, setItems] = useState<Mock[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Mock> | null>(null);
  const [assigningMock, setAssigningMock] = useState<Mock | null>(null);
  const [assigningCodeMock, setAssigningCodeMock] = useState<Mock | null>(null);
  const [bankLoading, setBankLoading] = useState(false);
  const [codeBankLoading, setCodeBankLoading] = useState(false);
  const [savingAssignments, setSavingAssignments] = useState(false);
  const [savingCodeAssignments, setSavingCodeAssignments] = useState(false);
  const [bank, setBank] = useState<any[]>([]);
  const [codeBank, setCodeBank] = useState<CodeProblem[]>([]);
  const [sectionKey, setSectionKey] = useState<string>("");
  const [codeSectionKey, setCodeSectionKey] = useState<string>("");
  const [selectedBySection, setSelectedBySection] = useState<Record<string, string[]>>({});
  const [selectedCodeBySection, setSelectedCodeBySection] = useState<Record<string, string[]>>({});
  const [codeDurationBySection, setCodeDurationBySection] = useState<Record<string, Record<string, number>>>({});
  const [search, setSearch] = useState("");
  const [codeSearch, setCodeSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [difficulty, setDifficulty] = useState("All");
  const [topic, setTopic] = useState("All");
  const [codeDifficulty, setCodeDifficulty] = useState("All");
  const [codeTopic, setCodeTopic] = useState("All");
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const editingSections = toSections(editing?.sections);
  const editingTotalDuration = editingSections.reduce((sum, s) => sum + (Number.isFinite(Number(s.duration_minutes)) ? Number(s.duration_minutes) : 0), 0);

  const reload = () => {
    setLoading(true);
    list()
      .then((r) => {
        const normalized = ((r.tests ?? []) as any[]).map((m) => ({
          ...m,
          id: String(m?.id ?? m?._id ?? ""),
          slug: String(m?.slug ?? ""),
          name: String(m?.name ?? ""),
          company: String(m?.company ?? ""),
          description: m?.description ?? null,
          duration_minutes: Number(m?.duration_minutes ?? m?.durationMinutes ?? 0),
          badge: m?.badge ?? null,
          is_premium: Boolean(m?.is_premium ?? m?.premium ?? false),
          sections: toSections(m.sections),
        }));
        setItems(normalized as Mock[]);
      })
      .finally(() => setLoading(false));
  };
  useEffect(() => { reload(); /* eslint-disable-next-line */ }, []);

  const save = async () => {
    if (!editing) return;
    const slug = String(editing.slug ?? "").trim();
    const name = String(editing.name ?? "").trim();
    const company = String(editing.company ?? "").trim();
    const description = String(editing.description ?? "").trim();
    if (!name) return void toast.error("Mock test name is required.");
    if (!company) return void toast.error("Company name is required.");
    if (!slug) return void toast.error("Slug is required.");
    if (!description) return void toast.error("Description is required.");
    if (!editingSections.length) return void toast.error("At least one section is required.");
    if (editingSections.some((s) => !String(s.key ?? "").trim() || !String(s.name ?? "").trim())) {
      return void toast.error("Each section must have key and name.");
    }
    if (editingSections.some((s) => !Number.isFinite(Number(s.duration_minutes)) || Number(s.duration_minutes) <= 0)) {
      return void toast.error("Section duration must be greater than 0.");
    }
    if (new Set(editingSections.map((s) => String(s.key).trim().toLowerCase())).size !== editingSections.length) {
      return void toast.error("Section keys must be unique.");
    }
    try {
      await upsert({ data: {
        id: editing.id,
        slug,
        name,
        company,
        description,
        duration_minutes: editingTotalDuration,
        badge: editing.badge ?? null,
        is_premium: editing.is_premium ?? false,
        sections: editingSections.map((s) => ({
          ...s,
          key: String(s.key).trim(),
          name: String(s.name).trim(),
          duration_minutes: Number(s.duration_minutes),
        })),
      }});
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

  const openAssignment = async (mock: Mock) => {
    if (!mock?.id) {
      toast.error("Invalid mock id. Please reload and try again.");
      return;
    }
    const sections = toSections(mock.sections);
    setAssigningMock(mock);
    setSectionKey(sections[0]?.key ?? "");
    setBankLoading(true);
    try {
      const [bankRes, assignRes] = await Promise.all([
        listMcqBank({ data: {} as any }),
        getAssignments({ data: { testId: mock.id } as any }),
      ]);
      setBank(((bankRes.questions ?? []) as any[]).map((q) => ({
        ...q,
        id: String(q?.id ?? q?._id ?? ""),
      })));

      const map: Record<string, string[]> = {};
      const rows = (assignRes.assignments ?? []) as Array<{ section: string; question_id?: string; questionId?: string }>;
      for (const row of rows) {
        if (!map[row.section]) map[row.section] = [];
        map[row.section].push(String(row.question_id ?? row.questionId ?? ""));
      }
      setSelectedBySection(map);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load question bank");
    } finally {
      setBankLoading(false);
    }
  };

  const openCodeAssignment = async (mock: Mock) => {
    if (!mock?.id) {
      toast.error("Invalid mock id. Please reload and try again.");
      return;
    }
    const sections = toSections(mock.sections);
    setAssigningCodeMock(mock);
    setCodeSectionKey(sections[0]?.key ?? "");
    setCodeBankLoading(true);
    try {
      const [bankRes, assignRes] = await Promise.all([
        listProblems({ data: {} as any }),
        getCodeAssignments({ data: { testId: mock.id } as any }),
      ]);
      setCodeBank(((bankRes.problems ?? []) as any[]).map((p) => ({
        id: String(p?.id ?? p?._id ?? ""),
        slug: String(p?.slug ?? ""),
        title: String(p?.title ?? ""),
        topic: String(p?.topic ?? ""),
        difficulty: (p?.difficulty ?? "Medium") as "Easy" | "Medium" | "Hard",
        description: p?.description ?? null,
        constraintsText: p?.constraintsText ?? p?.constraints ?? null,
        starterCode: (p?.starterCode ?? p?.starter_code ?? {}) as Record<string, string>,
        examples: Array.isArray(p?.examples) ? p.examples : [],
      })));

      const map: Record<string, string[]> = {};
      const durationMap: Record<string, Record<string, number>> = {};
      const rows = (assignRes.assignments ?? []) as Array<{ section: string; problem_id?: string; problemId?: string }>;
      for (const row of rows) {
        if (!map[row.section]) map[row.section] = [];
        if (!durationMap[row.section]) durationMap[row.section] = {};
        const pid = String((row as any).problem_id ?? (row as any).problemId ?? "");
        map[row.section].push(pid);
        durationMap[row.section][pid] = Number((row as any).durationMinutes ?? (row as any).duration_minutes ?? 30) || 30;
      }
      setSelectedCodeBySection(map);
      setCodeDurationBySection(durationMap);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load code bank");
    } finally {
      setCodeBankLoading(false);
    }
  };

  const toggleQuestion = (questionId: string) => {
    if (!sectionKey) return;
    const current = selectedBySection[sectionKey] ?? [];
    const exists = current.includes(questionId);
    const next = exists ? current.filter((id) => id !== questionId) : [...current, questionId];
    setSelectedBySection({ ...selectedBySection, [sectionKey]: next });
  };

  const saveAssignments = async () => {
    if (!assigningMock) return;
    if (!assigningMock.id) {
      toast.error("Invalid mock id. Please reload and try again.");
      return;
    }
    setSavingAssignments(true);
    try {
      const assignments = toSections(assigningMock.sections).map((s) => ({
        section: s.key,
        questionIds: (selectedBySection[s.key] ?? []).filter(Boolean),
      }));
      const result = (await assignQuestions({ data: { testId: assigningMock.id, assignments } as any })) as { count?: number; skipped?: number };
      if (!result?.count) {
        throw new Error("No valid questions were saved. Please select questions from the bank and try again.");
      }
      toast.success("Questions assigned to mock test");
      setAssigningMock(null);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to save assignments");
    } finally {
      setSavingAssignments(false);
    }
  };

  const toggleCodeProblem = (problemId: string) => {
    if (!codeSectionKey) return;
    const current = selectedCodeBySection[codeSectionKey] ?? [];
    const exists = current.includes(problemId);
    const next = exists ? current.filter((id) => id !== problemId) : [...current, problemId];
    setSelectedCodeBySection({ ...selectedCodeBySection, [codeSectionKey]: next });

    const currentDurations = codeDurationBySection[codeSectionKey] ?? {};
    const nextDurations = { ...currentDurations };
    if (exists) {
      delete nextDurations[problemId];
    } else {
      nextDurations[problemId] = 30;
    }
    setCodeDurationBySection({ ...codeDurationBySection, [codeSectionKey]: nextDurations });
  };

  const setCodeProblemDuration = (section: string, problemId: string, minutes: number) => {
    const normalized = Math.max(1, Number.isFinite(minutes) ? minutes : 30);
    const sectionDurations = codeDurationBySection[section] ?? {};
    setCodeDurationBySection({
      ...codeDurationBySection,
      [section]: {
        ...sectionDurations,
        [problemId]: normalized,
      },
    });
  };

  const saveCodeAssignments = async () => {
    if (!assigningCodeMock) return;
    if (!assigningCodeMock.id) {
      toast.error("Invalid mock id. Please reload and try again.");
      return;
    }
    setSavingCodeAssignments(true);
    try {
      const assignments = toSections(assigningCodeMock.sections).map((s) => ({
        section: s.key,
        problems: (selectedCodeBySection[s.key] ?? [])
          .filter(Boolean)
          .map((problemId) => ({
            problemId,
            durationMinutes: Math.max(1, Number(codeDurationBySection[s.key]?.[problemId] ?? 30) || 30),
          })),
      }));
      const result = (await assignCodeProblems({ data: { testId: assigningCodeMock.id, assignments } as any })) as { count?: number; skipped?: number };
      if (!result?.count) {
        throw new Error("No valid code problems were saved. Please select problems from the DSA bank and try again.");
      }
      toast.success("Coding problems assigned to mock test");
      setAssigningCodeMock(null);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to save coding assignments");
    } finally {
      setSavingCodeAssignments(false);
    }
  };

  const categories = Array.from(new Set((bank ?? []).map((q) => String(q.category ?? "")).filter(Boolean)));
  const topics = Array.from(
    new Set(
      (bank ?? [])
        .filter((q) => category === "All" || String(q.category ?? "") === category)
        .map((q) => String(q.topic ?? "").trim())
        .filter(Boolean),
    ),
  );
  const codeTopics = Array.from(new Set((codeBank ?? []).map((p) => String(p.topic ?? "").trim()).filter(Boolean)));
  const filteredBank = (bank ?? []).filter((q) => {
    if (category !== "All" && q.category !== category) return false;
    if (difficulty !== "All" && q.difficulty !== difficulty) return false;
    if (topic !== "All" && String(q.topic ?? "General") !== topic) return false;
    if (search.trim() && !String(q.question ?? "").toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });
  const selectedCount = (selectedBySection[sectionKey] ?? []).length;
  const statsCards = [
    { label: "Mock Tests", value: items.length, hint: "Published mocks", icon: FileCode2, accent: "from-primary/20 to-primary-glow/5" },
    { label: "Sections", value: items.reduce((sum, m) => sum + toSections(m.sections).length, 0), hint: "Total sections", icon: Layers3, accent: "from-warning/20 to-warning/5" },
    { label: "Premium", value: items.filter((m) => m.is_premium).length, hint: "Premium tests", icon: Trophy, accent: "from-success/20 to-success/5" },
    { label: "Visible", value: items.length, hint: "Current view", icon: Sparkles, accent: "from-destructive/20 to-destructive/5" },
  ];

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-4xl border border-primary/25 bg-linear-to-br from-primary/20 via-primary-glow/10 to-transparent p-6 shadow-elevated sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-primary/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 left-0 h-44 w-44 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-primary">
              <Sparkles className="h-3.5 w-3.5" /> Test Studio
            </div>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Admin Mock Tests</h1>
            <p className="mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
              Manage mock assessments, assign MCQs and coding problems, and present a cleaner, more premium control experience.
            </p>
          </div>
          <button onClick={() => setEditing({ slug: "", name: "", company: "", duration_minutes: 20, sections: [{ key: "quant", name: "Quant", duration_minutes: 20 }] })}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-[1.02]">
            <Plus className="h-4 w-4" /> New mock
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
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-primary">Mock Library</p>
              <h2 className="mt-1 text-base font-semibold">Published Tests</h2>
            </div>
            <div className="rounded-2xl border border-border/70 bg-background/80 px-3 py-2 text-xs text-muted-foreground">
              Showing <span className="font-semibold text-foreground">{items.length}</span> tests
            </div>
          </div>
        </div>

        {loading ? <div className="flex justify-center p-10 text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin" /></div> : (
          <div className="overflow-x-auto">
            <table className="min-w-160 w-full border-separate border-spacing-0 text-sm">
              <thead className="bg-surface/70 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                <tr>
                  <th className="px-5 py-4 text-left font-medium">Mock</th>
                  <th className="px-5 py-4 text-left font-medium">Company</th>
                  <th className="px-5 py-4 text-left font-medium">Sections</th>
                  <th className="px-5 py-4 text-left font-medium">Duration</th>
                  <th className="px-5 py-4 text-left font-medium">Access</th>
                  <th className="px-5 py-4 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((m, index) => {
                  const totalDuration = toSections(m.sections).reduce((sum, s) => sum + (Number(s.duration_minutes) || 0), 0);
                  const sectionCount = toSections(m.sections).length;
                  return (
                    <tr key={m.id} className="border-t border-border/60 transition-colors hover:bg-primary/5">
                      <td className="px-5 py-4">
                        <div className="flex items-start gap-3">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl border border-border/60 bg-surface text-xs font-semibold text-primary">
                            {String(index + 1).padStart(2, "0")}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-foreground">{m.name}</p>
                            <p className="mt-1 text-[11px] text-muted-foreground">{m.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-muted-foreground">{m.company}</td>
                      <td className="px-5 py-4 text-muted-foreground">{sectionCount} sections</td>
                      <td className="px-5 py-4 text-muted-foreground">{totalDuration} mins</td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-medium ${m.is_premium ? "border-warning/40 bg-warning/15 text-warning" : "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"}`}>
                          {m.is_premium ? "Premium" : "Open"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button onClick={() => setEditing(m)} className="rounded-xl border border-border bg-background px-3 py-2 text-xs font-medium transition hover:border-primary/35 hover:bg-primary/5"><Pencil className="h-3.5 w-3.5" /></button>
                          <button onClick={() => openAssignment(m)} className="rounded-xl border border-border bg-background px-3 py-2 text-xs font-medium transition hover:border-primary/35 hover:bg-primary/5" title="Manage questions"><ListChecks className="h-3.5 w-3.5" /></button>
                          <button onClick={() => openCodeAssignment(m)} className="rounded-xl border border-border bg-background px-3 py-2 text-xs font-medium transition hover:border-primary/35 hover:bg-primary/5" title="Manage coding problems"><FileCode2 className="h-3.5 w-3.5" /></button>
                          <button onClick={() => setDeleteTargetId(m.id)} className="rounded-xl border border-destructive/40 bg-destructive/5 px-3 py-2 text-xs font-medium text-destructive transition hover:bg-destructive/10"><Trash2 className="h-3.5 w-3.5" /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {items.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <div className="mx-auto max-w-sm rounded-2xl border border-dashed border-border/70 bg-surface/60 p-6">
                        <FileCode2 className="mx-auto h-10 w-10 text-primary/70" />
                        <p className="mt-3 text-sm font-semibold text-foreground">No mock tests yet</p>
                        <p className="mt-1 text-sm text-muted-foreground">Create a test to start assigning MCQ and coding sections.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-4xl border border-border bg-card p-6 shadow-elevated">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">{editing.id ? "Edit Mock" : "New Mock"}</h3>
              <button onClick={() => setEditing(null)}><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <label className="space-y-1">
                  <p className="text-xs font-medium">Mock Test Name</p>
                  <p className="text-[11px] text-muted-foreground">Shown to students in the test list.</p>
                  <input value={editing.name ?? ""} onChange={(e) => setEditing({ ...editing, name: e.target.value })} placeholder="e.g. TCS NQT 2025" className="h-9 w-full rounded-md border border-input bg-surface px-2 text-sm" />
                </label>
                <label className="space-y-1">
                  <p className="text-xs font-medium">Company Name</p>
                  <p className="text-[11px] text-muted-foreground">Company or exam brand for this mock.</p>
                  <input value={editing.company ?? ""} onChange={(e) => setEditing({ ...editing, company: e.target.value })} placeholder="e.g. TCS" className="h-9 w-full rounded-md border border-input bg-surface px-2 text-sm" />
                </label>
                <label className="space-y-1">
                  <p className="text-xs font-medium">Slug</p>
                  <p className="text-[11px] text-muted-foreground">Unique URL key, use lowercase and hyphens.</p>
                  <input value={editing.slug ?? ""} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} placeholder="e.g. tcs-nqt-2025" className="h-9 w-full rounded-md border border-input bg-surface px-2 text-sm" />
                </label>
                <div className="space-y-1">
                  <p className="text-xs font-medium">Total Duration (auto)</p>
                  <p className="text-[11px] text-muted-foreground">Calculated as sum of all section durations.</p>
                  <div className="inline-flex h-9 w-full items-center rounded-md border border-input bg-surface px-2 text-sm">
                    {editingTotalDuration} minutes
                  </div>
                </div>
                <label className="space-y-1">
                  <p className="text-xs font-medium">Badge (optional)</p>
                  <p className="text-[11px] text-muted-foreground">Short highlight text like Popular or New.</p>
                  <input value={editing.badge ?? ""} onChange={(e) => setEditing({ ...editing, badge: e.target.value })} placeholder="e.g. Popular" className="h-9 w-full rounded-md border border-input bg-surface px-2 text-sm" />
                </label>
                <label className="space-y-1">
                  <p className="text-xs font-medium">Access Type</p>
                  <p className="text-[11px] text-muted-foreground">Enable if only premium users should access this test.</p>
                  <span className="inline-flex h-9 items-center gap-2 rounded-md border border-input bg-surface px-2 text-xs">
                    <input type="checkbox" checked={editing.is_premium ?? false} onChange={(e) => setEditing({ ...editing, is_premium: e.target.checked })} />
                    Premium Only
                  </span>
                </label>
              </div>
              <label className="space-y-1">
                <p className="text-xs font-medium">Description</p>
                <p className="text-[11px] text-muted-foreground">Short summary of who this mock is for and what it covers.</p>
                <textarea value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} placeholder="e.g. Covers Quant, Logical, and Verbal sections for campus placement prep." rows={2} className="w-full rounded-md border border-input bg-surface p-2 text-sm" />
              </label>
              <div>
                <p className="mb-2 text-xs font-medium">Sections</p>
                <p className="mb-2 text-[11px] text-muted-foreground">Each section controls question group and section timer.</p>
                {editingSections.map((s, i) => (
                  <div key={i} className="mb-2 grid grid-cols-[1fr_1fr_100px_30px] gap-1">
                    <input value={s.key} onChange={(e) => { const arr = [...editingSections]; arr[i] = { ...arr[i], key: e.target.value }; setEditing({ ...editing, sections: arr }); }} placeholder="section key (e.g. quant)" className="h-8 rounded border border-input bg-surface px-2 text-xs" />
                    <input value={s.name} onChange={(e) => { const arr = [...editingSections]; arr[i] = { ...arr[i], name: e.target.value }; setEditing({ ...editing, sections: arr }); }} placeholder="section name (e.g. Quant)" className="h-8 rounded border border-input bg-surface px-2 text-xs" />
                    <input type="number" value={s.duration_minutes} onChange={(e) => { const arr = [...editingSections]; arr[i] = { ...arr[i], duration_minutes: parseInt(e.target.value, 10) }; setEditing({ ...editing, sections: arr }); }} placeholder="mins" className="h-8 rounded border border-input bg-surface px-2 text-xs" />
                    <button onClick={() => { const arr = [...editingSections]; arr.splice(i, 1); setEditing({ ...editing, sections: arr }); }} className="text-destructive"><X className="h-3 w-3" /></button>
                  </div>
                ))}
                <button onClick={() => setEditing({ ...editing, sections: [...editingSections, { key: "", name: "", duration_minutes: 20 }] })}
                  className="text-xs text-primary">+ Add section</button>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setEditing(null)} className="rounded-md border border-border px-4 py-2 text-sm">Cancel</button>
              <button onClick={save} className="rounded-md bg-gradient-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-glow">Save</button>
            </div>
          </div>
        </div>
      )}

      {assigningMock && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4">
          <div className="w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-4xl border border-border bg-card p-6 shadow-elevated">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-primary">Assignment</p>
                <h3 className="mt-1 text-lg font-semibold">Manage Questions</h3>
                <p className="text-xs text-muted-foreground">{assigningMock.name} ({assigningMock.company})</p>
              </div>
              <button onClick={() => setAssigningMock(null)}><X className="h-4 w-4" /></button>
            </div>

            {bankLoading ? (
              <div className="flex justify-center p-10"><Loader2 className="h-4 w-4 animate-spin" /></div>
            ) : (
              <div className="space-y-4">
                <div className="grid gap-2 md:grid-cols-5">
                  <select value={sectionKey} onChange={(e) => setSectionKey(e.target.value)} className="h-9 rounded-md border border-input bg-surface px-2 text-sm">
                    {toSections(assigningMock.sections).map((s) => (
                      <option key={s.key} value={s.key}>{s.name} ({s.key})</option>
                    ))}
                  </select>
                  <select value={category} onChange={(e) => setCategory(e.target.value)} className="h-9 rounded-md border border-input bg-surface px-2 text-sm">
                    <option value="All">All categories</option>
                    {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="h-9 rounded-md border border-input bg-surface px-2 text-sm">
                    <option value="All">All difficulties</option>
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                  <select value={topic} onChange={(e) => setTopic(e.target.value)} className="h-9 rounded-md border border-input bg-surface px-2 text-sm">
                    <option value="All">All topics</option>
                    {topics.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search question text" className="h-9 rounded-md border border-input bg-surface px-2 text-sm" />
                </div>

                <p className="text-xs text-muted-foreground">Selected in current section: {selectedCount}</p>
                <div className="flex flex-wrap gap-2">
                  {toSections(assigningMock.sections).map((s) => (
                    <span key={s.key} className="rounded-md border border-border bg-surface px-2 py-1 text-[11px] text-muted-foreground">
                      {s.name}: {(selectedBySection[s.key] ?? []).length} selected
                    </span>
                  ))}
                </div>

                <div className="max-h-[52vh] overflow-y-auto rounded-xl border border-border">
                  {filteredBank.map((q) => {
                    const checked = (selectedBySection[sectionKey] ?? []).includes(q.id);
                    return (
                      <label key={q.id} className="flex cursor-pointer items-start gap-3 border-b border-border p-3 last:border-b-0 hover:bg-muted/40">
                        <input type="checkbox" checked={checked} onChange={() => toggleQuestion(q.id)} className="mt-1" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium">{q.question}</p>
                          <p className="text-[11px] text-muted-foreground">{q.category} · {q.topic || "General"} · {q.difficulty}</p>
                        </div>
                      </label>
                    );
                  })}
                  {filteredBank.length === 0 && <p className="p-6 text-center text-sm text-muted-foreground">No questions match filters.</p>}
                </div>
              </div>
            )}

            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setAssigningMock(null)} className="rounded-md border border-border px-4 py-2 text-sm">Cancel</button>
              <button disabled={savingAssignments} onClick={saveAssignments} className="rounded-md bg-gradient-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-glow disabled:opacity-70">
                {savingAssignments ? "Saving..." : "Save assignments"}
              </button>
            </div>
          </div>
        </div>
      )}

      {assigningCodeMock && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4">
          <div className="w-full max-w-6xl max-h-[92vh] overflow-y-auto rounded-4xl border border-border bg-card p-6 shadow-elevated">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-primary">Assignment</p>
                <h3 className="mt-1 text-lg font-semibold">Manage Coding Problems</h3>
                <p className="text-xs text-muted-foreground">{assigningCodeMock.name} ({assigningCodeMock.company})</p>
              </div>
              <button onClick={() => setAssigningCodeMock(null)}><X className="h-4 w-4" /></button>
            </div>

            {codeBankLoading ? (
              <div className="flex justify-center p-10"><Loader2 className="h-4 w-4 animate-spin" /></div>
            ) : (
              <div className="space-y-4">
                <div className="grid gap-2 md:grid-cols-5">
                  <select value={codeSectionKey} onChange={(e) => setCodeSectionKey(e.target.value)} className="h-9 rounded-md border border-input bg-surface px-2 text-sm">
                    {toSections(assigningCodeMock.sections).map((s) => (
                      <option key={s.key} value={s.key}>{s.name} ({s.key})</option>
                    ))}
                  </select>
                  <select value={codeDifficulty} onChange={(e) => setCodeDifficulty(e.target.value)} className="h-9 rounded-md border border-input bg-surface px-2 text-sm">
                    <option value="All">All difficulties</option>
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                  <select value={codeTopic} onChange={(e) => setCodeTopic(e.target.value)} className="h-9 rounded-md border border-input bg-surface px-2 text-sm">
                    <option value="All">All topics</option>
                    {codeTopics.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                  <input value={codeSearch} onChange={(e) => setCodeSearch(e.target.value)} placeholder="Search coding problems" className="h-9 rounded-md border border-input bg-surface px-2 text-sm md:col-span-2" />
                </div>

                <div className="flex flex-wrap gap-2">
                  {toSections(assigningCodeMock.sections).map((s) => (
                    <span key={s.key} className="rounded-md border border-border bg-surface px-2 py-1 text-[11px] text-muted-foreground">
                      {s.name}: {(selectedCodeBySection[s.key] ?? []).length} selected
                    </span>
                  ))}
                </div>

                <div className="max-h-[52vh] overflow-y-auto rounded-xl border border-border p-1">
                  <div className="grid gap-3 lg:grid-cols-2">
                    {codeBank
                      .filter((p) => (codeDifficulty === "All" || p.difficulty === codeDifficulty))
                      .filter((p) => (codeTopic === "All" || String(p.topic ?? "General") === codeTopic))
                      .filter((p) => !codeSearch.trim() || `${p.title} ${p.slug} ${p.topic} ${p.description ?? ""}`.toLowerCase().includes(codeSearch.toLowerCase()))
                      .map((p) => {
                        const checked = (selectedCodeBySection[codeSectionKey] ?? []).includes(p.id);
                        const minutes = Number(codeDurationBySection[codeSectionKey]?.[p.id] ?? 30) || 30;
                        const starter = p.starterCode?.["C++"] || p.starterCode?.["Python"] || p.starterCode?.["Java"] || p.starterCode?.["JavaScript"] || "";
                        return (
                          <button
                            key={p.id}
                            onClick={() => toggleCodeProblem(p.id)}
                            className={`group rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-elevated ${checked ? "border-primary/40 bg-primary/5" : "border-border bg-surface/70 hover:border-primary/20"}`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="text-sm font-semibold">{p.title}</p>
                                <p className="mt-0.5 text-[11px] uppercase tracking-wider text-muted-foreground">{p.topic} · {p.difficulty}</p>
                              </div>
                              <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${checked ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>
                                {checked ? "Selected" : "Add"}
                              </span>
                            </div>
                            <p className="mt-3 line-clamp-3 text-xs leading-5 text-muted-foreground whitespace-pre-wrap">{p.description}</p>
                            {p.constraintsText && <p className="mt-2 line-clamp-2 text-[11px] text-muted-foreground/80">{p.constraintsText}</p>}
                            {starter && (
                              <pre className="mt-3 overflow-hidden rounded-xl border border-border bg-background/80 p-3 font-mono text-[10px] text-foreground/80">{starter.slice(0, 220)}{starter.length > 220 ? "…" : ""}</pre>
                            )}
                            {checked && (
                              <div className="mt-3 flex items-center gap-2 text-xs" onClick={(e) => e.stopPropagation()}>
                                <label className="text-muted-foreground">Timer (minutes)</label>
                                <input
                                  type="number"
                                  min={1}
                                  value={minutes}
                                  onChange={(e) => setCodeProblemDuration(codeSectionKey, p.id, parseInt(e.target.value, 10))}
                                  className="h-8 w-24 rounded border border-input bg-card px-2 text-xs"
                                />
                              </div>
                            )}
                          </button>
                        );
                      })}
                    {codeBank.length === 0 && <p className="col-span-full p-6 text-center text-sm text-muted-foreground">No coding problems available.</p>}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setAssigningCodeMock(null)} className="rounded-md border border-border px-4 py-2 text-sm">Cancel</button>
              <button disabled={savingCodeAssignments} onClick={saveCodeAssignments} className="rounded-md bg-gradient-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-glow disabled:opacity-70">
                {savingCodeAssignments ? "Saving..." : "Save coding problems"}
              </button>
            </div>
          </div>
        </div>
      )}

      <PremiumConfirmDialog
        open={Boolean(deleteTargetId)}
        title="Delete Mock Test"
        description="This mock test and its assignments will be permanently deleted. This action cannot be undone."
        confirmLabel="Delete Mock Test"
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

