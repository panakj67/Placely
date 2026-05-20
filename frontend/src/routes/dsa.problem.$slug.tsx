import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { ArrowLeft, Play, Send, ChevronDown, CheckCircle2, XCircle, Loader2, Menu } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSidebar } from "@/components/ui/sidebar";
import { RequireAuth } from "@/components/RequireAuth";
import { useServerFn } from "@/lib/reactStartShim";
import { getProblem } from "@/server/problems.functions";
import { runCode, submitCode } from "@/server/dsa.functions";
import { requireAuthUser } from "@/lib/backendAuth";
import { toast } from "sonner";
import Editor from "@monaco-editor/react";

export const Route = createFileRoute("/dsa/problem/$slug")({
  beforeLoad: async () => {
    const user = await requireAuthUser();
    if (!user) throw redirect({ to: "/auth", search: { redirect: "/" } });
  },
  loader: ({ params }) => getProblem({ data: { slug: params.slug } }),
  component: ProblemPage,
});

const LANGS = ["C++", "Python", "Java", "JavaScript"] as const;
type Lang = (typeof LANGS)[number];

const FALLBACK_STARTER: Record<Lang, string> = {
  "C++": `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    // Read input from stdin and print result to stdout\n    return 0;\n}\n`,
  Python: `import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    # write your solution\n\nsolve()\n`,
  Java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // read input, print output\n    }\n}\n`,
  JavaScript: `let input = "";\nprocess.stdin.on("data", d => input += d);\nprocess.stdin.on("end", () => {\n  // solve and console.log\n});\n`,
};

type RunResult = {
  stdin: string;
  expected: string;
  actual: string;
  stderr: string | null;
  compile_output: string | null;
  status: string;
  passed: boolean;
};

type SubmitResult = {
  status: string;
  passed: number;
  total: number;
  runtimeMs: number;
  memoryKb: number;
  firstFail: { input: string; expected: string; actual: string } | null;
  errorMessage: string | null;
  caseResults?: { index: number; passed: boolean; status: string; runtimeMs?: number | null; memoryKb?: number | null }[];
};

