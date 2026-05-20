import { MentorMemory } from "../../models/MentorMemory.js";
import { getAIProvider } from "../providers/index.js";
import { buildUserSnapshot } from "../analytics/userSnapshot.analytics.js";
import { applyPromptBudget, compressSnapshot } from "../context/sanitizer.js";
import { mentorReplySchema } from "../schemas/output.schemas.js";
import { logAgentExecution } from "./logging.js";

const MAX_HISTORY = Number(process.env.AI_MAX_HISTORY_MESSAGES || 8);

export async function generateMentorReply({ userId, message, history }) {
  const started = Date.now();
  const provider = getAIProvider();
  const snapshot = await buildUserSnapshot(userId);
  const memory = await MentorMemory.findOne({ userId }).lean();
  const safeHistory = applyPromptBudget({ messages: history, maxMessages: MAX_HISTORY });

  const input = {
    objective: "Provide adaptive mentor coaching with immediate actions",
    latestMessage: String(message || ""),
    history: safeHistory,
    snapshot: compressSnapshot(snapshot),
    memory: memory
      ? {
          goals: memory.goals || {},
          preferences: memory.preferences || {},
          fears: memory.fears || [],
          recurringWeakTopics: memory.recurringWeakTopics || [],
          latestSummary: memory.latestSummary || "",
        }
      : null,
  };

  let parsed;
  let usage;
  try {
    const first = await provider.generateMentorReply(input);
    usage = first.usage;
    parsed = mentorReplySchema.safeParse(first.parsed);

    if (!parsed.success) {
      const second = await provider.generateMentorReply({ ...input, repair: "Return strict schema only." });
      usage = second.usage;
      parsed = mentorReplySchema.safeParse(second.parsed);
    }
  } catch (error) {
    await logAgentExecution({
      userId,
      moduleName: "mentor_orchestrator",
      latencyMs: Date.now() - started,
      promptTokenEstimate: 0,
      toolCallsUsed: ["buildUserSnapshot", "MentorMemory"],
      provider: process.env.AI_PROVIDER || "owl",
      model: process.env.AI_MODEL || "",
      success: false,
      errorReason: error instanceof Error ? error.message : "provider_error",
    });
    return {
      summary: "I could not run full analysis right now.",
      priorities: ["Revise weakest topic", "Solve one DSA problem", "Attempt one timed MCQ set"],
      actionItems: ["Practice 8-10 questions in your weakest topic today"],
      encouragement: "Stay consistent. Small daily wins build placement readiness.",
      replyText: "I hit a temporary AI issue, but your best move now is one weak-topic drill, one DSA problem, and one timed MCQ set.",
      snapshot,
    };
  }

  const output = parsed.success
    ? parsed.data
    : {
        summary: "Using fallback coaching response.",
        priorities: ["Focus weak topics", "Maintain consistency"],
        actionItems: ["Do one mock and one DSA problem today"],
        encouragement: "Progress compounds with consistency.",
        replyText: "I could not produce structured output this time, so follow the basic consistency routine today.",
      };

  await MentorMemory.findOneAndUpdate(
    { userId },
    {
      $set: {
        latestSummary: output.summary,
        recurringWeakTopics: (snapshot.weak_topics || []).slice(0, 5).map((t) => t.topic),
        goals: snapshot.user_goals || {},
      },
    },
    { upsert: true, new: true }
  );

  await logAgentExecution({
    userId,
    moduleName: "mentor_orchestrator",
    latencyMs: Date.now() - started,
    promptTokenEstimate: Number(usage?.prompt_tokens || 0),
    toolCallsUsed: ["buildUserSnapshot", "MentorMemory", "generateMentorReply"],
    provider: process.env.AI_PROVIDER || "owl",
    model: process.env.AI_MODEL || "",
    success: true,
    errorReason: null,
  });

  return { ...output, snapshot };
}
