import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { Clock, Lock, AlertTriangle, Loader2, Send, ChevronLeft, ChevronRight, FileCode2, Play, CheckCircle2, XCircle } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Editor from "@monaco-editor/react";
import { useServerFn } from "@/lib/reactStartShim";
import {
  startMockAttempt,
  saveMockState,
  submitMockAttempt,
  cancelMockAttempt,
  openMockCodingProblem,
  runMockCodingProblem,
  saveMockCodingDraft,
  submitMockCodingProblem,
} from "@/server/mock.functions";
import { requireAuthUser } from "@/lib/backendAuth";
import { toast } from "sonner";

export const Route = createFileRoute("/mock/take/$slug")({
  beforeLoad: async ({ params }) => {
    const user = await requireAuthUser();
    if (!user) throw redirect({ to: "/auth", search: { redirect: `/mock/take/${params.slug}` } });
  },
  component: MockRunner,
});

type SectionDef = { key: string; name: string; duration_minutes: number; question_count: number };
type Question = { id: string; section: string; question: string; options: string[]; difficulty: string; topic: string | null };
type AttemptState = {
  sectionDeadlines: Record<string, number>;
  lockedSections: string[];
  currentSection: string;
  codingDeadlines?: Record<string, number>;
  codingOpened?: Record<string, boolean>;
  codingSubmitted?: Record<string, boolean>;
};
type CodingProblemMeta = {
  id: string;
  slug: string;
  title: string;
  topic: string;
  difficulty: string;
  section: string;
  durationMinutes: number;
};
type CodingProblemDetail = {
  id: string;
  slug: string;
  title: string;
  topic: string;
  difficulty: string;
  description: string;
  constraintsText: string;
  starterCode: Record<string, string>;
  examples: Array<{ input?: string; output?: string; explanation?: string }>;
};
type CodingPanelState = {
  opened: boolean;
  loading: boolean;
  detail: CodingProblemDetail | null;
  deadline: number | null;
  language: string;
  code: string;
  submitted: boolean;
  result: any;
  saving: boolean;
  submitting: boolean;
  runLoading: boolean;
  runResults: Array<{ stdin: string; expected: string; actual: string; status: string; passed: boolean; stderr?: string | null; compile_output?: string | null }> | null;
};

const CODING_LANGUAGES = ["C++", "Java", "Python", "JavaScript"] as const;

const defaultCodingPanel = (): CodingPanelState => ({
  opened: false,
  loading: false,
  detail: null,
  deadline: null,
  language: "Python",
  code: "",
  submitted: false,
  result: null,
  saving: false,
  submitting: false,
  runLoading: false,
  runResults: null,
});

function toMonacoLanguage(language: string): string {
  const normalized = String(language || "").toLowerCase();
  if (normalized === "python") return "python";
  if (normalized === "c++") return "cpp";
  if (normalized === "java") return "java";
  if (normalized === "javascript") return "javascript";
  return "python";
}

function isCodingSection(section: SectionDef | undefined | null): boolean {
  if (!section) return false;
  const key = String(section.key || "").toLowerCase();
  const name = String(section.name || "").toLowerCase();
  return key.includes("coding") || key.includes("code") || name.includes("coding") || name.includes("code");
}

