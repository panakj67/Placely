import mongoose from "mongoose";

const leaderboardEntrySchema = new mongoose.Schema(
  {
    liveTestId: { type: mongoose.Schema.Types.ObjectId, ref: "LiveTest", required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    userName: { type: String, required: true, trim: true },
    score: { type: Number, default: 0, index: true },
    accuracy: { type: Number, default: 0 },
    timeTakenSeconds: { type: Number, default: 0, index: true },
    rank: { type: Number, default: 0, index: true },
    badge: { type: String, enum: ["diamond", "gold", "bronze", "none"], default: "none" },
    isFinal: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

leaderboardEntrySchema.index({ liveTestId: 1, userId: 1 }, { unique: true });
leaderboardEntrySchema.index({ liveTestId: 1, rank: 1 });

export const LeaderboardEntry = mongoose.model("LeaderboardEntry", leaderboardEntrySchema);
