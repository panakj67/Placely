import mongoose from "mongoose";

const userProblemStatusSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    problemId: { type: mongoose.Schema.Types.ObjectId, ref: "Problem", required: true, index: true },
    status: { type: String, required: true, default: "not_started" },
    bookmarked: { type: Boolean, default: false },
    lastAttemptedAt: { type: Date, default: Date.now },
    solvedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

userProblemStatusSchema.index({ userId: 1, problemId: 1 }, { unique: true });

export const UserProblemStatus = mongoose.model("UserProblemStatus", userProblemStatusSchema);