function MockRunner() {
  const { slug } = Route.useParams();
  const navigate = useNavigate();
  const startFn = useServerFn(startMockAttempt);
  const saveFn = useServerFn(saveMockState);
  const submitFn = useServerFn(submitMockAttempt);
  const cancelFn = useServerFn(cancelMockAttempt);
  const openCodingFn = useServerFn(openMockCodingProblem);
  const runCodingFn = useServerFn(runMockCodingProblem);
  const saveCodingFn = useServerFn(saveMockCodingDraft);
  const submitCodingFn = useServerFn(submitMockCodingProblem);

  const [loading, setLoading] = useState(true);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [test, setTest] = useState<{ name: string; company: string; sections: SectionDef[] } | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [codingProblems, setCodingProblems] = useState<CodingProblemMeta[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [state, setState] = useState<AttemptState | null>(null);
  const [codingPanels, setCodingPanels] = useState<Record<string, CodingPanelState>>({});
  const [now, setNow] = useState(Date.now());
  const [questionIdx, setQuestionIdx] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [startedAt, setStartedAt] = useState<number | null>(null);

  const answersRef = useRef(answers);
  const stateRef = useRef(state);
  const attemptIdRef = useRef(attemptId);
  const startedAtRef = useRef(startedAt);
  const codingPanelsRef = useRef(codingPanels);
  const autoSubmitInFlight = useRef<Set<string>>(new Set());

  useEffect(() => { answersRef.current = answers; }, [answers]);
  useEffect(() => { stateRef.current = state; }, [state]);
  useEffect(() => { attemptIdRef.current = attemptId; }, [attemptId]);
  useEffect(() => { startedAtRef.current = startedAt; }, [startedAt]);
  useEffect(() => { codingPanelsRef.current = codingPanels; }, [codingPanels]);

  useEffect(() => {
    startFn({ data: { slug } })
      .then((r: any) => {
        setAttemptId(r.attemptId!);
        setStartedAt(r.startedAt ? new Date(r.startedAt).getTime() : Date.now());
        setTest(r.test as { name: string; company: string; sections: SectionDef[] });
        setQuestions(r.questions as Question[]);
        const coding = Array.isArray(r.codingProblems) ? (r.codingProblems as CodingProblemMeta[]) : [];
        setCodingProblems(coding);
        setAnswers((r.answers ?? {}) as Record<string, number>);
        setState((r.attemptState ?? {}) as AttemptState);

        const codingAnswers = (r.codingAnswers ?? {}) as Record<string, { language?: string; code?: string }>;
        const codingResults = (r.codingResults ?? {}) as Record<string, any>;
        const deadlines = ((r.attemptState ?? {}).codingDeadlines ?? {}) as Record<string, number>;
        const opened = ((r.attemptState ?? {}).codingOpened ?? {}) as Record<string, boolean>;

        const panelSeed: Record<string, CodingPanelState> = {};
        for (const p of coding) {
          const draft = codingAnswers[String(p.id)] ?? {};
          const result = codingResults[String(p.id)] ?? null;
          panelSeed[String(p.id)] = {
            ...defaultCodingPanel(),
            opened: Boolean(opened[String(p.id)]),
            deadline: deadlines[String(p.id)] ?? null,
            language: draft.language || "Python",
            code: draft.code || "",
            submitted: Boolean(result),
            result,
          };
        }
        setCodingPanels(panelSeed);
        setLoading(false);
      })
      .catch((e: any) => {
        toast.error(e?.message ?? "Failed to load test");
        navigate({ to: "/mock" });
      });
  }, [slug, startFn, navigate]);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const currentSection = state?.currentSection;
  const sectionQuestions = useMemo(
    () => (currentSection ? questions.filter((q) => q.section === currentSection) : []),
    [questions, currentSection],
  );
  const activeSectionDef = useMemo(
    () => (currentSection ? (test?.sections ?? []).find((s) => s.key === currentSection) ?? null : null),
    [test?.sections, currentSection],
  );
  const isCodingSectionActive = useMemo(() => isCodingSection(activeSectionDef), [activeSectionDef]);
  const currentSectionCodingProblems = useMemo(() => {
    if (!currentSection || !isCodingSectionActive) return [];
    const strictSectionMatches = codingProblems.filter((p) => String(p.section) === String(currentSection));
    if (strictSectionMatches.length > 0) return strictSectionMatches;
    return codingProblems;
  }, [codingProblems, currentSection, isCodingSectionActive]);
  const nextCodingProblemIndex = useMemo(() => {
    if (!currentSectionCodingProblems.length) return -1;
    for (let i = 0; i < currentSectionCodingProblems.length; i += 1) {
      const p = currentSectionCodingProblems[i];
      const panel = codingPanels[String(p.id)] ?? defaultCodingPanel();
      if (!panel.submitted) return i;
    }
    return -1;
  }, [currentSectionCodingProblems, codingPanels]);
  const q = sectionQuestions[questionIdx];

  const answeredQuestionsSet = useMemo(
    () => new Set(Object.keys(answers).filter((id) => answers[id] !== undefined)),
    [answers],
  );

  const sectionDeadline = currentSection && state ? state.sectionDeadlines[currentSection] : 0;
  const remaining = Math.max(0, Math.floor((sectionDeadline - now) / 1000));
  const lockedSections = state?.lockedSections ?? [];

  const persist = useCallback(async () => {
    const aid = attemptIdRef.current;
    const st = stateRef.current;
    if (!aid || !st) return;
    try {
      await saveFn({
        data: {
          attemptId: aid,
          answers: answersRef.current,
          currentSection: st.currentSection,
          lockedSections: st.lockedSections,
          sectionDeadlines: st.sectionDeadlines,
        },
      });
    } catch {
      // ignore network hiccups
    }
  }, [saveFn]);

  useEffect(() => {
    const id = setInterval(persist, 5000);
    return () => clearInterval(id);
  }, [persist]);

  const openCodingProblem = useCallback(async (problemId: string) => {
    const aid = attemptIdRef.current;
    if (!aid) return;

    setCodingPanels((prev) => ({
      ...prev,
      [problemId]: { ...(prev[problemId] ?? defaultCodingPanel()), opened: true, loading: true },
    }));

    try {
      const res: any = await openCodingFn({ data: { attemptId: aid, problemId } });
      const detail = res.problem as CodingProblemDetail;
      setCodingPanels((prev) => {
        const current = prev[problemId] ?? defaultCodingPanel();
        const existingLanguage = CODING_LANGUAGES.includes(current.language as any) ? current.language : "Python";
        const existingCode = current.code || "";
        return {
          ...prev,
          [problemId]: {
            ...current,
            loading: false,
            detail,
            opened: true,
            deadline: Number(res.deadline ?? current.deadline ?? 0) || null,
            submitted: Boolean(res.submitted || current.submitted),
            language: existingLanguage,
            code: existingCode,
          },
        };
      });
    } catch (e: any) {
      setCodingPanels((prev) => ({
        ...prev,
        [problemId]: { ...(prev[problemId] ?? defaultCodingPanel()), loading: false },
      }));
      toast.error(e?.message ?? "Failed to open coding problem");
    }
  }, [openCodingFn]);

  const saveCodingDraft = useCallback(async (problemId: string) => {
    const aid = attemptIdRef.current;
    const panel = codingPanelsRef.current[problemId];
    if (!aid || !panel || panel.submitted) return;
    try {
      await saveCodingFn({
        data: {
          attemptId: aid,
          problemId,
          language: panel.language,
          code: panel.code,
        },
      });
    } catch {
      // soft fail; user can continue typing
    }
  }, [saveCodingFn]);

  const submitCoding = useCallback(async (problemId: string, autoSubmitted = false) => {
    const aid = attemptIdRef.current;
    const panel = codingPanelsRef.current[problemId];
    if (!aid || !panel || panel.submitted) return;
    if (autoSubmitInFlight.current.has(problemId)) return;

    autoSubmitInFlight.current.add(problemId);
    setCodingPanels((prev) => ({
      ...prev,
      [problemId]: { ...(prev[problemId] ?? defaultCodingPanel()), submitting: true },
    }));

    try {
      await saveCodingDraft(problemId);
      const res: any = await submitCodingFn({ data: { attemptId: aid, problemId, autoSubmitted } });
      const result = res?.result ?? null;
      setCodingPanels((prev) => ({
        ...prev,
        [problemId]: {
          ...(prev[problemId] ?? defaultCodingPanel()),
          submitting: false,
          submitted: true,
          result,
        },
      }));
      if (autoSubmitted) {
        toast.warning("Coding question time is over. Your latest code was auto-submitted.");
      } else {
        toast.success("Coding question submitted.");
      }
    } catch (e: any) {
      setCodingPanels((prev) => ({
        ...prev,
        [problemId]: { ...(prev[problemId] ?? defaultCodingPanel()), submitting: false },
      }));
      toast.error(e?.message ?? "Failed to submit coding problem");
    } finally {
      autoSubmitInFlight.current.delete(problemId);
    }
  }, [saveCodingDraft, submitCodingFn]);

  const runCoding = useCallback(async (problemId: string) => {
    const aid = attemptIdRef.current;
    const panel = codingPanelsRef.current[problemId];
    if (!aid || !panel || panel.submitted) return;
    setCodingPanels((prev) => ({
      ...prev,
      [problemId]: { ...(prev[problemId] ?? defaultCodingPanel()), runLoading: true, runResults: null },
    }));
    try {
      const res: any = await runCodingFn({
        data: {
          attemptId: aid,
          problemId,
          language: panel.language,
          code: panel.code,
        },
      });
      setCodingPanels((prev) => ({
        ...prev,
        [problemId]: { ...(prev[problemId] ?? defaultCodingPanel()), runLoading: false, runResults: Array.isArray(res?.results) ? res.results : [] },
      }));
    } catch (e: any) {
      setCodingPanels((prev) => ({
        ...prev,
        [problemId]: { ...(prev[problemId] ?? defaultCodingPanel()), runLoading: false },
      }));
      toast.error(e?.message ?? "Failed to run code");
    }
  }, [runCodingFn]);

  useEffect(() => {
    const id = setInterval(() => {
      const panels = codingPanelsRef.current;
      for (const [problemId, panel] of Object.entries(panels)) {
        if (!panel.opened || panel.submitted || !panel.deadline) continue;
        if (panel.deadline <= Date.now()) {
          void submitCoding(problemId, true);
        }
      }
    }, 1000);
    return () => clearInterval(id);
  }, [submitCoding]);

  useEffect(() => {
    const id = setInterval(() => {
      const panels = codingPanelsRef.current;
      for (const [problemId, panel] of Object.entries(panels)) {
        if (!panel.opened || panel.submitted || !panel.detail) continue;
        void saveCodingDraft(problemId);
      }
    }, 6000);
    return () => clearInterval(id);
  }, [saveCodingDraft]);

  const doSubmit = useCallback(async () => {
    const aid = attemptIdRef.current;
    if (!aid || submitting) return;
    setSubmitting(true);
    try {
      const panels = codingPanelsRef.current;
      await Promise.all(
        Object.entries(panels)
          .filter(([, panel]) => panel.opened && !panel.submitted)
          .map(([problemId]) => saveCodingDraft(problemId)),
      );

      await persist();
      const elapsedSeconds = startedAtRef.current ? Math.max(0, Math.round((Date.now() - startedAtRef.current) / 1000)) : 0;
      const r: any = await submitFn({ data: { attemptId: aid, answers: answersRef.current, durationSeconds: elapsedSeconds } });
      navigate({ to: "/mock/result/$attemptId", params: { attemptId: r.attemptId } });
    } catch (e: any) {
      toast.error(e?.message ?? "Submit failed");
      setSubmitting(false);
    }
  }, [persist, saveCodingDraft, submitFn, navigate, submitting]);

  const doCancel = useCallback(async () => {
    const aid = attemptIdRef.current;
    if (!aid || cancelling || submitting) return;
    setCancelDialogOpen(false);
    setCancelling(true);
    try {
      await cancelFn({ data: { attemptId: aid } });
      toast.success("Attempt cancelled.");
      navigate({ to: "/mock" });
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to cancel attempt");
      setCancelling(false);
    }
  }, [cancelFn, cancelling, submitting, navigate]);

  useEffect(() => {
    if (!state || !test || !currentSection) return;
    if (remaining > 0) return;
    if (lockedSections.includes(currentSection)) return;
    if (!startedAtRef.current) return;

    const newLocked = [...lockedSections, currentSection];
    const nextSec = test.sections.find((s) => !newLocked.includes(s.key));
    const nextState: AttemptState = {
      ...state,
      lockedSections: newLocked,
      currentSection: nextSec?.key ?? currentSection,
    };
    if (nextSec) {
      const nextDurationMs = Math.max(0, Number(nextSec.duration_minutes || 0)) * 60000;
      nextState.sectionDeadlines = {
        ...(state.sectionDeadlines || {}),
        [nextSec.key]: Date.now() + nextDurationMs,
      };
    }
    setState(nextState);
    setQuestionIdx(0);
    toast.warning(`${currentSection} time up - section locked.`);
    if (!nextSec) {
      setTimeout(() => doSubmit(), 400);
    }
  }, [remaining, state, test, currentSection, lockedSections, doSubmit]);

  if (loading || !test || !state) {
    return (
      <AppShell immersive>
        <div className="flex min-h-screen items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Preparing your test...
        </div>
      </AppShell>
    );
  }

  const allLocked = test.sections.every((s) => lockedSections.includes(s.key));
  const switchSection = (key: string) => {
    if (!state) return;
    if (key !== state.currentSection) return;
    setState({ ...state, currentSection: key });
    setQuestionIdx(0);
  };

  const submitCurrentSection = () => {
    if (!state || !test || !currentSection) return;
    if (lockedSections.includes(currentSection)) return;
    const newLocked = [...lockedSections, currentSection];
    const nextSec = test.sections.find((s) => !newLocked.includes(s.key));
    const nextState: AttemptState = {
      ...state,
      lockedSections: newLocked,
      currentSection: nextSec?.key ?? currentSection,
    };
    if (nextSec) {
      const nextDurationMs = Math.max(0, Number(nextSec.duration_minutes || 0)) * 60000;
      nextState.sectionDeadlines = {
        ...(state.sectionDeadlines || {}),
        [nextSec.key]: Date.now() + nextDurationMs,
      };
    }
    setState(nextState);
    setQuestionIdx(0);
    toast.success(`${currentSection} submitted.`);
    if (!nextSec) setTimeout(() => doSubmit(), 200);
  };

  const minutes = String(Math.floor(remaining / 60)).padStart(2, "0");
  const seconds = String(remaining % 60).padStart(2, "0");
  const isTimeLow = remaining <= 30 && remaining > 0;
  const sectionAnswered = sectionQuestions.filter((sq) => answeredQuestionsSet.has(String(sq.id))).length;

  return (
    <AppShell immersive>
      <div className="w-full px-6 py-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-card">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{test.company}</p>
            <h1 className="text-base font-semibold">{test.name}</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-mono ${isTimeLow ? "border-destructive/40 bg-destructive/10 text-destructive animate-pulse" : "border-border bg-surface"}`}>
              <Clock className="h-4 w-4" />
              {minutes}:{seconds}
            </div>
            <button
              onClick={doSubmit}
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-lg border border-success/30 bg-success/10 px-3 py-1.5 text-sm font-medium text-success hover:bg-success/20 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" /> {submitting ? "Submitting..." : "Submit test"}
            </button>
            <button
              onClick={() => setCancelDialogOpen(true)}
              disabled={cancelling || submitting}
              className="inline-flex items-center gap-1.5 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-1.5 text-sm font-medium text-destructive hover:bg-destructive/20 disabled:opacity-50"
            >
              {cancelling ? "Cancelling..." : "Cancel test"}
            </button>
          </div>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-2">
          {test.sections.map((s) => {
            const locked = lockedSections.includes(s.key);
            const active = currentSection === s.key;
            const future = !locked && !active;
            const sectionAns = questions.filter((qq) => qq.section === s.key && answeredQuestionsSet.has(String(qq.id))).length;
            const sectionTotal = questions.filter((qq) => qq.section === s.key).length;
            return (
              <button
                key={s.key}
                disabled={locked || future}
                onClick={() => switchSection(s.key)}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  locked
                    ? "cursor-not-allowed border-border bg-muted text-muted-foreground"
                    : future
                    ? "cursor-not-allowed border-border bg-surface text-muted-foreground/70"
                    : active
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-surface hover:border-primary/40"
                }`}
              >
                {locked && <Lock className="h-3 w-3" />}
                <span>{s.name}</span>
                <span className="rounded-full bg-background/50 px-1.5 text-[10px]">{sectionAns}/{sectionTotal}</span>
              </button>
            );
          })}
        </div>

        {allLocked ? (
          <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-card">
            <p className="text-sm">All sections completed. Submitting...</p>
          </div>
        ) : !q && currentSectionCodingProblems.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground shadow-card">
            No questions in this section.
          </div>
        ) : q ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_220px]">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Question {questionIdx + 1} of {sectionQuestions.length}</span>
                <span className="rounded-md bg-muted px-2 py-0.5">{sectionAnswered}/{sectionQuestions.length} answered</span>
              </div>
              <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-muted">
                <div className="h-full bg-gradient-primary transition-all" style={{ width: `${((questionIdx + 1) / sectionQuestions.length) * 100}%` }} />
              </div>

              <h2 className="mt-5 text-base leading-relaxed">{q.question}</h2>

              <div className="mt-5 space-y-2.5">
                {q.options.map((opt, i) => {
                  const sel = answers[q.id] === i;
                  return (
                    <button
                      key={i}
                      onClick={() => setAnswers((a) => ({ ...a, [q.id]: i }))}
                      className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all ${
                        sel ? "border-primary bg-primary/10" : "border-border bg-surface hover:border-primary/40 hover:bg-surface-elevated"
                      }`}
                    >
                      <span className={`flex h-6 w-6 items-center justify-center rounded-full border text-[11px] font-medium ${sel ? "border-primary bg-primary/20 text-primary" : "border-border text-muted-foreground"}`}>
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 flex items-center justify-between">
                <button
                  onClick={() => setQuestionIdx((i) => Math.max(0, i - 1))}
                  disabled={questionIdx === 0}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:bg-surface-elevated disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Previous
                </button>
                <button
                  onClick={() => {
                    if (answers[q.id] === undefined) setAnswers((a) => ({ ...a, [q.id]: -1 }));
                    setAnswers((a) => {
                      const copy = { ...a };
                      if (copy[q.id] === -1) delete copy[q.id];
                      return copy;
                    });
                    setQuestionIdx((i) => Math.min(sectionQuestions.length - 1, i + 1));
                  }}
                  disabled={questionIdx + 1 >= sectionQuestions.length}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-primary px-4 py-1.5 text-xs font-medium text-primary-foreground shadow-glow disabled:opacity-40"
                >
                  Next <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-3 flex justify-end">
                <button
                  onClick={submitCurrentSection}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/10 px-4 py-2 text-xs font-medium text-primary hover:bg-primary/15"
                >
                  Submit Section and Next
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-4 shadow-card">
              <p className="mb-2 text-xs font-medium text-muted-foreground">Question palette</p>
              <div className="grid grid-cols-5 gap-1.5">
                {sectionQuestions.map((sq, i) => {
                  const ans = answeredQuestionsSet.has(String(sq.id));
                  const cur = i === questionIdx;
                  return (
                    <button
                      key={sq.id}
                      onClick={() => setQuestionIdx(i)}
                      className={`h-8 rounded-md border text-xs font-medium transition-colors ${
                        cur
                          ? "border-primary bg-primary/20 text-primary"
                          : ans
                          ? "border-success/40 bg-success/15 text-success"
                          : "border-border bg-surface text-muted-foreground hover:border-primary/40"
                      }`}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>
              {isTimeLow && (
                <div className="mt-3 flex items-start gap-1.5 rounded-md border border-destructive/30 bg-destructive/10 p-2 text-[11px] text-destructive">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" /> Section ends in {remaining}s - auto-locking soon.
                </div>
              )}
            </div>
          </div>
        ) : null}

        {currentSectionCodingProblems.length > 0 && (
          <div className="mt-5 rounded-2xl border border-border bg-card p-5 shadow-card">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Coding section</p>
                <h2 className="text-base font-semibold">Open each coding question to view it</h2>
              </div>
              <span className="rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary">
                {currentSectionCodingProblems.length} problem{currentSectionCodingProblems.length > 1 ? "s" : ""}
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {currentSectionCodingProblems.map((problem, idx) => {
                const panel = codingPanels[problem.id] ?? defaultCodingPanel();
                const codingRemaining = panel.deadline ? Math.max(0, Math.floor((panel.deadline - now) / 1000)) : problem.durationMinutes * 60;
                const codingMin = String(Math.floor(codingRemaining / 60)).padStart(2, "0");
                const codingSec = String(codingRemaining % 60).padStart(2, "0");
                const isUnlocked = nextCodingProblemIndex === -1 ? panel.submitted : idx === nextCodingProblemIndex || panel.submitted;
                const isFutureLocked = !panel.submitted && idx > nextCodingProblemIndex;
                return (
                  <div key={problem.id} className={`rounded-xl border bg-surface p-4 ${isFutureLocked ? "border-border/60 opacity-80" : "border-border"}`}>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold">{idx + 1}. {problem.title}</p>
                        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{problem.section} - {problem.topic} - {problem.difficulty}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {!isUnlocked && (
                          <span className="rounded-md border border-border bg-card px-2 py-1 text-[11px] text-muted-foreground">
                            Locked until previous submission
                          </span>
                        )}
                        <span className="rounded-md border border-border bg-card px-2 py-1 text-[11px] font-mono">
                          <Clock className="mr-1 inline h-3 w-3" /> {codingMin}:{codingSec}
                        </span>
                        {!panel.opened && isUnlocked ? (
                          <button
                            onClick={() => openCodingProblem(problem.id)}
                            className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground"
                          >
                            <FileCode2 className="h-3.5 w-3.5" /> Open coding question
                          </button>
                        ) : null}
                      </div>
                    </div>

                    {panel.opened && isUnlocked && (
                      <div className="mt-4 space-y-3">
                        {panel.loading || !panel.detail ? (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Loading coding problem...</div>
                        ) : (
                          <>
                            <div className="grid gap-4 lg:grid-cols-2">
                              <div className="rounded-lg border border-border bg-card p-4">
                                <h3 className="text-sm font-semibold">{panel.detail.title}</h3>
                                <p className="mt-1 text-[11px] uppercase tracking-wider text-muted-foreground">{panel.detail.topic} · {panel.detail.difficulty}</p>
                                <p className="mt-3 whitespace-pre-wrap text-sm leading-6">{panel.detail.description}</p>
                                {panel.detail.examples?.length ? (
                                  <div className="mt-4 space-y-2">
                                    <p className="text-xs font-medium">Examples</p>
                                    {panel.detail.examples.map((ex, exIdx) => (
                                      <div key={exIdx} className="rounded-md border border-border bg-surface p-2 text-xs">
                                        <p><span className="font-medium">Input:</span> {ex.input || "(empty)"}</p>
                                        <p><span className="font-medium">Output:</span> {ex.output || "(empty)"}</p>
                                      </div>
                                    ))}
                                  </div>
                                ) : null}
                                {panel.detail.constraintsText ? (
                                  <pre className="mt-3 whitespace-pre-wrap rounded-md border border-border bg-surface p-2 text-xs text-muted-foreground">{panel.detail.constraintsText}</pre>
                                ) : null}
                              </div>

                              <div className="space-y-3">
                                <div className="grid gap-2 md:grid-cols-[180px_1fr]">
                                  <select
                                    value={panel.language}
                                    onChange={(e) => {
                                      const nextLanguage = e.target.value;
                                      setCodingPanels((prev) => ({
                                        ...prev,
                                        [problem.id]: {
                                          ...(prev[problem.id] ?? defaultCodingPanel()),
                                          language: nextLanguage,
                                        },
                                      }));
                                    }}
                                    disabled={panel.submitted}
                                    className="h-9 rounded-md border border-input bg-card px-2 text-sm"
                                  >
                                    {CODING_LANGUAGES.map((lang) => (
                                      <option key={lang} value={lang}>{lang}</option>
                                    ))}
                                  </select>
                                  <div className="flex justify-end gap-2">
                                    <button onClick={() => saveCodingDraft(problem.id)} disabled={panel.submitted || panel.saving} className="rounded-md border border-border px-3 py-1.5 text-xs">Save draft</button>
                                    <button onClick={() => runCoding(problem.id)} disabled={panel.submitted || panel.runLoading} className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-xs">
                                      {panel.runLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />} Run
                                    </button>
                                    <button onClick={() => submitCoding(problem.id, false)} disabled={panel.submitted || panel.submitting} className="rounded-md bg-gradient-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">
                                      {panel.submitting ? "Submitting..." : panel.submitted ? "Submitted" : "Submit"}
                                    </button>
                                  </div>
                                </div>

                                <div className="overflow-hidden rounded-lg border border-input bg-card">
                                  <Editor
                                    height="320px"
                                    language={toMonacoLanguage(panel.language)}
                                    value={panel.code}
                                    onChange={(value) => {
                                      setCodingPanels((prev) => ({
                                        ...prev,
                                        [problem.id]: {
                                          ...(prev[problem.id] ?? defaultCodingPanel()),
                                          code: String(value ?? ""),
                                        },
                                      }));
                                    }}
                                    options={{ readOnly: panel.submitted, minimap: { enabled: false }, fontSize: 13, lineNumbers: "on", tabSize: 2, scrollBeyondLastLine: false, automaticLayout: true, wordWrap: "on" }}
                                    theme="vs-dark"
                                  />
                                </div>

                                {panel.runResults && (
                                  <div className="rounded-md border border-border bg-card p-3 text-xs space-y-2">
                                    <p className="font-medium">Run Results (Example Cases)</p>
                                    {panel.runResults.map((r, rIdx) => (
                                      <div key={rIdx} className="rounded border border-border bg-surface p-2">
                                        <div className="flex items-center gap-1 font-medium">{r.passed ? <CheckCircle2 className="h-3.5 w-3.5 text-success" /> : <XCircle className="h-3.5 w-3.5 text-destructive" />} {r.status}</div>
                                        <p className="mt-1 text-muted-foreground">Input: {r.stdin || "(empty)"}</p>
                                        <p className="text-muted-foreground">Expected: {r.expected || "(empty)"}</p>
                                        <p className="text-muted-foreground">Actual: {r.actual || "(empty)"}</p>
                                        {r.compile_output && (
                                          <pre className="mt-2 whitespace-pre-wrap rounded-md border border-warning/30 bg-warning/10 p-2 font-mono text-[11px] text-warning">
                                            {r.compile_output}
                                          </pre>
                                        )}
                                        {r.stderr && (
                                          <pre className="mt-2 whitespace-pre-wrap rounded-md border border-destructive/30 bg-destructive/10 p-2 font-mono text-[11px] text-destructive">
                                            {r.stderr}
                                          </pre>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                )}

                                {panel.result ? (
                                  <div className="rounded-md border border-border bg-card p-3 text-xs">
                                    <p className="font-medium">Submit Status: {String(panel.result.status || "unknown")}</p>
                                    <p className="mt-1 text-muted-foreground">Passed: {Number(panel.result.passedCount || 0)}/{Number(panel.result.totalCount || 0)}</p>
                                    {panel.result.errorMessage ? (
                                      <pre className="mt-2 whitespace-pre-wrap rounded-md border border-destructive/30 bg-destructive/10 p-2 font-mono text-[11px] text-destructive">
                                        {String(panel.result.errorMessage)}
                                      </pre>
                                    ) : null}
                                  </div>
                                ) : null}
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
      {cancelDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="w-full max-w-md overflow-hidden rounded-xl border border-destructive/30 bg-card shadow-2xl">
            <div className="bg-gradient-to-r from-destructive/20 via-destructive/10 to-transparent px-6 py-4">
              <h3 className="text-lg font-semibold text-foreground">Cancel this mock test?</h3>
              <p className="text-sm text-muted-foreground">Your current attempt will be discarded and cannot be recovered.</p>
            </div>
            <div className="px-6 pb-5">
              <div className="mb-4 rounded-lg border border-warning/30 bg-warning/10 px-3 py-2 text-xs text-warning">
                Progress for this attempt will not be saved.
              </div>
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  onClick={() => setCancelDialogOpen(false)}
                  disabled={cancelling || submitting}
                  className="inline-flex h-9 items-center justify-center rounded-md border border-input bg-background px-4 text-sm font-medium hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-50"
                >
                  Continue test
                </button>
                <button
                  onClick={doCancel}
                  disabled={cancelling || submitting}
                  className="inline-flex h-9 items-center justify-center rounded-md bg-destructive px-4 text-sm font-medium text-destructive-foreground hover:bg-destructive/90 disabled:pointer-events-none disabled:opacity-50"
                >
                  {cancelling ? "Cancelling..." : "Yes, cancel test"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
