import mongoose from "mongoose";

const mcqQuestionSchema = new mongoose.Schema(
  {
    category: { type: String, required: true, index: true },
    difficulty: { type: String, required: true, index: true },
    question: { type: String, required: true },
    options: { type: [String], required: true, default: [] },
    correctIndex: { type: Number, required: true },
    explanation: { type: String, default: null },
    topic: { type: String, default: "General", index: true }
  },
  { timestamps: true }
);

export const McqQuestion = mongoose.model("McqQuestion", mcqQuestionSchema);
