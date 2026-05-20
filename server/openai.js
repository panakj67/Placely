import dotenv from "dotenv";
import AILoadBalancer from "./src/lib/aiLoadBalancer.js";

dotenv.config();

function loadOpenRouterKeys() {
  return Object.entries(process.env)
    .filter(([key, value]) => /^OPENROUTER_API_KEY(?:_\d+)?$/.test(key) && value)
    .map(([key, value]) => ({ key, value }))
    .sort((left, right) => {
      const getIndex = (name) => {
        if (name === "OPENROUTER_API_KEY") return 0;
        const match = name.match(/OPENROUTER_API_KEY_(\d+)/);
        return match ? Number(match[1]) : Number.MAX_SAFE_INTEGER;
      };

      return getIndex(left.key) - getIndex(right.key);
    })
    .map(({ value }) => value);
}

// Initialize load balancer with all configured OpenRouter API keys
const apiKeys = loadOpenRouterKeys();

const aiBalancer = new AILoadBalancer(
  apiKeys,
  process.env.AI_LOAD_STRATEGY || "least-used", // "round-robin", "least-used", or "random"
  process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1"
);

export async function mentorAgent(userContext = {}) {
  const response = await aiBalancer.executeRequest(async (client) => {
    const response = await client.chat.completions.create({
      model: "openrouter/owl-alpha",
      messages: [
        {
          role: "system",
          content: `
You are Placely AI Mentor.

You are an intelligent placement preparation coach.

Your responsibilities:
- Identify weak areas
- Create adaptive study plans
- Prioritize high-impact topics
- Motivate students
- Analyze mock performance
- Give practical preparation strategies

Rules:
- Be proactive
- Be concise
- Give actionable advice
- Prioritize weak topics first
- Explain WHY recommendations matter
`
        },

        {
          role: "user",
          content: `
STUDENT PROFILE

Name: ${userContext.name}
Target Company: ${userContext.targetCompany}

Weak Topics:
${userContext.weakTopics?.join(", ")}

Strong Topics:
${userContext.strongTopics?.join(", ")}

Daily Study Hours:
${userContext.studyHours}

Recent Mock Score:
${userContext.recentMockScore}

Consistency Score:
${userContext.consistencyScore}

Generate:
1. Performance analysis
2. Study priorities
3. Daily action plan
4. Motivation/advice
`
        }
      ]
    });
    return response;
  });

  return response?.choices?.[0]?.message?.content;
}

/**
 * Generic AI request with load balancing
 * Use this for any custom AI requests
 */
export async function aiRequest(messages, model = "openrouter/owl-alpha", options = {}) {
  const response = await aiBalancer.executeRequest(async (client) => {
    const response = await client.chat.completions.create({
      model,
      messages,
      ...options,
    });

    return response;
  });

  return response?.choices?.[0]?.message?.content;
}

/**
 * Get load balancer statistics
 */
export function getAIStats() {
  return aiBalancer.getStats();
}

/**
 * Print load balancer statistics
 */
export function printAIStats() {
  aiBalancer.printStats();
}

// Test harness removed. Use `printAIStats()` or call `mentorAgent()` from a REPL if needed.