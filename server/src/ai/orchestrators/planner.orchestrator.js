import { getAIProvider } from "../providers/index.js";
import { buildUserSnapshot } from "../analytics/userSnapshot.analytics.js";
import { compressSnapshot } from "../context/sanitizer.js";
import { dailyPlanSchema } from "../schemas/output.schemas.js";
import { MentorDailyPlan } from "../../models/MentorDailyPlan.js";
import { logAgentExecution } from "./logging.js";

function getDateKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function buildTaskTrace({ confidence = 0.78, signal = "snapshot_v1" } = {}) {
  return {
    source: "planner_orchestrator_v1",
    computed_at: new Date().toISOString(),
    confidence_score: confidence,
    primary_signal: signal,
  };
}

export async function generateOrGetDailyPlan({ userId, force = false }) {
  const dateKey = getDateKey();
  if (!force) {
    const existing = await MentorDailyPlan.findOne({ userId, dateKey }).lean();
    if (existing) return existing;
  }

  const started = Date.now();
  const provider = getAIProvider();
  const snapshot = await buildUserSnapshot(userId);
  const input = { snapshot: compressSnapshot(snapshot), objective: "Generate today's adaptive mission" };

  let first = { parsed: {}, usage: null };
  let parsed = { success: false };
  try {
    first = await provider.generateDailyPlan(input);
    parsed = dailyPlanSchema.safeParse(first.parsed);
    if (!parsed.success) {
      const second = await provider.generateDailyPlan({ ...input, repair: "Return strict tasks schema only" });
      parsed = dailyPlanSchema.safeParse(second.parsed);
    }
  } catch (error) {
    await logAgentExecution({
      userId,
      moduleName: "planner_orchestrator",
      latencyMs: Date.now() - started,
      promptTokenEstimate: 0,
      toolCallsUsed: ["buildUserSnapshot", "generateDailyPlan"],
      provider: process.env.AI_PROVIDER || "owl",
      model: process.env.AI_MODEL || "",
      success: false,
      errorReason: error instanceof Error ? error.message : "provider_error",
    });
  }

  const weakest = snapshot.weak_topics?.[0];
  const secondWeak = snapshot.weak_topics?.[1];
  const mockLast = snapshot?.recent_trends?.mock?.lastScorePct ?? 0;
  const mockDelta = snapshot?.recent_trends?.mock?.deltaVsPrevious ?? 0;
  const consistency = snapshot?.consistency_score ?? 0;
  const availableHours = Math.max(2, Number(snapshot?.available_hours || 3));
  const totalMinutes = availableHours * 60;

  const fallbackTasks = [
    {
      title: `Weak Topic Drill${weakest?.topic ? `: ${weakest.topic}` : ""}`,
      topic: weakest?.topic || "General",
      estimatedMinutes: Math.min(75, Math.max(45, Math.round(totalMinutes * 0.35))),
      priority: "high",
      aiReason: weakest
        ? `Your recent accuracy in ${weakest.topic} is ${weakest.accuracy}%. Strengthening this now gives the biggest readiness gain.`
        : "Your lowest-performing area needs immediate reinforcement to prevent repeated mistakes.",
      _trace: buildTaskTrace({ confidence: 0.86, signal: "weak_topic_accuracy" }),
    },
    {
      title: `Timed Recovery Set${secondWeak?.topic ? `: ${secondWeak.topic}` : ""}`,
      topic: secondWeak?.topic || "Aptitude",
      estimatedMinutes: Math.min(60, Math.max(35, Math.round(totalMinutes * 0.28))),
      priority: "medium",
      aiReason:
        mockDelta < 0
          ? `Your latest mock dropped by ${Math.abs(mockDelta)} points vs previous. This timed set is to recover speed and decision accuracy under pressure.`
          : `Your last mock is ${mockLast}%. A timed set helps convert stable accuracy into better scoring pace.`,
      _trace: buildTaskTrace({ confidence: 0.8, signal: "mock_trend_delta" }),
    },
    {
      title: "DSA Implementation Sprint",
      topic: "DSA",
      estimatedMinutes: Math.min(75, Math.max(45, Math.round(totalMinutes * 0.37))),
      priority: "high",
      aiReason:
        consistency < 55
          ? `Consistency is at ${consistency}%. A focused implementation sprint improves problem depth and rebuilds daily momentum.`
          : `Consistency is ${consistency}%. This sprint converts consistency into interview-level coding execution.`,
      _trace: buildTaskTrace({ confidence: 0.77, signal: "consistency_and_readiness" }),
    },
  ];

  const tasks = (parsed.success ? parsed.data.tasks : fallbackTasks).map((task, idx) => ({
    ...task,
    _trace: task._trace || buildTaskTrace({ confidence: parsed.success ? 0.74 : 0.82, signal: parsed.success ? "llm_reasoning" : `fallback_signal_${idx + 1}` }),
  }));

  const plan = await MentorDailyPlan.findOneAndUpdate(
    { userId, dateKey },
    { $set: { tasks, readinessScore: snapshot.readiness_score || 0, generatedBy: process.env.AI_PROVIDER || "owl" } },
    { upsert: true, new: true }
  );

  await logAgentExecution({
    userId,
    moduleName: "planner_orchestrator",
    latencyMs: Date.now() - started,
    promptTokenEstimate: Number(first?.usage?.prompt_tokens || 0),
    toolCallsUsed: ["buildUserSnapshot", "generateDailyPlan"],
    provider: process.env.AI_PROVIDER || "owl",
    model: process.env.AI_MODEL || "",
    success: true,
    errorReason: null,
  });

  return plan;
}
