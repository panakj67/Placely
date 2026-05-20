import mongoose from "mongoose";

const agentExecutionLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    moduleName: { type: String, required: true },
    latencyMs: { type: Number, required: true },
    promptTokenEstimate: { type: Number, default: 0 },
    toolCallsUsed: { type: [String], default: [] },
    provider: { type: String, default: "owl" },
    model: { type: String, default: "" },
    success: { type: Boolean, default: true },
    errorReason: { type: String, default: null },
  },
  { timestamps: true }
);

export const AgentExecutionLog = mongoose.model("AgentExecutionLog", agentExecutionLogSchema);
