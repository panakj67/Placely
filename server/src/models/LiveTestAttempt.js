import mongoose from "mongoose";

const liveTestAttemptSchema = new mongoose.Schema(
  {
    liveTestId: { type: mongoose.Schema.Types.ObjectId, ref: "LiveTest", required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    status: { type: String, enum: ["joined", "started", "submitted", "timeout"], default: "joined", index: true },
    joinedAt: { type: Date, default: Date.now },
    startedAt: { type: Date, default: null },
    submittedAt: { type: Date, default: null },
    answers: { type: Object, default: {} },
    score: { type: Number, default: 0 },
    correctCount: { type: Number, default: 0 },
    incorrectCount: { type: Number, default: 0 },
    attemptedCount: { type: Number, default: 0 },
    accuracy: { type: Number, default: 0 },
    timeTakenSeconds: { type: Number, default: 0 },
    suspiciousCount: { type: Number, default: 0 },
    integrityLog: { type: [Object], default: [] },
    lastHeartbeatAt: { type: Date, default: null },
    attemptState: { type: Object, default: {} },
    codingSubmissions: { type: Object, default: {} },
    codingScore: { type: Number, default: 0 },
    codingPassedCount: { type: Number, default: 0 },
    codingTotalCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

liveTestAttemptSchema.index({ liveTestId: 1, userId: 1 }, { unique: true });
liveTestAttemptSchema.index({ liveTestId: 1, score: -1, timeTakenSeconds: 1 });

export const LiveTestAttempt = mongoose.model("LiveTestAttempt", liveTestAttemptSchema);
