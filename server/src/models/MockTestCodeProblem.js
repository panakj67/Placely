import mongoose from "mongoose";

const mockTestCodeProblemSchema = new mongoose.Schema(
  {
    testId: { type: mongoose.Schema.Types.ObjectId, ref: "MockTest", required: true, index: true },
    problemId: { type: mongoose.Schema.Types.ObjectId, ref: "Problem", required: true, index: true },
    section: { type: String, required: true },
    orderIndex: { type: Number, required: true, default: 0 },
    durationMinutes: { type: Number, required: true, default: 30 }
  },
  { timestamps: true }
);

mockTestCodeProblemSchema.index({ testId: 1, section: 1, orderIndex: 1 });

export const MockTestCodeProblem = mongoose.model("MockTestCodeProblem", mockTestCodeProblemSchema);