function InnerProblemPage() {
  const { problem, samples } = Route.useLoaderData();
  const isEmbedded = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("embed") === "1";
  const { toggleSidebar } = useSidebar();
  const starterCode = (problem.starter_code as Record<string, string>) ?? {};
  const splitRef = useRef<HTMLDivElement | null>(null);
  const rightPaneRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const draggingBottomRef = useRef(false);
  const [lang, setLang] = useState<Lang>("C++");
  const [code, setCode] = useState<string>(starterCode["C++"] ?? FALLBACK_STARTER["C++"]);
  const [tab, setTab] = useState<"tests" | "output" | "custom" | "subs">("tests");
  const [leftPaneWidth, setLeftPaneWidth] = useState(46);
  const [bottomPanelHeight, setBottomPanelHeight] = useState(80);
  const [running, setRunning] = useState(false);
  const [customRunning, setCustomRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [runResults, setRunResults] = useState<RunResult[] | null>(null);
  const [customInput, setCustomInput] = useState("");
  const [customResults, setCustomResults] = useState<RunResult[] | null>(null);
  const [submitResult, setSubmitResult] = useState<SubmitResult | null>(null);
  const [expandedCases, setExpandedCases] = useState<Record<number, boolean>>({});

  const runFn = useServerFn(runCode);
  const submitFn = useServerFn(submitCode);

  const switchLang = (l: Lang) => {
    setLang(l);
    setCode(starterCode[l] ?? FALLBACK_STARTER[l]);
  };

  const handleRun = async () => {
    setRunning(true);
    setTab("output");
    try {
      setCustomResults(null);
      const res = await runFn({ data: { problemId: problem.id, language: lang, code, samples } });
      setRunResults(res.results);
    } catch (e: any) {
      toast.error(e?.message ?? "Run failed");
    } finally {
      setRunning(false);
    }
  };

  const handleCustomTest = async () => {
    setCustomRunning(true);
    setTab("custom");
    try {
      const res = await runFn({ data: { problemId: problem.id, language: lang, code, customStdin: customInput } });
      setCustomResults(res.results);
    } catch (e: any) {
      toast.error(e?.message ?? "Custom input test failed");
    } finally {
      setCustomRunning(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setTab("subs");
    try {
      const res = await submitFn({ data: { problemId: problem.id, language: lang, code } });
      setSubmitResult(res);
      if (isEmbedded && typeof window !== "undefined") {
        window.parent?.postMessage({
          type: "live-arena:coding-submit",
          payload: {
            problemId: String(problem.id),
            problemTitle: String(problem.title || "Coding Problem"),
            passedCount: Number(res?.passed || 0),
            totalCount: Number(res?.total || 0),
            status: String(res?.status || ""),
          },
        }, window.location.origin);
      }
      if (res.status === "accepted") toast.success(`Accepted! ${res.passed}/${res.total} test cases passed`);
      else toast.error(`${res.status.replace(/_/g, " ")}: ${res.passed}/${res.total} passed`);
    } catch (e: any) {
      toast.error(e?.message ?? "Submit failed");
    } finally {
      setSubmitting(false);
    }
  };

  const diffColor =
    problem.difficulty === "Easy"
      ? "border-success/20 bg-success/15 text-success"
      : problem.difficulty === "Medium"
      ? "border-warning/20 bg-warning/15 text-warning"
      : "border-destructive/20 bg-destructive/15 text-destructive";

  const examples = (problem.examples as Array<{ input: string; output: string; explanation?: string }>) ?? [];

  useEffect(() => {
    const stopDragging = () => {
      draggingRef.current = false;
      draggingBottomRef.current = false;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };

    const onMove = (event: PointerEvent) => {
      if (!draggingRef.current || !splitRef.current) return;
      const rect = splitRef.current.getBoundingClientRect();
      const nextWidth = ((event.clientX - rect.left) / rect.width) * 100;
      const clamped = Math.min(68, Math.max(32, nextWidth));
      setLeftPaneWidth(clamped);
    };

    const onBottomMove = (event: PointerEvent) => {
      if (!draggingBottomRef.current || !rightPaneRef.current) return;
      const rect = rightPaneRef.current.getBoundingClientRect();
      const nextHeight = Math.round(rect.bottom - event.clientY);
      const clamped = Math.min(360, Math.max(60, nextHeight));
      setBottomPanelHeight(clamped);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointermove", onBottomMove);
    window.addEventListener("pointerup", stopDragging);
    window.addEventListener("pointercancel", stopDragging);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointermove", onBottomMove);
      window.removeEventListener("pointerup", stopDragging);
      window.removeEventListener("pointercancel", stopDragging);
    };
  }, []);

  return (
    <div className="flex h-screen flex-col">
      <div className="flex items-center justify-between border-b border-border bg-card/40 px-4 py-2.5">
        <div className="flex items-center gap-3">
          {!isEmbedded && (
            <>
              <button
                onClick={toggleSidebar}
                className="inline-flex items-center justify-center rounded-md p-1.5 hover:bg-surface-elevated"
                title="Toggle sidebar"
              >
                <Menu className="h-4 w-4" />
              </button>
              <Link to="/dsa" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
                <ArrowLeft className="h-3.5 w-3.5" /> Back to sheet
              </Link>
              <span className="h-4 w-px bg-border" />
            </>
          )}
          <span className="text-xs text-muted-foreground">{problem.topic}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRun}
            disabled={running || submitting}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-surface px-3 text-xs font-medium hover:bg-surface-elevated disabled:opacity-50"
          >
            {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
            Run
          </button>
          <button
            onClick={handleSubmit}
            disabled={running || submitting}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-gradient-primary px-3 text-xs font-medium text-primary-foreground shadow-glow disabled:opacity-50"
          >
            {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            Submit
          </button>
        </div>
      </div>

        <div ref={splitRef} className="flex flex-1 flex-col overflow-hidden md:grid md:grid-cols-[minmax(0,var(--left-pane-width))_8px_minmax(0,1fr)]" style={{ ["--left-pane-width" as any]: `${leftPaneWidth}%` }}>
          <div
            className="thin-scrollbar min-h-[38vh] overflow-y-auto border-b border-border md:min-h-0 md:border-b-0 md:border-r"
            style={{ gridColumn: "1 / 2" }}
          >
            <div className="p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${diffColor}`}>{problem.difficulty}</span>
                {problem.tags.slice(0, 4).map((t: string) => (
                  <span key={t} className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">{t}</span>
                ))}
              </div>
              <h1 className="mt-3 text-2xl font-semibold tracking-tight">{problem.title}</h1>
              {problem.companies.length > 0 && (
                <p className="mt-1 text-xs text-muted-foreground">Asked at {problem.companies.join(" · ")}</p>
              )}

              <div className="prose prose-invert mt-6 max-w-none text-sm leading-relaxed text-foreground/90">
                <p className="whitespace-pre-wrap">{problem.description}</p>

                {examples.map((ex, i) => (
                  <div key={i}>
                    <h3 className="mt-6 text-sm font-semibold">Example {i + 1}</h3>
                    <pre className="mt-2 overflow-x-auto rounded-lg border border-border bg-surface p-4 font-mono text-xs">
{`Input:  ${ex.input}\nOutput: ${ex.output}${ex.explanation ? `\nExplanation: ${ex.explanation}` : ""}`}
                    </pre>
                  </div>
                ))}

                {problem.constraints && (
                  <>
                    <h3 className="mt-6 text-sm font-semibold">Constraints</h3>
                    <pre className="mt-2 whitespace-pre-wrap rounded-lg border border-border bg-surface p-4 font-mono text-xs text-muted-foreground">{problem.constraints}</pre>
                  </>
                )}
              </div>
            </div>
          </div>

          <div
            className="hidden cursor-col-resize items-stretch justify-center border-border bg-border/40 md:flex"
            onPointerDown={(event) => {
              draggingRef.current = true;
              document.body.style.cursor = "col-resize";
              document.body.style.userSelect = "none";
              event.preventDefault();
            }}
            aria-label="Resize panels"
            role="separator"
            style={{ gridColumn: "2 / 3" }}
          >
            <div className="mx-auto my-3 w-[3px] rounded-full bg-border transition-colors hover:bg-primary/70" />
          </div>

          <div ref={rightPaneRef} className="flex min-h-[55vh] min-w-0 flex-1 flex-col overflow-hidden md:min-h-0" style={{ gridColumn: "3 / 4" }}>
            <div className="flex items-center justify-between border-b border-border bg-card/40 px-3 py-2">
              <div className="relative">
                <select
                  value={lang}
                  onChange={(e) => switchLang(e.target.value as Lang)}
                  className="appearance-none rounded-md border border-border bg-surface py-1 pl-3 pr-7 text-xs focus:outline-none"
                >
                  {LANGS.map((l) => <option key={l}>{l}</option>)}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-muted-foreground" />
              </div>
              <span className="text-[11px] text-muted-foreground">Judge0 · live execution</span>
            </div>

            <div className="thin-scrollbar flex-1 overflow-auto border-b border-border" style={{ minHeight: 180 }}>
              <Editor
                height="100%"
                language={lang === "C++" ? "cpp" : lang === "Python" ? "python" : lang === "Java" ? "java" : "javascript"}
                value={code}
                onChange={(v) => setCode(v ?? "")}
                theme="vs-dark"
                options={{
                  fontSize: 13,
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 2,
                  fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            
                  scrollbar: {
                    verticalScrollbarSize: 4,
                    horizontalScrollbarSize: 4,
                  },
                }}
              />
            </div>

            <div
              className="hidden h-2 cursor-row-resize items-center justify-center border-y border-border bg-border/40 md:flex"
              onPointerDown={(event) => {
                draggingBottomRef.current = true;
                document.body.style.cursor = "row-resize";
                document.body.style.userSelect = "none";
                event.preventDefault();
              }}
              role="separator"
              aria-label="Resize code and results panels"
            >
              <div className="h-1 w-16 rounded-full bg-border transition-colors hover:bg-primary/70" />
            </div>

            <div className="overflow-hidden border-t border-border bg-card/40" style={{ height: bottomPanelHeight }}>
              <div className="flex items-center gap-1 px-2 pt-2">
                {([
                  ["tests", "Sample Tests"],
                  ["output", "Output"],
                  ["custom", "Custom Input"],
                  ["subs", "Result"],
                ] as const).map(([k, label]) => (
                  <button
                    key={k}
                    onClick={() => setTab(k)}
                    className={`rounded-t-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      tab === k ? "bg-background text-foreground" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="h-[calc(100%-2.5rem)] overflow-y-auto border-t border-border bg-background p-4 text-xs">
                {tab === "tests" && (
                  <div className="space-y-2">
                    {samples.length === 0 && <p className="text-muted-foreground">No sample test cases.</p>}
                    {samples.map((t: { stdin: string; expected_output: string }, i: number) => (
                      <div key={i} className="rounded-md border border-border bg-surface px-3 py-2">
                        <div className="font-mono text-[11px] text-muted-foreground">stdin: <span className="text-foreground">{t.stdin || "(empty)"}</span></div>
                        <div className="font-mono text-[11px] text-muted-foreground">expected: <span className="text-foreground">{t.expected_output}</span></div>
                      </div>
                    ))}
                  </div>
                )}
                {tab === "output" && (
                  <div className="space-y-3">
                    <div className="rounded-2xl border border-border bg-card p-4 shadow-card">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-semibold">Run output</h4>
                        <span className="text-[11px] text-muted-foreground">Sample inputs and outputs are shown here</span>
                      </div>
                      {!runResults && !running && <p className="mt-3 text-sm text-muted-foreground">Click <span className="text-foreground">Run</span> to execute against sample test cases.</p>}
                      {running && <div className="mt-3 flex items-center gap-2 text-muted-foreground"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Running on Judge0…</div>}
                    </div>

                    {runResults?.map((r, i) => (
                      <div key={i} className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
                        <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
                          <div className="flex items-center gap-2">
                            {r.passed ? <CheckCircle2 className="h-3.5 w-3.5 text-success" /> : <XCircle className="h-3.5 w-3.5 text-destructive" />}
                            <span className="text-xs font-semibold">{r.status}</span>
                          </div>
                          <span className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${r.passed ? "bg-success/15 text-success" : "bg-destructive/10 text-destructive"}`}>
                            Sample {i + 1}
                          </span>
                        </div>
                        <div className="grid gap-2 px-4 py-4 text-[11px]">
                          <div className="rounded-xl border border-border bg-background/80 p-3 font-mono text-muted-foreground">stdin: <span className="text-foreground">{r.stdin || "(empty)"}</span></div>
                          <div className="rounded-xl border border-border bg-background/80 p-3 font-mono text-muted-foreground">expected: <span className="text-foreground">{r.expected || "(none)"}</span></div>
                          <div className="rounded-xl border border-border bg-background/80 p-3 font-mono text-muted-foreground">your output: <span className="text-foreground">{r.actual}</span></div>
                        </div>
                        {r.stderr && <pre className="border-t border-border bg-background px-4 py-3 whitespace-pre-wrap font-mono text-[10px] text-destructive">{r.stderr}</pre>}
                        {r.compile_output && <pre className="border-t border-border bg-background px-4 py-3 whitespace-pre-wrap font-mono text-[10px] text-warning">{r.compile_output}</pre>}
                      </div>
                    ))}
                  </div>
                )}
                {tab === "custom" && (
                  <div className="space-y-3">
                    <div className="rounded-2xl border border-border bg-card p-4 shadow-card">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <h4 className="text-sm font-semibold">Custom input tester</h4>
                          <p className="mt-1 text-xs text-muted-foreground">Paste your own stdin here and run the solution against it.</p>
                        </div>
                        <button
                          onClick={handleCustomTest}
                          disabled={customRunning || running || submitting || !customInput.trim()}
                          className="inline-flex items-center gap-1.5 rounded-md bg-gradient-primary px-3 py-2 text-xs font-medium text-primary-foreground shadow-glow disabled:opacity-50"
                        >
                          {customRunning ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
                          Test input
                        </button>
                      </div>
                      <textarea
                        value={customInput}
                        onChange={(e) => setCustomInput(e.target.value)}
                        placeholder="Enter custom stdin here..."
                        rows={5}
                        className="mt-3 w-full rounded-xl border border-border bg-background p-3 font-mono text-xs outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/50"
                      />
                    </div>

                    {customRunning && <div className="flex items-center gap-2 text-muted-foreground"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Running custom input…</div>}

                    {customResults?.map((r, i) => (
                      <div key={i} className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
                        <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Play className="h-3.5 w-3.5 text-primary" />
                            <span className="text-xs font-semibold">Custom input output</span>
                          </div>
                          <span className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${r.passed ? "bg-success/15 text-success" : "bg-destructive/10 text-destructive"}`}>
                            Custom input
                          </span>
                        </div>
                        <div className="grid gap-2 px-4 py-4 text-[11px]">
                          <div className="rounded-xl border border-border bg-background/80 p-3 font-mono text-muted-foreground">input: <span className="text-foreground">{customInput || "(empty)"}</span></div>
                          <div className="rounded-xl border border-border bg-background/80 p-3 font-mono text-muted-foreground">output: <span className="text-foreground">{r.actual || "(empty)"}</span></div>
                        </div>
                        {r.stderr && <pre className="border-t border-border bg-background px-4 py-3 whitespace-pre-wrap font-mono text-[10px] text-destructive">{r.stderr}</pre>}
                        {r.compile_output && <pre className="border-t border-border bg-background px-4 py-3 whitespace-pre-wrap font-mono text-[10px] text-warning">{r.compile_output}</pre>}
                      </div>
                    ))}

                    {!customRunning && !customResults && (
                      <p className="text-xs text-muted-foreground">Enter input and press <span className="text-foreground">Test input</span> to run with your own stdin. Verdict labels are hidden here.</p>
                    )}
                  </div>
                )}
                {tab === "subs" && (
                  <div className="space-y-3">
                    {!submitResult && <p className="text-muted-foreground">Submit your code to see verdict.</p>}
                    {submitResult && (
                      <>
                        <div className={`overflow-hidden rounded-2xl border ${submitResult.status === "accepted" ? "border-success/30 bg-success/10" : "border-border bg-surface/70"}`}>
                          <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
                            <div>
                              <p className="text-[11px] uppercase tracking-[0.24em] text-muted-foreground">Submission verdict</p>
                              <h3 className="mt-1 text-sm font-semibold">{submitResult.status.replace(/_/g, " ")}</h3>
                            </div>
                            <div className={`rounded-full px-3 py-1 text-[11px] font-medium ${submitResult.status === "accepted" ? "bg-success/15 text-success" : "bg-destructive/10 text-destructive"}`}>
                              {submitResult.passed}/{submitResult.total} passed
                            </div>
                          </div>
                          <div className="grid grid-cols-3 gap-3 px-4 py-4 text-xs text-muted-foreground">
                            <div className="rounded-xl border border-border bg-background/80 p-3">
                              <div className="text-[10px] uppercase tracking-[0.2em]">Runtime</div>
                              <div className="mt-1 text-sm font-semibold text-foreground">{submitResult.runtimeMs} ms</div>
                            </div>
                            <div className="rounded-xl border border-border bg-background/80 p-3">
                              <div className="text-[10px] uppercase tracking-[0.2em]">Memory</div>
                              <div className="mt-1 text-sm font-semibold text-foreground">{submitResult.memoryKb} KB</div>
                            </div>
                            <div className="rounded-xl border border-border bg-background/80 p-3">
                              <div className="text-[10px] uppercase tracking-[0.2em]">Status</div>
                              <div className="mt-1 text-sm font-semibold text-foreground">{submitResult.status.replace(/_/g, " ")}</div>
                            </div>
                          </div>
                        </div>

                        {Array.isArray(submitResult.caseResults) && submitResult.caseResults.length > 0 && (
                          <div className="rounded-2xl border border-border bg-card p-4 shadow-card">
                            <div className="flex items-center justify-between">
                              <h4 className="text-sm font-semibold">Passed test cases</h4>
                              <span className="text-[11px] text-muted-foreground">Inputs and outputs are hidden</span>
                            </div>
                            <div className="mt-3 space-y-2">
                              {submitResult.caseResults.filter((c) => c.passed).map((c) => {
                                const open = !!expandedCases[c.index];
                                return (
                                  <button
                                    key={c.index}
                                    type="button"
                                    onClick={() => setExpandedCases((prev) => ({ ...prev, [c.index]: !prev[c.index] }))}
                                    className="w-full rounded-2xl border border-success/20 bg-gradient-to-r from-success/10 via-background to-success/5 p-4 text-left shadow-[0_10px_30px_-16px_rgba(34,197,94,0.45)] transition-transform hover:-translate-y-0.5"
                                  >
                                    <div className="flex items-center justify-between gap-3">
                                      <div className="flex items-center gap-3">
                                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-success/15 text-success">
                                          <CheckCircle2 className="h-4 w-4" />
                                        </span>
                                        <div>
                                          <p className="text-sm font-semibold text-foreground">Test Case {c.index} passed</p>
                                          <p className="text-[11px] text-muted-foreground">Tap to {open ? "collapse" : "expand"} case details</p>
                                        </div>
                                      </div>
                                      <span className="rounded-full bg-success/15 px-3 py-1 text-[11px] font-medium text-success">Passed</span>
                                    </div>

                                    {open && (
                                      <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-muted-foreground sm:grid-cols-3">
                                        <div className="rounded-xl border border-border bg-background/70 p-3">
                                          <div className="text-[10px] uppercase tracking-[0.2em]">Case</div>
                                          <div className="mt-1 text-sm font-semibold text-foreground">#{c.index}</div>
                                        </div>
                                        <div className="rounded-xl border border-border bg-background/70 p-3">
                                          <div className="text-[10px] uppercase tracking-[0.2em]">Runtime</div>
                                          <div className="mt-1 text-sm font-semibold text-foreground">{c.runtimeMs ?? 0} ms</div>
                                        </div>
                                        <div className="rounded-xl border border-border bg-background/70 p-3">
                                          <div className="text-[10px] uppercase tracking-[0.2em]">Memory</div>
                                          <div className="mt-1 text-sm font-semibold text-foreground">{c.memoryKb ?? 0} KB</div>
                                        </div>
                                      </div>
                                    )}
                                  </button>
                                );
                              })}
                              {submitResult.caseResults.every((c) => !c.passed) && (
                                <p className="text-xs text-muted-foreground">No test cases passed yet.</p>
                              )}
                            </div>
                          </div>
                        )}

                        {submitResult.firstFail && (
                          <div className="rounded-2xl border border-border bg-card p-4 shadow-card">
                            <div className="flex items-center gap-2 text-xs font-medium text-warning">
                              <XCircle className="h-4 w-4" /> First failing case detected
                            </div>
                            <p className="mt-2 text-xs text-muted-foreground">Case inputs stay hidden in submission mode. Use Run to inspect sample I/O.</p>
                          </div>
                        )}

                        {submitResult.errorMessage && !submitResult.firstFail && (
                          <pre className="rounded-2xl border border-destructive/30 bg-destructive/10 p-4 whitespace-pre-wrap font-mono text-xs text-destructive">
                            {submitResult.errorMessage}
                          </pre>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
    </div>
  );
}

function ProblemPage() {
  const isEmbedded = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("embed") === "1";

  if (isEmbedded) {
    return (
      <RequireAuth>
        <SidebarProvider>
          <div className="min-h-screen w-full">
            <InnerProblemPage />
          </div>
        </SidebarProvider>
      </RequireAuth>
    );
  }

  return (
    <RequireAuth>
      <SidebarProvider>
        <div className="flex min-h-screen w-full">
          <AppSidebar />
          <div className="flex min-h-screen flex-1 flex-col">
            <InnerProblemPage />
          </div>
        </div>
      </SidebarProvider>
    </RequireAuth>
  );
}




