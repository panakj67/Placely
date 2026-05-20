import mongoose from "mongoose";

const mcqAttemptSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: "McqQuestion", required: true, index: true },
    selectedIndex: { type: Number, required: true },
    isCorrect: { type: Boolean, required: true },
    timeSpentSeconds: { type: Number, required: true, default: 0 },
    source: { type: String, required: true, default: "practice" },
    mockAttemptId: { type: mongoose.Schema.Types.ObjectId, ref: "MockTestAttempt", default: null },
    category: { type: String, required: true },
    topic: { type: String, default: "General" },
    difficulty: { type: String, required: true }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const McqAttempt = mongoose.model("McqAttempt", mcqAttemptSchema);
