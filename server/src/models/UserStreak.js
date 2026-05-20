import mongoose from "mongoose";

const userStreakSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    currentStreak: { type: Number, required: true, default: 0 },
    longestStreak: { type: Number, required: true, default: 0 },
    lastActiveDate: { type: String, default: null }
  },
  { timestamps: true }
);

export const UserStreak = mongoose.model("UserStreak", userStreakSchema);
