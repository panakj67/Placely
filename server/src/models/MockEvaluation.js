import mongoose from "mongoose";

const mockEvaluationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    attemptId: { type: mongoose.Schema.Types.ObjectId, ref: "MockTestAttempt", required: true, unique: true, index: true },
    testId: { type: mongoose.Schema.Types.ObjectId, ref: "MockTest", required: true, index: true },
    evaluation: { type: Object, required: true },
    generatedBy: { type: String, default: "owl" },
  },
  { timestamps: true }
);

export const MockEvaluation = mongoose.model("MockEvaluation", mockEvaluationSchema);
