import mongoose from "mongoose";

const mentorMemorySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    goals: { type: Object, default: {} },
    preferences: { type: Object, default: {} },
    fears: { type: [String], default: [] },
    recurringWeakTopics: { type: [String], default: [] },
    latestSummary: { type: String, default: "" },
    interventionHistory: { type: [Object], default: [] },
  },
  { timestamps: true }
);

export const MentorMemory = mongoose.model("MentorMemory", mentorMemorySchema);
