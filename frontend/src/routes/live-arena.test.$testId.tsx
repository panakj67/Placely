import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import liveArenaApi from "@/api/liveArenaApi";
import { getAuthToken, requireAuthUser } from "@/lib/backendAuth";
import { getLiveArenaSocket } from "@/lib/liveArenaSocket";
import { Clock3, Radio, Trophy, X } from "lucide-react";

export const Route = createFileRoute("/live-arena/test/$testId")({
  beforeLoad: async () => {
    const user = await requireAuthUser();
    if (!user) throw redirect({ to: "/auth" });
  },
  component: LiveArenaTestPage,
});

function fmt(seconds: number) {
  const clamped = Math.max(0, seconds);
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function LiveArenaTestPage() {
  const { testId } = Route.useParams();
  const [phase, setPhase] = useState("joining");
  const [blockedMessage, setBlockedMessage] = useState("This LIVE test is not active right now.");
  const [test, setTest] = useState<any>(null);
  const [attemptId, setAttemptId] = useState("");
  const [questions, setQuestions] = useState<any[]>([]);
  const [codingProblems, setCodingProblems] = useState<any[]>([]);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [attemptState, setAttemptState] = useState<any>({ sectionDeadlines: {}, lockedSections: [], currentSection: null, sectionOrder: [] });
  const [sectionTimeLeft, setSectionTimeLeft] = useState(0);
  const [board, setBoard] = useState<any[]>([]);
  const [myRank, setMyRank] = useState<number | null>(null);
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  useEffect(() => {
    liveArenaApi.joinLiveTest(testId)
      .then(() => liveArenaApi.startAttempt(testId))
      .then((res) => {
        setAttemptId(res.data.attemptId);
        setQuestions(res.data.questions || []);
        setCodingProblems(res.data.codingProblems || []);
        setAnswers(res.data.answers || {});
        setAttemptState(res.data.attemptState || {});
        setTest(res.data.test);
        setPhase("exam");
      })
      .catch((error) => {
        const serverMessage = error?.response?.data?.message;
        if (serverMessage) setBlockedMessage(serverMessage);
        setPhase("blocked");
      });
  }, [testId]);

  const sectionOrder = attemptState.sectionOrder || test?.sections?.map((s: any) => s.key) || [];
  const currentSection = attemptState.currentSection || sectionOrder[0] || null;
  const lockedSections = attemptState.lockedSections || [];

  const visibleQuestions = useMemo(() => questions.filter((q) => q.sectionKey === currentSection), [questions, currentSection]);
  const visibleCodingProblems = useMemo(
    () => codingProblems.filter((p) => String(p.sectionKey || "") === String(currentSection || "")),
    [codingProblems, currentSection]
  );
  const answeredCount = useMemo(() => Object.keys(answers || {}).length, [answers]);
  const currentSectionIndex = sectionOrder.indexOf(currentSection);
  const nextSectionKey = currentSectionIndex >= 0 ? sectionOrder[currentSectionIndex + 1] : null;
  const currentSectionType = useMemo(
    () => (test?.sections || []).find((s: any) => String(s.key) === String(currentSection))?.type || "mcq",
    [test?.sections, currentSection]
  );
  const [activeCodingSlug, setActiveCodingSlug] = useState("");

  useEffect(() => {
    const first = visibleCodingProblems[0]?.problem?.slug || "";
    if (!first) {
      setActiveCodingSlug("");
      return;
    }
    const exists = visibleCodingProblems.some((p) => String(p?.problem?.slug || "") === String(activeCodingSlug));
    if (!exists) setActiveCodingSlug(first);
  }, [visibleCodingProblems, activeCodingSlug]);

  useEffect(() => {
    if (phase !== "exam" || !currentSection) return;
    const interval = setInterval(() => {
      const deadline = Number(attemptState.sectionDeadlines?.[currentSection] || 0);
      const left = deadline ? Math.max(0, Math.floor((deadline - Date.now()) / 1000)) : 0;
      setSectionTimeLeft(left);
      if (left <= 0 && !lockedSections.includes(currentSection)) {
        const idx = sectionOrder.indexOf(currentSection);
        const nextSection = idx >= 0 ? sectionOrder[idx + 1] : null;
        const nextLocked = [...lockedSections, currentSection];
        setAttemptState((prev: any) => ({ ...prev, lockedSections: nextLocked, currentSection: nextSection || null }));
        liveArenaApi
          .antiCheat(testId, { type: "section_auto_lock", details: `Section ${currentSection} locked by timer` })
          .catch(() => {});
        liveArenaApi
          .saveState(testId, { currentSection: nextSection || null, lockedSections: nextLocked })
          .catch(() => {});
        if (!nextSection) handleSubmit();
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [phase, currentSection, attemptState.sectionDeadlines, lockedSections, sectionOrder, testId]);

  useEffect(() => {
    if (phase !== "exam") return;
    const onVisibility = () => {
      if (document.hidden) liveArenaApi.antiCheat(testId, { type: "tab_switch", details: "visibilitychange" }).catch(() => {});
    };
    const onCopy = (event: ClipboardEvent) => {
      event.preventDefault();
      liveArenaApi.antiCheat(testId, { type: "copy_paste_attempt", details: "copy blocked" }).catch(() => {});
    };
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("copy", onCopy as EventListener);
    document.addEventListener("paste", onCopy as EventListener);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("copy", onCopy as EventListener);
      document.removeEventListener("paste", onCopy as EventListener);
    };
  }, [phase, testId]);

  useEffect(() => {
    if (phase !== "exam") return;
    const token = getAuthToken();
    if (!token) return;
    const socket = getLiveArenaSocket(token);
    socket.emit("live:join-room", { liveTestId: testId });
    socket.on("live:leaderboard:update", (payload) => setBoard(payload.entries || []));
    const beat = setInterval(() => socket.emit("live:heartbeat"), 10000);
    return () => {
      clearInterval(beat);
      socket.off("live:leaderboard:update");
    };
  }, [phase, testId]);

  useEffect(() => {
    liveArenaApi.getLeaderboard(testId).then((res) => {
      setBoard(res.data.entries || []);
      setMyRank(res.data.myRank);
    }).catch(() => {});
  }, [testId]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type !== "live-arena:coding-submit") return;
      const payload = event.data?.payload || {};
      liveArenaApi.saveCodingProgress(testId, payload).catch(() => {});
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [testId]);

  const updateAnswer = (questionId: string, value: any) => {
    if (!currentSection || lockedSections.includes(currentSection)) return;
    const next = { ...answers, [questionId]: value };
    setAnswers(next);
    liveArenaApi.saveAnswer(testId, { questionId, answer: value }).catch(() => {});
  };

  const goToSection = (key: string) => {
    if (key !== currentSection) return;
    setAttemptState((prev: any) => ({ ...prev, currentSection: key }));
    liveArenaApi.saveState(testId, { currentSection: key, lockedSections }).catch(() => {});
  };

  const submitCurrentSection = async () => {
    if (!currentSection || lockedSections.includes(currentSection)) return;
    const nextLocked = [...new Set([...(lockedSections || []), currentSection])];
    const nextCurrent = nextSectionKey || null;
    setAttemptState((prev: any) => ({ ...prev, lockedSections: nextLocked, currentSection: nextCurrent }));
    await liveArenaApi.saveState(testId, { currentSection: nextCurrent, lockedSections: nextLocked }).catch(() => {});
    if (!nextSectionKey) await handleSubmit();
  };

  const handleSubmit = async () => {
    const res = await liveArenaApi.submit(testId);
    const finalAttemptId = res.data.attemptId || attemptId;
    window.location.href = `/live-arena/result/${finalAttemptId}`;
  };

  if (phase === "joining") return <AppShell immersive><div className="p-8">Joining live test...</div></AppShell>;
  if (phase === "blocked") {
    return (
      <AppShell immersive>
        <div className="mx-auto max-w-3xl px-6 py-12">
          <div className="rounded-3xl border border-warning/30 bg-gradient-to-br from-warning/15 via-primary/10 to-transparent p-8 shadow-elevated">
            <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-warning/20 text-warning">
              <Clock3 className="h-6 w-6" />
            </div>
            <p className="text-xs uppercase tracking-[0.2em] text-warning">Live Arena Access</p>
            <h1 className="mt-2 text-2xl font-semibold">Test Is Not Active</h1>
            <p className="mt-3 text-sm text-muted-foreground">{blockedMessage}</p>
            <p className="mt-2 text-sm text-muted-foreground">You can join only during the active live window. Please check the start time and countdown on the arena page.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/live-arena" className="inline-flex items-center gap-2 rounded-lg bg-gradient-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
                <Radio className="h-4 w-4" /> Back to LIVE Arena
              </Link>
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell immersive>
      <div className="mx-auto max-w-7xl px-4 py-4">
        <div className="fixed right-4 top-3 z-40 sm:right-6">
          <div className="rounded-xl border border-warning/30 bg-background/95 px-3 py-2 text-right shadow-sm backdrop-blur">
            <p className="text-xs text-muted-foreground">Section Time Left</p>
            <p className="text-2xl font-bold text-warning">{fmt(sectionTimeLeft)}</p>
          </div>
        </div>
        <div className="mb-4 rounded-2xl border border-warning/30 bg-warning/10 px-4 py-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-warning">LIVE Arena</p>
              <h1 className="text-lg font-semibold">{test?.title}</h1>
              <p className="text-xs text-muted-foreground">Current section: {currentSection || "-"}</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Progress: {answeredCount}/{questions.length} answered</p>
        </div>

        <button
          onClick={() => setShowLeaderboard((v) => !v)}
          className="fixed right-0 top-1/2 z-40 -translate-y-1/2 rounded-l-lg border border-r-0 border-border bg-card px-2 py-3 text-xs font-medium shadow-md hover:bg-card/80"
        >
          <span className="inline-flex flex-col items-center gap-2">
            {showLeaderboard ? <X className="h-3.5 w-3.5" /> : <Trophy className="h-3.5 w-3.5" />}
            <span className="leading-[1.05] text-[10px]">
              {(showLeaderboard ? "HIDE" : "LEADERBOARD").split("").map((ch, idx) => (
                <span key={`${ch}-${idx}`} className="block text-center">{ch}</span>
              ))}
            </span>
          </span>
        </button>

        <div className="grid grid-cols-1 gap-4">
          <section className="rounded-2xl border border-border bg-card p-5">
            <div className="mb-4 flex flex-wrap gap-2">
              {(test?.sections || []).map((s: any) => (
                <button
                  key={s.key}
                  onClick={() => goToSection(s.key)}
                  disabled={s.key !== currentSection}
                  className={`rounded-md px-3 py-1 text-xs ${lockedSections.includes(s.key) ? "bg-muted text-muted-foreground" : s.key === currentSection ? "bg-primary text-primary-foreground" : "bg-surface text-muted-foreground"} ${s.key !== currentSection ? "cursor-not-allowed opacity-70" : ""}`}
                >
                  {s.name} ({s.durationMinutes}m)
                </button>
              ))}
            </div>

            {currentSectionType === "coding" ? (
              <div className="space-y-3">
                <div className="rounded-xl border border-border bg-surface p-3">
                  <p className="mb-3 text-xs uppercase tracking-[0.18em] text-muted-foreground">Coding Problems</p>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {visibleCodingProblems.map((cp: any, idx: number) => {
                      const slug = String(cp?.problem?.slug || "");
                      const active = slug && slug === activeCodingSlug;
                      return (
                        <button
                          key={cp.id || `${slug}-${idx}`}
                          onClick={() => slug && setActiveCodingSlug(slug)}
                          className={`min-w-[240px] rounded-lg border px-3 py-2 text-left ${active ? "border-primary bg-primary/10" : "border-border bg-card hover:bg-card/80"}`}
                        >
                          <p className="text-sm font-medium">{cp?.problem?.title || `Problem ${idx + 1}`}</p>
                          <p className="mt-1 text-xs text-muted-foreground">{cp?.problem?.topic || "General"} · {cp?.problem?.difficulty || "Mixed"}</p>
                        </button>
                      );
                    })}
                  </div>
                  {visibleCodingProblems.length === 0 && <p className="text-sm text-muted-foreground">No coding problems assigned in this section.</p>}
                </div>
                <div className="overflow-hidden rounded-xl border border-border bg-card">
                  {activeCodingSlug ? (
                    <iframe
                      title="Live Coding Workspace"
                      src={`/dsa/problem/${activeCodingSlug}?embed=1`}
                      className="h-[100vh] w-full"
                    />
                  ) : (
                    <div className="flex h-[100vh] items-center justify-center p-6 text-sm text-muted-foreground">
                      Select a coding problem to start solving.
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {visibleQuestions.map((q) => (
                  <div key={q.id} className="rounded-lg border border-border bg-surface p-3">
                    <p className="mb-2 text-xs text-primary">{q.topic} · {q.difficulty}</p>
                    <h2 className="text-sm font-medium">{q.prompt}</h2>
                    <div className="mt-3 space-y-2">
                      {q.type === "numerical" ? (
                        <input className="w-full rounded-md border border-border bg-card px-3 py-2" type="number" value={answers[q.id] ?? ""} onChange={(e) => updateAnswer(q.id, e.target.value)} disabled={lockedSections.includes(currentSection)} />
                      ) : q.options?.map((opt: string, idx: number) => (
                        <label key={`${q.id}-${idx}`} className="flex cursor-pointer items-center gap-2 rounded-md border border-border bg-card px-3 py-2">
                          <input
                            type={q.type === "multiple_correct" ? "checkbox" : "radio"}
                            name={q.id}
                            checked={q.type === "multiple_correct" ? (answers[q.id] || []).includes(idx) : Number(answers[q.id]) === idx}
                            disabled={lockedSections.includes(currentSection)}
                            onChange={(e) => {
                              if (q.type === "multiple_correct") {
                                const current = Array.isArray(answers[q.id]) ? answers[q.id] : [];
                                const next = e.target.checked ? [...current, idx] : current.filter((v: number) => v !== idx);
                                updateAnswer(q.id, next);
                              } else {
                                updateAnswer(q.id, idx);
                              }
                            }}
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
                {visibleQuestions.length === 0 && <p className="text-sm text-muted-foreground">No objective questions in this section.</p>}
              </div>
            )}

            <div className="mt-4 flex items-center gap-2">
              <button
                onClick={submitCurrentSection}
                disabled={!currentSection || lockedSections.includes(currentSection)}
                className="ml-auto rounded-lg bg-gradient-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
              >
                {nextSectionKey ? "Submit Section & Next" : "Submit Section & Finish Test"}
              </button>
            </div>
          </section>
        </div>

        {showLeaderboard && (
          <div className="fixed right-4 top-24 z-40 w-[360px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-3xl bg-gradient-to-br from-primary/20 via-primary-glow/10 to-transparent p-[1px] shadow-elevated">
            <div className="rounded-[calc(theme(borderRadius.3xl)-1px)] border border-border bg-card">
              <div className="relative mb-1 flex items-center justify-between border-b border-border px-4 py-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-primary">Live Arena</p>
                <h3 className="text-sm font-semibold">Leaderboard</h3>
              </div>
              <button
                onClick={() => setShowLeaderboard(false)}
                className="rounded-md p-1 text-muted-foreground hover:bg-surface hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-[56vh] overflow-y-auto px-4 pb-4 pr-3">
              <div className="overflow-hidden rounded-xl border border-border bg-card/95">
                <table className="min-w-full text-sm">
                  <thead className="bg-surface/80 text-xs uppercase tracking-[0.12em] text-muted-foreground">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium">Rank</th>
                      <th className="px-3 py-2 text-left font-medium">Name</th>
                      <th className="px-3 py-2 text-left font-medium">Points</th>
                    </tr>
                  </thead>
                  <tbody>
                    {board.slice(0, 10).map((row) => (
                      <tr key={`${row.rank}-${row.userId || row.userName}`} className="border-t border-border">
                        <td className="px-3 py-2">#{row.rank}</td>
                        <td className="px-3 py-2">{row.userName}</td>
                        <td className="px-3 py-2 font-semibold">{row.score}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="border-t border-border px-4 py-3">
              <p className="text-xs text-muted-foreground">You are currently ranked <span className="font-semibold text-foreground">#{myRank ?? "-"}</span></p>
            </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
