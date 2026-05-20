import mongoose from "mongoose";

const dailyProblemAttemptSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    dailyProblemId: { type: mongoose.Schema.Types.ObjectId, ref: "DailyProblem", required: true, index: true },
    status: { type: String, enum: ["attempted", "solved"], default: "attempted" },
    code: { type: String, default: "" },
    language: { type: String, default: "" },
    attemptedAt: { type: Date, default: Date.now },
    solvedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

dailyProblemAttemptSchema.index({ userId: 1, dailyProblemId: 1 }, { unique: true });

export const DailyProblemAttempt = mongoose.model("DailyProblemAttempt", dailyProblemAttemptSchema);
