import mongoose from "mongoose";

const mockTestQuestionSchema = new mongoose.Schema(
  {
    testId: { type: mongoose.Schema.Types.ObjectId, ref: "MockTest", required: true, index: true },
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: "McqQuestion", required: true, index: true },
    section: { type: String, required: true },
    orderIndex: { type: Number, required: true, default: 0 }
  },
  { timestamps: true }
);

mockTestQuestionSchema.index({ testId: 1, section: 1, orderIndex: 1 });

export const MockTestQuestion = mongoose.model("MockTestQuestion", mockTestQuestionSchema);
