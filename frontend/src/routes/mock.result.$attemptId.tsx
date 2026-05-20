import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { Trophy, Clock, Target, TrendingDown, CheckCircle2, XCircle, ChevronLeft, Sparkles, Loader2, FileCode2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useServerFn } from "@/lib/reactStartShim";
import { getMockResult } from "@/server/mock.functions";
import { getMockEvaluation } from "@/server/mentor.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/mock/result/$attemptId")({
  component: MockResult,
});

type Question = {
  id: string;
  section: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string | null;
  topic: string;
  difficulty: string;
  selectedIndex: number | null;
  isCorrect: boolean;
};

type ResultPayload = {
  attempt: { score: number; total: number; section_scores: Record<string, { correct: number; total: number }>; duration_seconds: number };
  test: { name: string; company: string } | null;
  questions: Question[];
  codingProblems: any[];
  weakTopics: { topic: string; accuracy: number; attempted: number }[];
};

const normalizeResult = (payload: any): ResultPayload => {
  const attemptSource = payload?.attempt ?? payload ?? {};
  const sectionScoresSource = attemptSource.section_scores ?? attemptSource.sectionScores ?? {};
  const normalizedSectionScores: Record<string, { correct: number; total: number }> = {};

  for (const [key, value] of Object.entries(sectionScoresSource)) {
    const entry = value as { correct?: number; total?: number };
    normalizedSectionScores[key] = {
      correct: Number(entry?.correct ?? 0),
      total: Number(entry?.total ?? 0),
    };
  }

  const total = Number(attemptSource.total ?? 0);
  const score = Number(attemptSource.score ?? 0);
  const durationSeconds = Number(attemptSource.duration_seconds ?? attemptSource.durationSeconds ?? 0);
  const questions = Array.isArray(payload?.questions) ? (payload.questions as Question[]) : [];
  const codingProblems = Array.isArray(payload?.codingProblems) ? payload.codingProblems : [];
  const weakTopics = Array.isArray(payload?.weakTopics) ? payload.weakTopics : [];

  return {
    attempt: {
      score,
      total,
      section_scores: normalizedSectionScores,
      duration_seconds: durationSeconds,
    },
    test: payload?.test ?? null,
    questions,
    codingProblems,
    weakTopics,
  };
};

