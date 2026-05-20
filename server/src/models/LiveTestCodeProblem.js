import mongoose from "mongoose";

const liveTestCodeProblemSchema = new mongoose.Schema(
  {
    liveTestId: { type: mongoose.Schema.Types.ObjectId, ref: "LiveTest", required: true, index: true },
    sectionKey: { type: String, required: true, index: true },
    problemId: { type: mongoose.Schema.Types.ObjectId, ref: "Problem", required: true, index: true },
    orderIndex: { type: Number, default: 0, min: 0 },
    durationMinutes: { type: Number, default: 30, min: 1 },
  },
  { timestamps: true }
);

liveTestCodeProblemSchema.index({ liveTestId: 1, orderIndex: 1 });
liveTestCodeProblemSchema.index({ liveTestId: 1, problemId: 1 }, { unique: true });

export const LiveTestCodeProblem = mongoose.model("LiveTestCodeProblem", liveTestCodeProblemSchema);
