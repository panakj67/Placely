import mongoose from "mongoose";

const liveTestSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, default: "", maxlength: 1000 },
    startTime: { type: Date, required: true, index: true },
    endTime: { type: Date, required: true, index: true },
    durationMinutes: { type: Number, required: true, min: 5, max: 240 },
    totalQuestions: { type: Number, default: 0, min: 0 },
    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard", "Mixed"],
      default: "Mixed",
      index: true,
    },
    topics: { type: [String], default: [], index: true },
    pointsPerQuestion: { type: Number, default: 4, min: 1, max: 20 },
    negativeMarking: { type: Number, default: 0, min: 0, max: 10 },
    randomizeQuestions: { type: Boolean, default: true },
    lockAfterStart: { type: Boolean, default: true },
    leaderboardVisibleDuringExam: { type: Boolean, default: true },
    maxParticipants: { type: Number, default: 0, min: 0 },
    sections: { type: [Object], default: [] },
    status: {
      type: String,
      enum: ["upcoming", "ongoing", "completed", "cancelled"],
      default: "upcoming",
      index: true,
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: true }
);

liveTestSchema.index({ status: 1, startTime: 1 });
liveTestSchema.index({ topics: 1, difficulty: 1 });

export const LiveTest = mongoose.model("LiveTest", liveTestSchema);
