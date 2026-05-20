import mongoose from "mongoose";

const rankingSchema = new mongoose.Schema(
  {
    rankingType: { type: String, enum: ["live_test", "weekly_global", "company_mock"], required: true, index: true },
    scopeRef: { type: String, required: true, index: true },
    entries: { type: [Object], default: [] },
    generatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

rankingSchema.index({ rankingType: 1, scopeRef: 1 }, { unique: true });

export const Ranking = mongoose.model("Ranking", rankingSchema);
