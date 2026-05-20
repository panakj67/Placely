import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import {
  ArrowLeft,
  ChevronRight,
  Clock,
  Sparkles,
  CheckCircle2,
  XCircle,
  Loader2,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@/lib/reactStartShim";
import {
  getTopicQuestions,
  logMcqAttempt,
} from "@/server/aptitude.functions";
import { requireAuthUser } from "@/lib/backendAuth";

export const Route = createFileRoute(
  "/aptitude/practice/$category/$topic"
)({
  beforeLoad: async ({ params }) => {
    const user = await requireAuthUser();

    if (!user) {
      throw redirect({
        to: "/auth",
        search: {
          redirect: `/aptitude/practice/${params.category}/${params.topic}`,
        },
      });
    }
  },

  component: PracticeRunner,
});

type Question = {
  id: string;
  category: string;
  topic: string | null;
  difficulty: "Easy" | "Medium" | "Hard";
  question: string;
  options: string[];
  correct_index: number;
  explanation: string | null;
};

const diffStyles: Record<string, string> = {
  Easy: "bg-success/15 text-success border-success/20",
  Medium: "bg-warning/15 text-warning border-warning/20",
  Hard: "bg-destructive/15 text-destructive border-destructive/20",
};

const safeDifficulty = (
  value: unknown
): "Easy" | "Medium" | "Hard" => {
  if (value === "Easy") return "Easy";
  if (value === "Medium") return "Medium";
  if (value === "Hard") return "Hard";

  return "Easy";
};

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
      return [];
    }
  }

  return [];
};

const safeCorrectIndex = (
  value: unknown,
  optionsLength: number
): number => {
  const num =
    typeof value === "number"
      ? value
      : typeof value === "string"
      ? Number(value)
      : NaN;

  const fallback = 0;

  if (!Number.isFinite(num)) return fallback;

  const asInt = Math.trunc(num);

  if (optionsLength <= 0) return asInt;

  if (asInt < 0 || asInt >= optionsLength) {
    return fallback;
  }

  return asInt;
};

const normalizeQuestion = (q: any, index: number): Question => {
  const options = safeOptions(q?.options);

  return {
    id:
      typeof q?.id === "string"
        ? q.id
        : `temp-${index}`,

    category:
      typeof q?.category === "string"
        ? q.category
        : "Unknown",

    topic:
      typeof q?.topic === "string"
        ? q.topic
        : null,

    difficulty: safeDifficulty(q?.difficulty),

    question:
      typeof q?.question === "string"
        ? q.question
        : "Question unavailable",

    options,

    correct_index: safeCorrectIndex(
      // backend can be snake_case (supabase) or camelCase (java)
      q?.correct_index ?? q?.correctIndex,
      options.length
    ),

    explanation:
      typeof q?.explanation === "string"
        ? q.explanation
        : null,
  };
};

