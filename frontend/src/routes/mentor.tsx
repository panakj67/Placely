import { createFileRoute, redirect } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { Bot, Send, Sparkles, User, TrendingDown, TrendingUp, Target, Loader2, Brain, RefreshCw, CalendarCheck2, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { analyzePerformance, createMentorConversation, getDailyPlan, regenerateDailyPlan, type MentorInsights } from "@/server/mentor.functions";
import { requireAuthUser } from "@/lib/backendAuth";
import { toast } from "sonner";
import { mentorApi } from "@/api/mentorApi";
import { useServerFn } from "@/lib/reactStartShim";
import { PremiumConfirmDialog } from "@/components/admin/PremiumConfirmDialog";

export const Route = createFileRoute("/mentor")({
  beforeLoad: async () => {
    const user = await requireAuthUser();
    if (!user) throw redirect({ to: "/auth", search: { redirect: "/mentor" } });
  },
  component: Mentor,
});

type Msg = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "What should I study today?",
  "Make me a 7-day plan",
  "Why am I weak in this topic?",
  "Am I ready for TCS NQT?",
];
const MENTOR_CONVERSATION_KEY = "mentor:conversationId";

function renderAssistantContent(content: string) {
  const lines = String(content || "").split("\n");
  const nodes: ReactNode[] = [];
  let bullets: string[] = [];
  let hasStructuredInput = false;

  const flushBullets = (key: string) => {
    if (!bullets.length) return;
    nodes.push(
      <ul key={key} className="my-2 space-y-1.5 pl-4 text-sm">
        {bullets.map((b, idx) => (
          <li key={`${key}-${idx}`} className="list-disc marker:text-primary">
            {b}
          </li>
        ))}
      </ul>
    );
    bullets = [];
  };

  lines.forEach((raw, idx) => {
    const line = raw.trim();
    if (!line) {
      flushBullets(`bullets-${idx}`);
      nodes.push(<div key={`sp-${idx}`} className="h-1" />);
      return;
    }

    if (line.startsWith("- ")) {
      hasStructuredInput = true;
      bullets.push(line.slice(2).trim());
      return;
    }

    flushBullets(`bullets-${idx}`);
    const headingMatch = line.match(/^\*\*(.+?)\*\*$/);
    if (headingMatch) {
      hasStructuredInput = true;
      nodes.push(
        <p key={`h-${idx}`} className="mt-1 font-semibold text-foreground">
          {headingMatch[1]}
        </p>
      );
      return;
    }

    const inlineBold = line.split(/(\*\*[^*]+\*\*)/g).map((part, pidx) => {
      if (part.startsWith("**") && part.endsWith("**")) return <strong key={`b-${idx}-${pidx}`}>{part.slice(2, -2)}</strong>;
      return <span key={`t-${idx}-${pidx}`}>{part}</span>;
    });

    nodes.push(
      <p key={`p-${idx}`} className="text-sm leading-relaxed text-foreground/95">
        {inlineBold}
      </p>
    );
  });

  flushBullets("bullets-end");

  // If assistant returned one dense paragraph without markdown structure,
  // auto-format into concise intro + bullet action points + highlighted close.
  if (!hasStructuredInput) {
    const compact = String(content || "").replace(/\s+/g, " ").trim();
    if (compact.length > 180) {
      const sentences = compact
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);

      if (sentences.length >= 3) {
        const intro = sentences[0];
        const outro = sentences[sentences.length - 1];
        const middle = sentences.slice(1, -1);
        return [
          <p key="auto-intro" className="text-sm leading-relaxed text-foreground/95">{intro}</p>,
          <ul key="auto-bullets" className="my-2 space-y-1.5 pl-4 text-sm">
            {middle.map((m, idx) => (
              <li key={`auto-${idx}`} className="list-disc marker:text-primary">{m}</li>
            ))}
          </ul>,
          <p key="auto-outro" className="rounded-lg border border-primary/25 bg-primary/10 px-3 py-2 text-sm font-medium text-foreground">
            {outro}
          </p>,
        ];
      }
    }
  }

  return nodes;
}

