import mongoose from "mongoose";

const mentorDailyPlanSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    dateKey: { type: String, required: true, index: true },
    tasks: { type: [Object], default: [] },
    readinessScore: { type: Number, default: 0 },
    generatedBy: { type: String, default: "owl" },
  },
  { timestamps: true }
);

mentorDailyPlanSchema.index({ userId: 1, dateKey: 1 }, { unique: true });

export const MentorDailyPlan = mongoose.model("MentorDailyPlan", mentorDailyPlanSchema);