function PracticeRunner() {
  const { category, topic } = Route.useParams();

  const cat = category;
  const top = topic;

  const fetchQuestions = useServerFn(getTopicQuestions);
  const logAttempt = useServerFn(logMcqAttempt);

  const [questions, setQuestions] = useState<Question[] | null>(null);

  const [diffFilter, setDiffFilter] = useState<
    "All" | "Easy" | "Medium" | "Hard"
  >("All");

  const [idx, setIdx] = useState(0);

  const [selected, setSelected] = useState<number>(-1);

  const [revealed, setRevealed] = useState(false);

  const [results, setResults] = useState<
    Record<string, boolean>
  >({});

  const [elapsed, setElapsed] = useState(0);

  const startRef = useRef<number>(Date.now());

  useEffect(() => {
    let mounted = true;

    const loadQuestions = async () => {
      try {
        const r = await fetchQuestions({
          data: {
            category: cat,
            topic: top,
            difficulty: diffFilter,
          },
        });

        console.log("RAW QUESTIONS:", r);

        const rawQuestions = Array.isArray(r?.questions)
          ? r.questions
          : [];

        const normalized = rawQuestions.map(
          normalizeQuestion
        );

        console.log("NORMALIZED QUESTIONS:", normalized);

        if (!mounted) return;

        setQuestions(normalized);

        setIdx(0);
        setSelected(-1);
        setRevealed(false);
        setResults({});
        setElapsed(0);

        startRef.current = Date.now();
      } catch (error) {
        console.error(
          "Failed to load questions:",
          error
        );

        if (!mounted) return;

        setQuestions([]);
      }
    };

    loadQuestions();

    return () => {
      mounted = false;
    };
  }, [cat, top, diffFilter, fetchQuestions]);

  useEffect(() => {
    startRef.current = Date.now();

    const id = setInterval(() => {
      setElapsed(
        Math.floor(
          (Date.now() - startRef.current) / 1000
        )
      );
    }, 1000);

    return () => clearInterval(id);
  }, [idx]);

  const q =
    Array.isArray(questions) && idx >= 0
      ? questions[idx]
      : null;

  const total = questions?.length ?? 0;

  const correctCount = useMemo(() => {
    return Object.values(results).filter(Boolean).length;
  }, [results]);

  const attemptedCount = Object.keys(results).length;

  const handleSubmit = async () => {
    if (!q || selected < 0 || revealed) return;

    setRevealed(true);

    const time = Math.floor(
      (Date.now() - startRef.current) / 1000
    );

    try {
      const r = await logAttempt({
        data: {
          questionId: q.id,
          selectedIndex: selected,
          timeSpentSeconds: time,
        },
      });

      const localIsCorrect = q.correct_index === selected;
      const apiIsCorrectRaw =
        r?.isCorrect ??
        r?.is_correct ??
        r?.correct ??
        r?.data?.isCorrect ??
        r?.data?.is_correct ??
        r?.data?.correct;
      const apiIsCorrect =
        typeof apiIsCorrectRaw === "boolean"
          ? apiIsCorrectRaw
          : typeof apiIsCorrectRaw === "string"
          ? apiIsCorrectRaw.toLowerCase() === "true"
          : null;
      const isCorrect = apiIsCorrect ?? localIsCorrect;

      setResults((prev) => ({
        ...prev,
        [q.id]: isCorrect,
      }));
    } catch (err) {
      console.error("Attempt logging failed:", err);

      setResults((prev) => ({
        ...prev,
        [q.id]:
          q.correct_index === selected,
      }));
    }
  };

  const goNext = () => {
    if (!questions) return;

    if (idx + 1 < questions.length) {
      setIdx(idx + 1);

      setSelected(-1);
      setRevealed(false);
      setElapsed(0);

      startRef.current = Date.now();
    }
  };

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-3xl px-6 py-6">
        {/* TOP BAR */}

        <div className="mb-4 flex items-center justify-between">
          <Link
            to="/aptitude"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All topics
          </Link>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-md border border-border bg-surface p-1">
              {(
                [
                  "All",
                  "Easy",
                  "Medium",
                  "Hard",
                ] as const
              ).map((d) => (
                <button
                  key={d}
                  onClick={() =>
                    setDiffFilter(d)
                  }
                  className={`rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
                    diffFilter === d
                      ? "bg-background text-foreground shadow-card"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs">
              <Clock className="h-3.5 w-3.5 text-warning" />

              <span className="font-mono">
                {String(
                  Math.floor(elapsed / 60)
                ).padStart(2, "0")}
                :
                {String(elapsed % 60).padStart(
                  2,
                  "0"
                )}
              </span>
            </div>
          </div>
        </div>

        {/* HEADER */}

        <div className="mb-3">
          <p className="text-xs text-muted-foreground">
            {cat}
          </p>

          <h1 className="text-xl font-semibold tracking-tight">
            {top}
          </h1>
        </div>

        {/* CARD */}

        <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
          {!questions ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading questions…
            </div>
          ) : total === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              No questions found for this filter.
            </div>
          ) : !q ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              Invalid question data.
            </div>
          ) : (
            <>
              {/* META */}

              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  Question {idx + 1} of {total}
                </span>

                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] ${
                      diffStyles[q.difficulty] ??
                      diffStyles.Easy
                    }`}
                  >
                    {q.difficulty}
                  </span>

                  <span className="rounded-md bg-muted px-2 py-0.5">
                    {correctCount}/
                    {attemptedCount} correct
                  </span>
                </div>
              </div>

              {/* PROGRESS */}

              <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full bg-gradient-primary transition-all"
                  style={{
                    width: `${
                      ((idx + 1) / total) * 100
                    }%`,
                  }}
                />
              </div>

              {/* QUESTION */}

              <h2 className="mt-6 text-base leading-relaxed">
                {q.question}
              </h2>

              {/* OPTIONS */}

              <div className="mt-5 space-y-2.5">
                {Array.isArray(q.options) &&
                q.options.length > 0 ? (
                  q.options.map((opt, i) => {
                    const isSelected =
                      Number(selected) === Number(i);

                    const isCorrectAnswer =
                      Number(i) === Number(q.correct_index);

                    const showCorrect =
                      revealed && isCorrectAnswer;

                    const showWrong =
                      revealed &&
                      isSelected &&
                      !isCorrectAnswer;
                    
                    

                    return (
                      <button
                        key={i}
                        onClick={() => {
                          if (!revealed) {
                            setSelected(i);
                          }
                        }}
                        disabled={revealed}
                        className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition-all ${
                          showCorrect
                            ? "border-success/40 bg-success/10"
                            : showWrong
                            ? "border-destructive/40 bg-destructive/10"
                            : isSelected
                            ? "border-primary bg-primary/10"
                            : "border-border bg-surface hover:border-primary/40 hover:bg-surface-elevated"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-6 w-6 items-center justify-center rounded-full border text-[11px] font-medium ${
                              showCorrect
                                ? "border-success bg-success/20 text-success"
                                : showWrong
                                ? "border-destructive bg-destructive/20 text-destructive"
                                : isSelected
                                ? "border-primary bg-primary/20 text-primary"
                                : "border-border text-muted-foreground"
                            }`}
                          >
                            {String.fromCharCode(
                              65 + i
                            )}
                          </span>

                          <span>{opt}</span>
                        </div>

                        {showCorrect && (
                          <CheckCircle2 className="h-4 w-4 text-success" />
                        )}

                        {showWrong && (
                          <XCircle className="h-4 w-4 text-destructive" />
                        )}
                      </button>
                    );
                  })
                ) : (
                  <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
                    Invalid question options data.
                  </div>
                )}
              </div>

              {/* EXPLANATION */}

              {revealed && q.explanation && (
                <div className="mt-5 animate-fade-in rounded-xl border border-primary/20 bg-primary/5 p-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-primary">
                    <Sparkles className="h-3.5 w-3.5" />
                    Explanation
                  </div>

                  <p className="mt-2 whitespace-pre-line text-sm text-foreground/90">
                    {q.explanation}
                  </p>
                </div>
              )}

              {/* ACTIONS */}

              <div className="mt-6 flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  {revealed
                    ? results[q?.id ?? ""]
                      ? "Correct ✓"
                      : "Incorrect ✗"
                    : "Pick an answer to submit"}
                </span>

                <div className="flex items-center gap-2">
                  {!revealed ? (
                    <button
                      onClick={handleSubmit}
                      disabled={
                        selected === -1
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-glow transition-all hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Submit
                    </button>
                  ) : (
                    <button
                      onClick={goNext}
                      disabled={
                        idx + 1 >= total
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-glow transition-all hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* COMPLETE */}

              {idx + 1 >= total &&
                revealed && (
                  <div className="mt-5 rounded-xl border border-success/30 bg-success/5 p-4 text-sm">
                    🎉 Topic complete! You got{" "}
                    <strong>
                      {correctCount}
                    </strong>{" "}
                    of{" "}
                    <strong>
                      {attemptedCount}
                    </strong>{" "}
                    correct.
                  </div>
                )}
            </>
          )}
        </div>
      </div>
    </AppShell>
  );
}
