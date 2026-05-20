import mongoose from "mongoose";

const submissionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    problemId: { type: mongoose.Schema.Types.ObjectId, ref: "Problem", required: true, index: true },
    language: { type: String, required: true },
    code: { type: String, required: true },
    status: { type: String, required: true },
    runtimeMs: { type: Number, default: null },
    memoryKb: { type: Number, default: null },
    passedCount: { type: Number, required: true, default: 0 },
    totalCount: { type: Number, required: true, default: 0 },
    errorMessage: { type: String, default: null }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Submission = mongoose.model("Submission", submissionSchema);
