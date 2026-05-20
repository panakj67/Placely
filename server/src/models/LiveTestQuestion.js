import mongoose from "mongoose";

const liveTestQuestionSchema = new mongoose.Schema(
  {
    liveTestId: { type: mongoose.Schema.Types.ObjectId, ref: "LiveTest", required: true, index: true },
    sectionKey: { type: String, required: true, index: true },
    type: { type: String, enum: ["mcq", "multiple_correct", "numerical"], required: true },
    prompt: { type: String, required: true, trim: true, maxlength: 2000 },
    options: { type: [String], default: [] },
    correctOptions: { type: [Number], default: [] },
    numericalAnswer: { type: Number, default: null },
    tolerance: { type: Number, default: 0 },
    points: { type: Number, default: 0, min: 0 },
    orderIndex: { type: Number, default: 0, min: 0 },
    topic: { type: String, default: "General", trim: true },
    difficulty: { type: String, enum: ["Easy", "Medium", "Hard"], default: "Medium" },
    sourceMcqId: { type: mongoose.Schema.Types.ObjectId, ref: "McqQuestion", default: null, index: true },
  },
  { timestamps: true }
);

liveTestQuestionSchema.index({ liveTestId: 1, orderIndex: 1 });

export const LiveTestQuestion = mongoose.model("LiveTestQuestion", liveTestQuestionSchema);