function Mentor() {
  const analyzeFn = useServerFn(analyzePerformance);
  const createConversationFn = useServerFn(createMentorConversation);
  const getDailyPlanFn = useServerFn(getDailyPlan);
  const regenerateDailyPlanFn = useServerFn(regenerateDailyPlan);

  const [insights, setInsights] = useState<MentorInsights | null>(null);
  const [loadingInsights, setLoadingInsights] = useState(true);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [dailyPlan, setDailyPlan] = useState<any>(null);
  const [loadingPlan, setLoadingPlan] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const loadInsights = async () => {
    setLoadingInsights(true);
    try {
      const data = await analyzeFn();
      setInsights(data);
      return data;
    } catch (e) {
      console.error(e);
      toast.error("Couldn't load your insights");
      return null;
    } finally {
      setLoadingInsights(false);
    }
  };

  const loadDailyPlan = async (regenerate = false) => {
    setLoadingPlan(true);
    try {
      const data = regenerate ? await regenerateDailyPlanFn() : await getDailyPlanFn();
      setDailyPlan(data);
    } catch (e) {
      console.error(e);
      toast.error("Couldn't load daily plan");
    } finally {
      setLoadingPlan(false);
    }
  };

  useEffect(() => {
    const boot = async () => {
      const insightData = await loadInsights();
      await loadDailyPlan(false);
      const storedId = typeof window !== "undefined" ? window.localStorage.getItem(MENTOR_CONVERSATION_KEY) : null;
      let activeConversationId: string | null = storedId;

      if (storedId) {
        try {
          const history = await mentorApi.getMessages(storedId);
          const rows = history?.data?.messages || [];
          const mapped = rows.map((m: any) => ({ role: m.role === "assistant" ? "assistant" : "user", content: String(m.content || "") })) as Msg[];
          if (mapped.length) setMessages(mapped);
          else if (insightData) setMessages([{ role: "assistant", content: greetingFor(insightData) }]);
          activeConversationId = storedId;
        } catch {
          activeConversationId = null;
        }
      }

      if (!activeConversationId) {
        const r: any = await createConversationFn({ data: { title: "Mentor Chat" } });
        activeConversationId = r?.conversation?._id || r?.conversation?.id || null;
        if (activeConversationId && typeof window !== "undefined") window.localStorage.setItem(MENTOR_CONVERSATION_KEY, activeConversationId);
        if (insightData) setMessages([{ role: "assistant", content: greetingFor(insightData) }]);
      }

      setConversationId(activeConversationId);
    };

    boot().catch(() => setConversationId(null));
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, streaming]);

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || streaming) return;

    const next: Msg[] = [...messages, { role: "user", content: trimmed }];
    setMessages(next);
    setInput("");
    setStreaming(true);

    let assistantSoFar = "";
    setMessages((m) => [...m, { role: "assistant", content: "" }]);

    const upsert = (chunk: string) => {
      assistantSoFar += chunk;
      setMessages((prev) => {
        const copy = [...prev];
        copy[copy.length - 1] = { role: "assistant", content: assistantSoFar };
        return copy;
      });
    };

    try {
      const payload: any = { message: trimmed, messages: next.slice(-4), insights };
      if (conversationId) payload.conversationId = conversationId;
      const { data } = await mentorApi.chat(payload);
      const text = typeof data === "string" ? data : (data?.reply ?? data?.envelope?.replyText ?? data?.message ?? "");
      upsert(text || "I couldn't generate a response right now.");
    } catch (e) {
      console.error(e);
      toast.error(e instanceof Error ? e.message : "Chat failed");
      setMessages((m) => m.slice(0, -1));
    } finally {
      setStreaming(false);
    }
  };

  const clearHistory = async () => {
    try {
      if (conversationId) await mentorApi.deleteConversation(conversationId);
      const r: any = await createConversationFn({ data: { title: "Mentor Chat" } });
      const newConversationId = r?.conversation?._id || r?.conversation?.id || null;
      setConversationId(newConversationId);
      if (newConversationId && typeof window !== "undefined") window.localStorage.setItem(MENTOR_CONVERSATION_KEY, newConversationId);
      if (insights) setMessages([{ role: "assistant", content: greetingFor(insights) }]);
      else setMessages([]);
      toast.success("Mentor chat history cleared");
    } catch (e) {
      console.error(e);
      toast.error("Failed to clear chat history");
    }
  };

  return (
    <AppShell>
      <div className="mx-auto grid h-[calc(100vh-3.5rem)] w-full max-w-7xl grid-cols-1 gap-4 px-4 py-6 lg:grid-cols-[340px_1fr]">
        <aside className="flex h-full flex-col gap-3 overflow-y-auto rounded-2xl border border-border bg-card/40 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Brain className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold">Your performance</h2>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => setConfirmClearOpen(true)} className="rounded-md p-1.5 text-muted-foreground hover:bg-surface hover:text-foreground" title="Clear history">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
              <button onClick={loadInsights} disabled={loadingInsights} className="rounded-md p-1.5 text-muted-foreground hover:bg-surface hover:text-foreground" title="Re-analyze">
                <RefreshCw className={`h-3.5 w-3.5 ${loadingInsights ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          {loadingInsights && !insights ? (
            <div className="flex items-center gap-2 text-xs text-muted-foreground"><Loader2 className="h-3 w-3 animate-spin" /> Analyzing…</div>
          ) : insights ? (
            <>
              <div className="rounded-xl border border-primary/20 bg-primary/5 p-3 text-xs leading-relaxed">{insights.summary}</div>
              <Stat label="Readiness" value={`${insights.readinessScore ?? 0}/100`} sub="AI readiness score" />
              <Stat label="MCQ accuracy" value={`${insights.mcq?.accuracy ?? 0}%`} sub={`${insights.mcq?.total ?? 0} attempted`} />
              <Stat label="Streak" value={`${insights.streak?.current ?? 0}d`} sub={`best ${insights.streak?.longest ?? 0}d`} />

              <div className="mt-2 rounded-xl border border-border bg-surface p-3">
                <div className="mb-2 flex items-center justify-between">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-primary">
                    <CalendarCheck2 className="h-3 w-3" /> Daily mission
                  </p>
                  <button onClick={() => loadDailyPlan(true)} disabled={loadingPlan} className="text-[11px] text-primary hover:underline">Regenerate</button>
                </div>
                {loadingPlan ? <p className="text-xs text-muted-foreground">Loading plan...</p> : (
                  <div className="space-y-2">
                    {(dailyPlan?.tasks || []).map((t: any, idx: number) => (
                      <div key={idx} className="rounded-lg border border-primary/20 bg-card p-2.5 text-[11px]">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-semibold text-foreground">
                            {t.title}{t.topic ? `: ${t.topic}` : ""}
                          </p>
                          <span className="rounded-full border border-primary/25 bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                            {t.estimatedMinutes}m
                          </span>
                        </div>
                        <p className="mt-1 text-muted-foreground">
                          <span className="font-medium text-foreground/90">AI Target: </span>
                          {t.aiReason}
                        </p>
                        {t?._trace && (
                          <p className="mt-1 text-[10px] text-muted-foreground">
                            Confidence {Math.round((Number(t._trace.confidence_score || 0)) * 100)}% · source {t._trace.primary_signal || t._trace.source}
                          </p>
                        )}
                      </div>
                    ))}
                    {!dailyPlan?.tasks?.length && <p className="text-xs text-muted-foreground">No plan yet.</p>}
                  </div>
                )}
              </div>

              {(insights.weakTopics ?? []).length > 0 && (
                <div className="mt-2">
                  <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-warning"><TrendingDown className="h-3 w-3" /> Weak topics</p>
                  <div className="space-y-1.5">
                    {(insights.weakTopics ?? []).map((t) => (
                      <div key={`${t.category}-${t.topic}`} className="flex items-center justify-between rounded-lg border border-warning/20 bg-warning/5 px-2.5 py-1.5 text-[11px]"><span className="truncate">{t.topic}</span><span className="font-semibold text-warning">{t.accuracy}%</span></div>
                    ))}
                  </div>
                </div>
              )}

              {(insights.strongTopics ?? []).length > 0 && (
                <div className="mt-1">
                  <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-success"><TrendingUp className="h-3 w-3" /> Strong topics</p>
                  <div className="space-y-1.5">
                    {(insights.strongTopics ?? []).map((t) => (
                      <div key={`${t.category}-${t.topic}`} className="flex items-center justify-between rounded-lg border border-success/20 bg-success/5 px-2.5 py-1.5 text-[11px]"><span className="truncate">{t.topic}</span><span className="font-semibold text-success">{t.accuracy}%</span></div>
                    ))}
                  </div>
                </div>
              )}

              {(insights.nextSteps ?? []).length > 0 && (
                <div className="mt-1">
                  <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-primary"><Target className="h-3 w-3" /> Next steps</p>
                  <ul className="space-y-1.5 text-[11px] leading-relaxed text-muted-foreground">
                    {(insights.nextSteps ?? []).map((s, i) => (<li key={i} className="flex gap-2"><span className="text-primary">•</span> <span>{s}</span></li>))}
                  </ul>
                </div>
              )}
            </>
          ) : null}
        </aside>

        <section className="flex h-full min-h-0 flex-col">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-primary shadow-glow"><Bot className="h-5 w-5 text-primary-foreground" /></div>
            <div><h1 className="text-xl font-semibold tracking-tight">PrepMate</h1><p className="text-xs text-muted-foreground">Mentor that uses your real data.</p></div>
            <button
              onClick={() => setConfirmClearOpen(true)}
              className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-2 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
              title="Clear history"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear History
            </button>
          </div>

          <div ref={scrollRef} className="min-h-0 flex-1 space-y-4 overflow-y-auto rounded-2xl border border-border bg-card/40 p-5">
            {messages.map((m, i) => (
              <div key={i} className={`flex gap-3 animate-fade-in ${m.role === "user" ? "justify-end" : ""}`}>
                {m.role === "assistant" && (<div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary"><Sparkles className="h-3.5 w-3.5" /></div>)}
                <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.role === "user" ? "whitespace-pre-wrap bg-gradient-primary text-primary-foreground" : "border border-border bg-surface"}`}>
                  {m.role === "assistant"
                    ? (m.content ? renderAssistantContent(m.content) : (streaming && i === messages.length - 1 ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : ""))
                    : (m.content || (streaming && i === messages.length - 1 ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : ""))}
                </div>
                {m.role === "user" && (<div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border bg-surface"><User className="h-3.5 w-3.5 text-muted-foreground" /></div>)}
              </div>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => send(s)} disabled={streaming} className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground disabled:opacity-50">{s}</button>
            ))}
          </div>

          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="mt-3 flex items-center gap-2 rounded-xl border border-border bg-card p-2 shadow-card focus-within:border-primary/40">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask anything about your prep…" disabled={streaming} className="flex-1 bg-transparent px-3 text-sm placeholder:text-muted-foreground focus:outline-none disabled:opacity-50" />
            <button type="submit" disabled={streaming || !input.trim()} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-gradient-primary px-3 text-sm font-medium text-primary-foreground shadow-glow disabled:opacity-50">
              {streaming ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              {streaming ? "Thinking" : "Send"}
            </button>
          </form>
        </section>
      </div>

      <PremiumConfirmDialog
        open={confirmClearOpen}
        title="Clear Mentor History"
        description="This will permanently clear your current mentor conversation history. This action cannot be undone."
        confirmLabel="Clear History"
        onCancel={() => setConfirmClearOpen(false)}
        onConfirm={async () => {
          setConfirmClearOpen(false);
          await clearHistory();
        }}
      />
    </AppShell>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-border bg-surface px-3 py-2">
      <div>
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className="text-base font-semibold">{value}</p>
      </div>
      <span className="text-[10px] text-muted-foreground">{sub}</span>
    </div>
  );
}

function greetingFor(d: MentorInsights): string {
  if ((d.mcq?.total ?? 0) === 0 && (d.dsa?.attempted ?? 0) === 0) {
    return "Hey, I don't have enough data yet. Solve 1 DSA + 5 MCQs today and I’ll adapt your plan.";
  }
  if (d.weakTopics?.[0]) {
    return `Your weakest area is ${d.weakTopics[0].topic} at ${d.weakTopics[0].accuracy}% accuracy. Want a focused plan for it?`;
  }
  return `You are at ${d.mcq?.accuracy ?? 0}% MCQ accuracy. Ask me what to push next.`;
}
