import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import liveArenaApi from "@/api/liveArenaApi";
import { useServerFn } from "@/lib/reactStartShim";
import { adminListAllCategories, adminListMcqBank, adminListProblems } from "@/server/admin.functions";
import { PremiumConfirmDialog } from "@/components/admin/PremiumConfirmDialog";
import { Sparkles, Radio, Timer, Trophy, Layers3, FileCheck2, ListChecks, Code2, ChevronRight } from "lucide-react";

export const Route = createFileRoute("/admin/live-arena")({ component: AdminLiveArenaPage });

type Section = { key: string; name: string; type: "mcq" | "coding"; durationMinutes: number };
type LiveTestRow = {
  id: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  difficulty: string;
  topics: string[];
  sections: Section[];
  participants: number;
  status: "upcoming" | "ongoing" | "completed" | "cancelled";
  leaderboardVisibleDuringExam: boolean;
  lockAfterStart: boolean;
};

const defaultSection = [{ key: "quant", name: "Quants", type: "mcq" as const, durationMinutes: 10 }];
const eventStyles: Record<string, { pill: string; dot: string }> = {
  ongoing: { pill: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30", dot: "bg-emerald-400" },
  upcoming: { pill: "bg-sky-500/15 text-sky-300 border-sky-400/30", dot: "bg-sky-400" },
  completed: { pill: "bg-zinc-500/15 text-zinc-300 border-zinc-400/30", dot: "bg-zinc-400" },
};

function toInputDateTime(value: string) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function AdminLiveArenaPage() {
  const fetchMcqBank = useServerFn(adminListMcqBank);
  const fetchDsaBank = useServerFn(adminListProblems);
  const fetchCategories = useServerFn(adminListAllCategories);

  const [tests, setTests] = useState<LiveTestRow[]>([]);
  const [loadingTests, setLoadingTests] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingTestId, setEditingTestId] = useState<string | null>(null);
  const [bootingEditId, setBootingEditId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [difficulty, setDifficulty] = useState("Mixed");
  const [topics, setTopics] = useState("Aptitude,DSA");
  const [pointsPerQuestion, setPointsPerQuestion] = useState(4);
  const [negativeMarking, setNegativeMarking] = useState(1);
  const [leaderboardVisibleDuringExam, setLeaderboardVisibleDuringExam] = useState(true);
  const [randomizeQuestions, setRandomizeQuestions] = useState(true);
  const [sections, setSections] = useState<Section[]>(defaultSection);

  const [mcqBank, setMcqBank] = useState<any[]>([]);
  const [dsaBank, setDsaBank] = useState<any[]>([]);
  const [aptitudeCategories, setAptitudeCategories] = useState<any[]>([]);
  const [aptitudeTopics, setAptitudeTopics] = useState<any[]>([]);
  const [selectedMcqBySection, setSelectedMcqBySection] = useState<Record<string, string[]>>({});
  const [selectedDsaBySection, setSelectedDsaBySection] = useState<Record<string, string[]>>({});

  const [showMcqBank, setShowMcqBank] = useState(false);
  const [showDsaBank, setShowDsaBank] = useState(false);
  const [assignSectionKey, setAssignSectionKey] = useState("");

  const [mcqCategoryFilter, setMcqCategoryFilter] = useState("All");
  const [mcqTopicFilter, setMcqTopicFilter] = useState("All");
  const [mcqDifficultyFilter, setMcqDifficultyFilter] = useState("All");
  const [mcqSearch, setMcqSearch] = useState("");

  const [dsaTopicFilter, setDsaTopicFilter] = useState("All");
  const [dsaDifficultyFilter, setDsaDifficultyFilter] = useState("All");
  const [dsaSearch, setDsaSearch] = useState("");

  const [status, setStatus] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<LiveTestRow | null>(null);

  const loadTests = async () => {
    setLoadingTests(true);
    try {
      const res = await liveArenaApi.listTests();
      setTests((res.data || []) as LiveTestRow[]);
    } finally {
      setLoadingTests(false);
    }
  };

  useEffect(() => {
    loadTests();
  }, []);

  const groupedTests = useMemo(() => ({
    upcoming: tests.filter((t) => t.status === "upcoming"),
    ongoing: tests.filter((t) => t.status === "ongoing"),
    completed: tests.filter((t) => t.status === "completed"),
  }), [tests]);
  const totalDuration = useMemo(() => sections.reduce((s, x) => s + Number(x.durationMinutes || 0), 0), [sections]);
  const totalSelectedMcq = useMemo(() => Object.values(selectedMcqBySection).reduce((s, rows) => s + rows.length, 0), [selectedMcqBySection]);
  const totalSelectedDsa = useMemo(() => Object.values(selectedDsaBySection).reduce((s, rows) => s + rows.length, 0), [selectedDsaBySection]);
  const canSubmit = title.trim() && startTime && endTime && sections.length > 0 && (totalSelectedMcq > 0 || totalSelectedDsa > 0);
  const sectionAssignmentCounts = useMemo(() => {
    const counts: Record<string, { mcq: number; dsa: number }> = {};
    for (const s of sections) {
      const key = String(s.key || "");
      if (!key) continue;
      counts[key] = {
        mcq: (selectedMcqBySection[key] || []).length,
        dsa: (selectedDsaBySection[key] || []).length,
      };
    }
    return counts;
  }, [sections, selectedMcqBySection, selectedDsaBySection]);

  const mcqTopicsForCategory = useMemo(() => {
    if (mcqCategoryFilter === "All") return Array.from(new Set((mcqBank || []).map((q) => String(q.topic || "").trim()).filter(Boolean)));
    const category = aptitudeCategories.find((c) => c.name === mcqCategoryFilter);
    if (!category?._id) return [];
    return aptitudeTopics.filter((t) => String(t.categoryId) === String(category._id)).map((t) => String(t.name || "").trim()).filter(Boolean);
  }, [mcqCategoryFilter, aptitudeCategories, aptitudeTopics, mcqBank]);

  const filteredMcqBank = useMemo(() => (mcqBank || []).filter((q) => {
    if (mcqCategoryFilter !== "All" && String(q.category || "") !== mcqCategoryFilter) return false;
    if (mcqTopicFilter !== "All" && String(q.topic || "General") !== mcqTopicFilter) return false;
    if (mcqDifficultyFilter !== "All" && String(q.difficulty || "") !== mcqDifficultyFilter) return false;
    if (mcqSearch.trim() && !String(q.question || "").toLowerCase().includes(mcqSearch.toLowerCase())) return false;
    return true;
  }), [mcqBank, mcqCategoryFilter, mcqTopicFilter, mcqDifficultyFilter, mcqSearch]);
  const sortedMcqBank = useMemo(() => {
    const selected = new Set(selectedMcqBySection[assignSectionKey] || []);
    return [...filteredMcqBank].sort((a, b) => {
      const aSel = selected.has(String(a.id));
      const bSel = selected.has(String(b.id));
      if (aSel === bSel) return 0;
      return aSel ? -1 : 1;
    });
  }, [filteredMcqBank, selectedMcqBySection, assignSectionKey]);

  const dsaTopics = useMemo(() => Array.from(new Set((dsaBank || []).map((p) => String(p.topic || "").trim()).filter(Boolean))), [dsaBank]);
  const filteredDsaBank = useMemo(() => (dsaBank || []).filter((p) => {
    if (dsaTopicFilter !== "All" && String(p.topic || "General") !== dsaTopicFilter) return false;
    if (dsaDifficultyFilter !== "All" && String(p.difficulty || "") !== dsaDifficultyFilter) return false;
    if (dsaSearch.trim() && !`${p.title} ${p.slug || ""} ${p.description || ""}`.toLowerCase().includes(dsaSearch.toLowerCase())) return false;
    return true;
  }), [dsaBank, dsaTopicFilter, dsaDifficultyFilter, dsaSearch]);
  const sortedDsaBank = useMemo(() => {
    const selected = new Set(selectedDsaBySection[assignSectionKey] || []);
    return [...filteredDsaBank].sort((a, b) => {
      const aSel = selected.has(String(a.id));
      const bSel = selected.has(String(b.id));
      if (aSel === bSel) return 0;
      return aSel ? -1 : 1;
    });
  }, [filteredDsaBank, selectedDsaBySection, assignSectionKey]);

  const statusCards = useMemo(() => ([
    {
      label: "Upcoming",
      value: groupedTests.upcoming.length,
      hint: "Scheduled tests",
      icon: Radio,
      accent: "from-sky-500/20 to-sky-500/5",
      iconClass: "text-sky-400",
    },
    {
      label: "Ongoing",
      value: groupedTests.ongoing.length,
      hint: "Running live now",
      icon: Sparkles,
      accent: "from-emerald-500/20 to-emerald-500/5",
      iconClass: "text-emerald-400",
    },
    {
      label: "Completed",
      value: groupedTests.completed.length,
      hint: "Archived results",
      icon: FileCheck2,
      accent: "from-zinc-500/20 to-zinc-500/5",
      iconClass: "text-zinc-300",
    },
    {
      label: "Assignments",
      value: totalSelectedMcq + totalSelectedDsa,
      hint: "Mapped questions",
      icon: Layers3,
      accent: "from-primary/20 to-primary-glow/5",
      iconClass: "text-primary",
    },
  ]), [groupedTests.completed.length, groupedTests.ongoing.length, groupedTests.upcoming.length, totalSelectedDsa, totalSelectedMcq]);

  const resetForm = () => {
    setEditingTestId(null);
    setTitle("");
    setDescription("");
    setStartTime("");
    setEndTime("");
    setDifficulty("Mixed");
    setTopics("Aptitude,DSA");
    setPointsPerQuestion(4);
    setNegativeMarking(1);
    setLeaderboardVisibleDuringExam(true);
    setRandomizeQuestions(true);
    setSections(defaultSection);
    setSelectedMcqBySection({});
    setSelectedDsaBySection({});
    setStatus("");
  };

  const beginCreate = () => {
    resetForm();
    setShowForm(true);
  };

  const beginEdit = async (test: LiveTestRow) => {
    setBootingEditId(test.id);
    setStatus("Loading selected questions for edit...");
    try {
      const detailRes = await liveArenaApi.getEditData(test.id);
      const selectedMcq = detailRes?.data?.mcqAssignments && typeof detailRes.data.mcqAssignments === "object"
        ? detailRes.data.mcqAssignments
        : {};
      const selectedDsa = detailRes?.data?.dsaAssignments && typeof detailRes.data.dsaAssignments === "object"
        ? detailRes.data.dsaAssignments
        : {};

      setEditingTestId(test.id);
      setTitle(test.title || "");
      setDescription(test.description || "");
      setStartTime(toInputDateTime(test.startTime));
      setEndTime(toInputDateTime(test.endTime));
      setDifficulty(test.difficulty || "Mixed");
      setTopics((test.topics || []).join(","));
      setSections((test.sections && test.sections.length ? test.sections : defaultSection) as Section[]);
      setSelectedMcqBySection(selectedMcq);
      setSelectedDsaBySection(selectedDsa);
      setStatus("Edit loaded with selected questions.");
      setShowForm(true);
    } catch (err: any) {
      setStatus(err?.response?.data?.message || "Failed to load selected questions for edit.");
    } finally {
      setBootingEditId(null);
    }
  };

  const handleDelete = async (test: LiveTestRow) => {
    setStatus("Deleting LIVE test...");
    try {
      await liveArenaApi.deleteLiveTest(test.id);
      setStatus("LIVE test deleted.");
      await loadTests();
      if (editingTestId === test.id) {
        setShowForm(false);
        resetForm();
      }
    } catch (err: any) {
      setStatus(err?.response?.data?.message || "Failed to delete LIVE test.");
    }
  };

  const openMcqBank = async () => {
    if (!mcqBank.length) {
      const res = await fetchMcqBank({ data: {} as any });
      setMcqBank((res.questions || []).map((q: any) => ({ ...q, id: String(q.id || q._id || "") })));
    }
    if (!aptitudeCategories.length) {
      const catRes = await fetchCategories();
      setAptitudeCategories(catRes.aptitudeCategories || []);
      setAptitudeTopics(catRes.aptitudeTopics || []);
    }
    setAssignSectionKey(sections.find((s) => s.type === "mcq")?.key || sections[0]?.key || "");
    setShowMcqBank(true);
  };

  const openDsaBank = async () => {
    if (!dsaBank.length) {
      const res = await fetchDsaBank();
      setDsaBank((res.problems || []).map((p: any) => ({ ...p, id: String(p.id || p._id || "") })));
    }
    setAssignSectionKey(sections.find((s) => s.type === "coding")?.key || sections[0]?.key || "");
    setShowDsaBank(true);
  };

  const toggleMcq = (id: string) => {
    if (!assignSectionKey) return;
    const current = selectedMcqBySection[assignSectionKey] || [];
    const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
    setSelectedMcqBySection((prev) => ({ ...prev, [assignSectionKey]: next }));
  };

  const toggleDsa = (id: string) => {
    if (!assignSectionKey) return;
    const current = selectedDsaBySection[assignSectionKey] || [];
    const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
    setSelectedDsaBySection((prev) => ({ ...prev, [assignSectionKey]: next }));
  };

  const submit = async () => {
    setStatus(editingTestId ? "Updating LIVE test..." : "Creating LIVE test...");
    try {
      const payload = {
        title,
        description,
        startTime,
        endTime,
        durationMinutes: totalDuration,
        difficulty,
        topics: topics.split(",").map((t) => t.trim()).filter(Boolean),
        pointsPerQuestion,
        negativeMarking,
        leaderboardVisibleDuringExam,
        randomizeQuestions,
        sections,
        mcqAssignments: selectedMcqBySection,
        dsaAssignments: selectedDsaBySection,
        questions: [],
      };

      if (editingTestId) {
        await liveArenaApi.updateLiveTest(editingTestId, payload);
        setStatus("LIVE test updated.");
      } else {
        await liveArenaApi.createLiveTest(payload);
        setStatus("LIVE test created.");
      }

      await loadTests();
      setShowForm(false);
      resetForm();
    } catch (err: any) {
      setStatus(err?.response?.data?.message || "Failed to save LIVE test.");
    }
  };

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-4xl border border-primary/25 bg-linear-to-br from-primary/25 via-primary/10 to-transparent p-6 shadow-elevated sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-primary/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 left-0 h-48 w-48 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-primary">
              <Sparkles className="h-3.5 w-3.5" /> Control Center
            </div>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">LIVE Arena Admin</h1>
            <p className="mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">Track events, re-schedule tests, and fine-tune question assignments from a polished command surface.</p>
          </div>
          <button onClick={beginCreate} className="inline-flex items-center gap-2 rounded-2xl bg-gradient-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-[1.02]">
            <Trophy className="h-4 w-4" /> Create New Test
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {statusCards.map((card) => {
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
                <div className={`rounded-2xl border border-border/60 bg-background/70 p-3 ${card.iconClass}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-4xl border border-border/70 bg-card/90 shadow-elevated backdrop-blur">
        <div className="border-b border-border/60 bg-surface/70 px-5 py-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-primary">Operations</p>
              <h2 className="mt-1 text-base font-semibold">Events</h2>
            </div>
            <div className="rounded-2xl border border-border/60 bg-background/70 px-3 py-2 text-right">
              <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Total tests</p>
              <p className="mt-1 text-lg font-semibold text-foreground">{tests.length}</p>
            </div>
          </div>
        </div>
        {loadingTests ? (
          <div className="p-6 text-sm text-muted-foreground">Loading...</div>
        ) : (
          <div className="space-y-6 p-5">
            {[
              { key: "ongoing", title: "Ongoing Events" },
              { key: "upcoming", title: "Upcoming Events" },
              { key: "completed", title: "Completed Events" },
            ].map((section) => (
              <div key={section.key} className="overflow-hidden rounded-3xl border border-border/70 bg-background/30">
                <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className={`h-2.5 w-2.5 rounded-full ${section.key === "ongoing" ? "bg-emerald-400" : section.key === "upcoming" ? "bg-sky-400" : "bg-zinc-400"}`} />
                    <h3 className="text-sm font-semibold text-foreground">{section.title}</h3>
                  </div>
                  <span className="rounded-full border border-border/60 bg-surface px-2.5 py-1 text-[11px] text-muted-foreground">
                    {groupedTests[section.key as keyof typeof groupedTests].length} items
                  </span>
                </div>
                {groupedTests[section.key as keyof typeof groupedTests].length === 0 ? (
                  <div className="px-4 py-8 text-sm text-muted-foreground">No {section.key} events.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-160 w-full border-separate border-spacing-0 text-sm">
                      <thead className="bg-surface/70 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                        <tr>
                          <th className="px-4 py-3 text-left font-medium">Test</th>
                          <th className="px-4 py-3 text-left font-medium">Schedule</th>
                          <th className="px-4 py-3 text-left font-medium">Sections</th>
                          <th className="px-4 py-3 text-left font-medium">Participants</th>
                          <th className="px-4 py-3 text-left font-medium">Status</th>
                          <th className="px-4 py-3 text-right font-medium">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {groupedTests[section.key as keyof typeof groupedTests].map((t) => (
                          <tr key={t.id} className="border-t border-border/60 transition-colors hover:bg-primary/5">
                            <td className="px-4 py-4">
                              <p className="font-medium text-foreground">{t.title}</p>
                              <p className="truncate text-xs text-muted-foreground">{t.description}</p>
                            </td>
                            <td className="px-4 py-4 text-xs text-muted-foreground">
                              <div className="flex items-center gap-2"><Timer className="h-3.5 w-3.5 text-primary" /> {new Date(t.startTime).toLocaleString()}</div>
                              <div className="mt-1 flex items-center gap-2"><ChevronRight className="h-3.5 w-3.5 text-muted-foreground" /> {new Date(t.endTime).toLocaleString()}</div>
                            </td>
                            <td className="px-4 py-4 text-muted-foreground">{t.sections?.length || 0} sections</td>
                            <td className="px-4 py-4 text-muted-foreground">{t.participants || 0} participants</td>
                            <td className="px-4 py-4">
                              <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium ${eventStyles[t.status]?.pill || ""}`}>
                                <span className={`h-1.5 w-1.5 rounded-full ${eventStyles[t.status]?.dot || "bg-zinc-400"}`} />
                                {t.status}
                              </span>
                            </td>
                            <td className="px-4 py-4 text-right">
                              <div className="inline-flex items-center gap-2">
                                <button disabled={bootingEditId === t.id || t.status === "ongoing"} onClick={() => beginEdit(t)} className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium transition hover:bg-muted disabled:opacity-50">{bootingEditId === t.id ? "Loading..." : "Edit"}</button>
                                {t.status === "upcoming" && (
                                  <button onClick={() => setDeleteTarget(t)} className="rounded-lg border border-destructive/40 bg-destructive/5 px-3 py-1.5 text-xs font-medium text-destructive transition hover:bg-destructive/10">Delete</button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {showForm && (
        <>
          <div className="rounded-4xl border border-border/70 bg-card/90 p-6 shadow-elevated backdrop-blur">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold">{editingTestId ? "Edit Test" : "Create New Test"}</h2>
              <button onClick={() => { setShowForm(false); setStatus(""); }} className="rounded-lg border border-border px-3 py-1 text-xs transition hover:bg-muted">Close</button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <input className="rounded-xl border border-border bg-surface px-3 py-2.5 shadow-sm outline-none transition focus:border-primary/50 focus:ring-2 focus:ring-primary/20" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
              <input className="rounded-xl border border-border bg-surface px-3 py-2.5 shadow-sm outline-none transition focus:border-primary/50 focus:ring-2 focus:ring-primary/20" placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
              <input className="rounded-xl border border-border bg-surface px-3 py-2.5 shadow-sm outline-none transition focus:border-primary/50 focus:ring-2 focus:ring-primary/20" type="datetime-local" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
              <input className="rounded-xl border border-border bg-surface px-3 py-2.5 shadow-sm outline-none transition focus:border-primary/50 focus:ring-2 focus:ring-primary/20" type="datetime-local" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
              <select className="rounded-xl border border-border bg-surface px-3 py-2.5 shadow-sm outline-none transition focus:border-primary/50 focus:ring-2 focus:ring-primary/20" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                <option>Mixed</option><option>Easy</option><option>Medium</option><option>Hard</option>
              </select>
              <input className="rounded-xl border border-border bg-surface px-3 py-2.5 shadow-sm outline-none transition focus:border-primary/50 focus:ring-2 focus:ring-primary/20" placeholder="Topics CSV" value={topics} onChange={(e) => setTopics(e.target.value)} />
              <input className="rounded-xl border border-border bg-surface px-3 py-2.5 shadow-sm outline-none transition focus:border-primary/50 focus:ring-2 focus:ring-primary/20" type="number" value={pointsPerQuestion} onChange={(e) => setPointsPerQuestion(Number(e.target.value))} />
              <input className="rounded-xl border border-border bg-surface px-3 py-2.5 shadow-sm outline-none transition focus:border-primary/50 focus:ring-2 focus:ring-primary/20" type="number" value={negativeMarking} onChange={(e) => setNegativeMarking(Number(e.target.value))} />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={leaderboardVisibleDuringExam} onChange={(e) => setLeaderboardVisibleDuringExam(e.target.checked)} /> Show leaderboard during exam</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={randomizeQuestions} onChange={(e) => setRandomizeQuestions(e.target.checked)} /> Randomize questions in each section</label>
            </div>
          </div>

          <div className="rounded-4xl border border-border/70 bg-card/90 p-6 shadow-elevated backdrop-blur">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Sections</h2>
              <button onClick={() => setSections((rows) => [...rows, { key: `section-${rows.length + 1}`, name: `Section ${rows.length + 1}`, type: "mcq", durationMinutes: 10 }])} className="rounded-lg border border-border px-3 py-1 text-sm transition hover:bg-muted">Add Section</button>
            </div>
            <div className="space-y-2">
              {sections.map((s, idx) => (
                <div key={idx} className="grid grid-cols-[1fr_1fr_120px_120px_40px] gap-2 rounded-2xl border border-border/70 bg-background/40 p-3 shadow-sm">
                  <input className="rounded-md border border-border bg-surface px-2 py-1 text-sm" value={s.key} onChange={(e) => setSections((rows) => rows.map((r, i) => i === idx ? { ...r, key: e.target.value } : r))} placeholder="key" />
                  <input className="rounded-md border border-border bg-surface px-2 py-1 text-sm" value={s.name} onChange={(e) => setSections((rows) => rows.map((r, i) => i === idx ? { ...r, name: e.target.value } : r))} placeholder="name" />
                  <select className="rounded-md border border-border bg-surface px-2 py-1 text-sm" value={s.type} onChange={(e) => setSections((rows) => rows.map((r, i) => i === idx ? { ...r, type: e.target.value as "mcq" | "coding" } : r))}>
                    <option value="mcq">MCQ</option>
                    <option value="coding">Coding</option>
                  </select>
                  <input className="rounded-md border border-border bg-surface px-2 py-1 text-sm" type="number" min={1} value={s.durationMinutes} onChange={(e) => setSections((rows) => rows.map((r, i) => i === idx ? { ...r, durationMinutes: Number(e.target.value) } : r))} />
                  <button className="rounded bg-destructive/10 text-destructive transition hover:bg-destructive/20" onClick={() => setSections((rows) => rows.filter((_, i) => i !== idx))}>x</button>
                  <div className="col-span-5 -mt-1 text-xs text-muted-foreground">
                    Assigned: {sectionAssignmentCounts[s.key]?.mcq || 0} MCQ, {sectionAssignmentCounts[s.key]?.dsa || 0} DSA
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Total duration: {totalDuration} mins. Total assigned: {totalSelectedMcq} MCQ, {totalSelectedDsa} DSA.</p>
          </div>

          <div className="rounded-4xl border border-border/70 bg-card/90 p-6 shadow-elevated backdrop-blur">
            <div className="flex items-center gap-2">
              <ListChecks className="h-4 w-4 text-primary" />
              <h2 className="text-lg font-semibold">Question Bank Assignment</h2>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button onClick={openMcqBank} className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2 text-sm transition hover:border-primary/35 hover:bg-primary/5"><ListChecks className="h-4 w-4 text-primary" /> Assign MCQ Bank by Section</button>
              <button onClick={openDsaBank} className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2 text-sm transition hover:border-primary/35 hover:bg-primary/5"><Code2 className="h-4 w-4 text-primary" /> Assign DSA Bank by Section</button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button disabled={!canSubmit} onClick={submit} className="rounded-2xl bg-gradient-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-[1.02] disabled:opacity-40">{editingTestId ? "Save Changes" : "Create LIVE Test"}</button>
            <span className="text-sm text-muted-foreground">{status}</span>
          </div>
        </>
      )}

      {showMcqBank && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4">
          <div className="w-full max-w-5xl rounded-4xl border border-border bg-card p-5 shadow-elevated">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-primary">Assignment</p>
                <h3 className="mt-1 text-lg font-semibold">MCQ Bank (Assign to Section)</h3>
              </div>
              <button onClick={() => setShowMcqBank(false)} className="rounded-md border border-border px-2 py-1 text-xs">Close</button>
            </div>
            <div className="mb-3 grid grid-cols-1 gap-2 md:grid-cols-5">
              <select className="h-9 rounded-md border border-input bg-surface px-2 text-sm" value={assignSectionKey} onChange={(e) => setAssignSectionKey(e.target.value)}>
                {sections.filter((s) => s.type === "mcq").map((s) => <option key={s.key} value={s.key}>{s.name}</option>)}
              </select>
              <select className="h-9 rounded-md border border-input bg-surface px-2 text-sm" value={mcqCategoryFilter} onChange={(e) => { setMcqCategoryFilter(e.target.value); setMcqTopicFilter("All"); }}>
                <option value="All">All Categories</option>
                {aptitudeCategories.map((c) => <option key={String(c._id)} value={String(c.name)}>{c.name}</option>)}
              </select>
              <select className="h-9 rounded-md border border-input bg-surface px-2 text-sm" value={mcqTopicFilter} onChange={(e) => setMcqTopicFilter(e.target.value)}>
                <option value="All">All Topics</option>
                {mcqTopicsForCategory.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <select className="h-9 rounded-md border border-input bg-surface px-2 text-sm" value={mcqDifficultyFilter} onChange={(e) => setMcqDifficultyFilter(e.target.value)}>
                <option value="All">All Difficulties</option><option value="Easy">Easy</option><option value="Medium">Medium</option><option value="Hard">Hard</option>
              </select>
              <input className="h-9 rounded-md border border-input bg-surface px-2 text-sm" placeholder="Search" value={mcqSearch} onChange={(e) => setMcqSearch(e.target.value)} />
            </div>
            <div className="max-h-[65vh] overflow-y-auto rounded-2xl border border-border">
              {sortedMcqBank.map((q) => {
                const checked = (selectedMcqBySection[assignSectionKey] || []).includes(q.id);
                return (
                  <label key={q.id} className="flex cursor-pointer gap-3 border-b border-border p-3 last:border-b-0">
                    <input type="checkbox" checked={checked} onChange={() => toggleMcq(q.id)} />
                    <div><p className="text-sm font-medium">{q.question}</p><p className="text-xs text-muted-foreground">{q.category} · {q.topic || "General"} · {q.difficulty}</p></div>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {showDsaBank && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4">
          <div className="w-full max-w-5xl rounded-4xl border border-border bg-card p-5 shadow-elevated">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-primary">Assignment</p>
                <h3 className="mt-1 text-lg font-semibold">DSA Bank (Assign to Section)</h3>
              </div>
              <button onClick={() => setShowDsaBank(false)} className="rounded-md border border-border px-2 py-1 text-xs">Close</button>
            </div>
            <div className="mb-3 grid grid-cols-1 gap-2 md:grid-cols-4">
              <select className="h-9 rounded-md border border-input bg-surface px-2 text-sm" value={assignSectionKey} onChange={(e) => setAssignSectionKey(e.target.value)}>
                {sections.filter((s) => s.type === "coding").map((s) => <option key={s.key} value={s.key}>{s.name}</option>)}
              </select>
              <select className="h-9 rounded-md border border-input bg-surface px-2 text-sm" value={dsaTopicFilter} onChange={(e) => setDsaTopicFilter(e.target.value)}>
                <option value="All">All Topics</option>{dsaTopics.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <select className="h-9 rounded-md border border-input bg-surface px-2 text-sm" value={dsaDifficultyFilter} onChange={(e) => setDsaDifficultyFilter(e.target.value)}>
                <option value="All">All Difficulties</option><option value="Easy">Easy</option><option value="Medium">Medium</option><option value="Hard">Hard</option>
              </select>
              <input className="h-9 rounded-md border border-input bg-surface px-2 text-sm" placeholder="Search" value={dsaSearch} onChange={(e) => setDsaSearch(e.target.value)} />
            </div>
            <div className="max-h-[65vh] overflow-y-auto rounded-2xl border border-border">
              {sortedDsaBank.map((p) => {
                const checked = (selectedDsaBySection[assignSectionKey] || []).includes(p.id);
                return (
                  <label key={p.id} className="flex cursor-pointer gap-3 border-b border-border p-3 last:border-b-0">
                    <input type="checkbox" checked={checked} onChange={() => toggleDsa(p.id)} />
                    <div><p className="text-sm font-medium">{p.title}</p><p className="text-xs text-muted-foreground">{p.topic || "General"} · {p.difficulty}</p></div>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <PremiumConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete LIVE Test"
        description={deleteTarget ? `Delete upcoming test "${deleteTarget.title}" permanently? This cannot be undone.` : "This action cannot be undone."}
        confirmLabel="Delete LIVE Test"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await handleDelete(deleteTarget);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
