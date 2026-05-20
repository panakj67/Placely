import mongoose from "mongoose";

const mockTestAttemptSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    testId: { type: mongoose.Schema.Types.ObjectId, ref: "MockTest", required: true, index: true },
    answers: { type: Object, default: {} },
    codingAnswers: { type: Object, default: {} },
    codingResults: { type: Object, default: {} },
    score: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    sectionScores: { type: Object, default: {} },
    durationSeconds: { type: Number, default: 0 },
    completed: { type: Boolean, default: false, index: true },
    startedAt: { type: Date, default: Date.now },
    completedAt: { type: Date, default: null },
    attemptState: { type: Object, default: {} }
  },
  { timestamps: true }
);

export const MockTestAttempt = mongoose.model("MockTestAttempt", mockTestAttemptSchema);