function MockResult() {
  const { attemptId } = Route.useParams();
  const fetchResult = useServerFn(getMockResult);
  const fetchEvaluation = useServerFn(getMockEvaluation);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<{
    attempt: { score: number; total: number; section_scores: Record<string, { correct: number; total: number }>; duration_seconds: number };
    test: { name: string; company: string } | null;
    questions: Question[];
    codingProblems: any[];
    weakTopics: { topic: string; accuracy: number; attempted: number }[];
  } | null>(null);
  const [evaluation, setEvaluation] = useState<any>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchResult({ data: { attemptId } })
      .then(async (r) => {
        setData(normalizeResult(r));
        try {
          const ev = await fetchEvaluation({ data: { attemptId } });
          setEvaluation(ev?.evaluation || null);
        } catch {
          setEvaluation(null);
        }
      })
      .catch((e) => {
        const message = e instanceof Error ? e.message : "Failed to load result";
        setError(message);
        setData(null);
        toast.error(message);
      })
      .finally(() => setLoading(false));
  }, [attemptId, fetchResult]);

  if (loading) {
    return (
      <AppShell>
        <div className="flex h-[60vh] items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading results…
        </div>
      </AppShell>
    );
  }

  if (!data) {
    return (
      <AppShell>
        <div className="mx-auto flex h-[60vh] w-full max-w-3xl items-center justify-center px-6">
          <div className="w-full rounded-2xl border border-border bg-card p-6 text-center shadow-card">
            <p className="text-sm font-medium">Unable to load mock result</p>
            <p className="mt-1 text-xs text-muted-foreground">{error ?? "Something went wrong. Please try again."}</p>
            <div className="mt-4 flex items-center justify-center gap-2">
              <Link to="/mock" className="rounded-md border border-border px-3 py-1.5 text-xs">Back to mocks</Link>
              <button onClick={() => window.location.reload()} className="rounded-md bg-gradient-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">Retry</button>
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  const { attempt, test, questions, weakTopics } = data;
  const codingProblems = data.codingProblems ?? [];
  const accuracy = attempt.total ? Math.round((attempt.score / attempt.total) * 100) : 0;
  const mins = Math.floor(attempt.duration_seconds / 60);
  const secs = attempt.duration_seconds % 60;
  const sections = Object.entries(attempt.section_scores ?? {});

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-5xl px-6 py-6">
        <Link to="/mock" className="mb-4 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
          <ChevronLeft className="h-3.5 w-3.5" /> All mock tests
        </Link>

        {/* Header */}
        <div className="mb-6 overflow-hidden rounded-2xl border border-border bg-linear-to-br from-primary/15 to-primary-glow/5 p-1 shadow-card">
          <div className="rounded-[15px] bg-card/80 p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{test?.company}</p>
                <h1 className="text-2xl font-semibold tracking-tight">{test?.name} — Result</h1>
              </div>
              <Link to="/mock" className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-glow">
                Retake or try another
              </Link>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat label="Score" value={`${attempt.score}/${attempt.total}`} icon={Trophy} accent="text-primary" />
              <Stat label="Accuracy" value={`${accuracy}%`} icon={Target} accent={accuracy >= 70 ? "text-success" : accuracy >= 50 ? "text-warning" : "text-destructive"} />
              <Stat label="Time taken" value={`${mins}m ${secs}s`} icon={Clock} accent="text-muted-foreground" />
              <Stat label="Sections" value={`${sections.length}`} icon={Sparkles} accent="text-primary-glow" />
            </div>
          </div>
        </div>

        {/* Section breakdown */}
        <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
            <h2 className="text-sm font-semibold">Section-wise performance</h2>
            <div className="mt-4 space-y-3">
              {sections.map(([name, s]) => {
                const pct = s.total ? Math.round((s.correct / s.total) * 100) : 0;
                return (
                  <div key={name}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-medium">{name}</span>
                      <span className="text-muted-foreground">{s.correct}/{s.total} · {pct}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className={`h-full transition-all ${pct >= 70 ? "bg-success" : pct >= 50 ? "bg-warning" : "bg-destructive"}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
              {sections.length === 0 && (
                <p className="text-xs text-muted-foreground">No section data.</p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <TrendingDown className="h-4 w-4 text-warning" /> Weak topics
            </h2>
            {weakTopics.length === 0 ? (
              <p className="mt-3 text-xs text-muted-foreground">
                No weak topics detected — solid performance!
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {weakTopics.map((w) => (
                  <li key={w.topic} className="flex items-center justify-between rounded-lg border border-warning/30 bg-warning/5 px-3 py-2 text-xs">
                    <span className="font-medium">You're weak in {w.topic}</span>
                    <span className="text-warning">{w.accuracy}% ({w.attempted} qs)</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Question review */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <h2 className="mb-4 text-sm font-semibold">Question review</h2>
          <div className="space-y-3">
            {questions.map((q, i) => (
              <div key={q.id} className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2">
                    {q.isCorrect ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                    )}
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{q.section} · {q.topic} · {q.difficulty}</p>
                      <p className="mt-0.5 text-sm font-medium">{i + 1}. {q.question}</p>
                    </div>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {q.options.map((opt, j) => {
                    const isCorrect = j === q.correctIndex;
                    const isSel = q.selectedIndex === j;
                    return (
                      <div
                        key={j}
                        className={`flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs ${
                          isCorrect
                            ? "border-success/40 bg-success/10 text-success"
                            : isSel
                            ? "border-destructive/40 bg-destructive/10 text-destructive"
                            : "border-border bg-card text-muted-foreground"
                        }`}
                      >
                        <span className="font-mono">{String.fromCharCode(65 + j)}.</span>
                        <span>{opt}</span>
                      </div>
                    );
                  })}
                </div>
                {q.explanation && (
                  <div className="mt-3 rounded-md border border-primary/20 bg-primary/5 p-3 text-xs">
                    <span className="font-medium text-primary">Explanation: </span>
                    <span className="text-foreground/90">{q.explanation}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {codingProblems.length > 0 && (
          <div className="mt-6 rounded-2xl border border-border bg-card p-5 shadow-card">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Coding section</p>
                <h2 className="text-sm font-semibold">Coding evaluation summary</h2>
              </div>
              <span className="rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary">
                {codingProblems.length} problem{codingProblems.length > 1 ? "s" : ""}
              </span>
            </div>
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              {codingProblems.map((problem) => {
                const result = problem.result ?? {};
                const status = String(result.status ?? "not_attempted");
                const passed = Boolean(result.passed);
                return (
                  <div key={problem.id} className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold">{problem.title}</p>
                        <p className="mt-0.5 text-[11px] uppercase tracking-wider text-muted-foreground">{problem.section} · {problem.topic} · {problem.difficulty}</p>
                      </div>
                      <FileCode2 className="h-4 w-4 text-primary" />
                    </div>
                    <div className="mt-3 rounded-xl border border-border bg-background p-3 text-xs">
                      <p className={`font-medium ${passed ? "text-success" : "text-destructive"}`}>Status: {status}</p>
                      <p className="mt-1 text-muted-foreground">Passed test cases: {Number(result.passedCount ?? 0)}/{Number(result.totalCount ?? 0)}</p>
                      <p className="mt-1 text-muted-foreground">Timer: {Number(problem.durationMinutes ?? 0)} minutes</p>
                      {result.errorMessage ? (
                        <pre className="mt-2 whitespace-pre-wrap rounded-md border border-destructive/30 bg-destructive/10 p-2 font-mono text-[11px] text-destructive">
                          {String(result.errorMessage)}
                        </pre>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-6 rounded-2xl border border-border bg-card p-5 shadow-card">
          <h2 className="text-sm font-semibold">AI mock evaluator</h2>
          {!evaluation ? (
            <p className="mt-2 text-xs text-muted-foreground">No AI evaluation available yet for this attempt.</p>
          ) : (
            <div className="mt-3 space-y-3 text-xs">
              <p className="rounded-md border border-primary/20 bg-primary/5 p-3">{evaluation.summary}</p>
              <div>
                <p className="mb-1 font-medium">Top corrective actions</p>
                <ul className="space-y-1">
                  {(evaluation.correctiveActions || []).map((a: string, i: number) => (
                    <li key={i} className="rounded-md border border-border bg-surface px-2 py-1">{a}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}

function Stat({ label, value, icon: Icon, accent }: { label: string; value: string; icon: typeof Trophy; accent: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <div className="flex items-center justify-between">
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</span>
        <Icon className={`h-3.5 w-3.5 ${accent}`} />
      </div>
      <div className={`mt-1 text-xl font-semibold ${accent}`}>{value}</div>
    </div>
  );
}



