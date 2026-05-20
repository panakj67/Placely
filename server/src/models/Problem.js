import mongoose from "mongoose";

const problemSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    difficulty: { type: String, required: true, index: true },
    topic: { type: String, required: true, index: true },
    tags: { type: [String], default: [] },
    companies: { type: [String], default: [] },
    orderIndex: { type: Number, default: 0, index: true },
    premium: { type: Boolean, default: false },
    description: { type: String, default: "" },
    constraintsText: { type: String, default: "" },
    examples: { type: Array, default: [] },
    starterCode: { type: Object, default: {} },
    solutionCode: { type: Object, default: {} },
    timeLimitMs: { type: Number, default: 1000 },
    memoryLimitMb: { type: Number, default: 256 }
  },
  { timestamps: true }
);

export const Problem = mongoose.model("Problem", problemSchema);
