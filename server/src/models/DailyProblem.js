import mongoose from "mongoose";

const dailyProblemSchema = new mongoose.Schema(
  {
    forDate: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true },
    difficulty: { type: String, required: true },
    topic: { type: String, required: true },
    examples: { type: Array, default: [] },
    constraintsText: { type: String, default: "" },
    starterCode: { type: Object, default: {} },
    testCases: { type: Array, default: [] },
    generatedBy: { type: String, default: "manual" },
    sourceProblemId: { type: mongoose.Schema.Types.ObjectId, ref: "Problem", default: null, index: true },
  },
  { timestamps: true }
);

export const DailyProblem = mongoose.model("DailyProblem", dailyProblemSchema);
