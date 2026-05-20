import mongoose from "mongoose";

const testCaseSchema = new mongoose.Schema(
  {
    problemId: { type: mongoose.Schema.Types.ObjectId, ref: "Problem", required: true, index: true },
    stdin: { type: String, required: true },
    expectedOutput: { type: String, required: true },
    sample: { type: Boolean, default: false, index: true },
    weight: { type: Number, default: 1 },
    orderIndex: { type: Number, required: true, default: 0 }
  },
  { timestamps: true }
);

export const TestCase = mongoose.model("TestCase", testCaseSchema);
