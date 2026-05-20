import { AgentExecutionLog } from "../../models/AgentExecutionLog.js";

export async function logAgentExecution(payload) {
  try {
    await AgentExecutionLog.create(payload);
  } catch {
    // no-op logging failure
  }
}
