import { AIProvider } from "./AIProvider.js";
import { aiRequest } from "../../../openai.js";

function safeJsonParse(content) {
  try {
    return JSON.parse(content);
  } catch {
    return null;
  }
}

export class OwlAlphaProvider extends AIProvider {
  constructor() {
    super();
    this.model = process.env.AI_MODEL || "openrouter/owl-alpha";
  }

  async askJson(systemPrompt, userPayload) {
    const raw = await aiRequest(
      [
        { role: "system", content: systemPrompt },
        { role: "user", content: JSON.stringify(userPayload) },
      ],
      this.model,
      { temperature: 0.3, response_format: { type: "json_object" } }
    );

    const content = raw || "{}";
    return {
      parsed: safeJsonParse(content) || {},
      usage: null,
      raw: content,
    };
  }

  async generateMentorReply(input) {
    const system = "You are an AI placement mentor. Respond in strict JSON with keys: summary, priorities, actionItems, encouragement, replyText.";
    return this.askJson(system, input);
  }

  async generateDailyPlan(input) {
    const system = "Create exactly 3 or 4 daily study tasks. Strict JSON with key tasks[]. Each task requires title, topic, estimatedMinutes, priority(high|medium|low), aiReason.";
    return this.askJson(system, input);
  }

  async evaluateMock(input) {
    const system = "Analyze a mock test result. Strict JSON with keys: summary, topicLossMap[], errorClusters[], correctiveActions[], speedInsight.";
    return this.askJson(system, input);
  }

  async generatePotd(input) {
    const system = "Generate one original DSA coding interview problem in strict JSON with keys: title,difficulty,topic,tags,description,constraintsText,examples,starterCode,testCases. testCases must have stdin and expectedOutput. If existingProblemTitles is provided, never reuse, reword, or slightly vary any listed title; produce a clearly distinct unique title. Avoid markdown wrappers.";
    return this.askJson(system, input);
  }
}
