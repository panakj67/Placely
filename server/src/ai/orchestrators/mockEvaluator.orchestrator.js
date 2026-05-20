import { getAIProvider } from "../providers/index.js";
import { mockEvaluationSchema } from "../schemas/output.schemas.js";
import { MockEvaluation } from "../../models/MockEvaluation.js";
import { logAgentExecution } from "./logging.js";

export async function generateMockEvaluation({ userId, attempt, weakTopics = [] }) {
  const started = Date.now();
  const provider = getAIProvider();

  const input = {
    score: attempt.score,
    total: attempt.total,
    durationSeconds: attempt.durationSeconds,
    sectionScores: attempt.sectionScores || {},
    weakTopics,
  };

  const first = await provider.evaluateMock(input);
  let parsed = mockEvaluationSchema.safeParse(first.parsed);

  if (!parsed.success) {
    const second = await provider.evaluateMock({ ...input, repair: "Return strict schema only" });
    parsed = mockEvaluationSchema.safeParse(second.parsed);
  }

  const evaluation = parsed.success
    ? parsed.data
    : {
        summary: "Your mock shows room for improvement in weak topics and pacing.",
        topicLossMap: weakTopics.slice(0, 5).map((w) => ({ topic: w.topic, accuracy: w.accuracy, attempts: w.attempted || 0 })),
        errorClusters: ["Concept gaps", "Time pressure mistakes"],
        correctiveActions: ["Revise weakest topics", "Do a timed practice block", "Re-attempt similar difficulty questions"],
        speedInsight: "You need more timed practice to stabilize performance.",
      };

  await MockEvaluation.findOneAndUpdate(
    { attemptId: attempt._id },
    {
      $set: {
        userId,
        attemptId: attempt._id,
        testId: attempt.testId,
        evaluation,
        generatedBy: process.env.AI_PROVIDER || "owl",
      },
    },
    { upsert: true, new: true }
  );

  await logAgentExecution({
    userId,
    moduleName: "mock_evaluator_orchestrator",
    latencyMs: Date.now() - started,
    promptTokenEstimate: Number(first?.usage?.prompt_tokens || 0),
    toolCallsUsed: ["evaluateMock"],
    provider: process.env.AI_PROVIDER || "owl",
    model: process.env.AI_MODEL || "",
    success: true,
    errorReason: null,
  });

  return evaluation;
}
