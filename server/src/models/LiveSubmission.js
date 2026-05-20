import mongoose from "mongoose";

const liveSubmissionSchema = new mongoose.Schema(
  {
    liveTestId: { type: mongoose.Schema.Types.ObjectId, ref: "LiveTest", required: true, index: true },
    attemptId: { type: mongoose.Schema.Types.ObjectId, ref: "LiveTestAttempt", required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    payload: { type: Object, default: {} },
    score: { type: Number, default: 0 },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

liveSubmissionSchema.index({ liveTestId: 1, userId: 1, attemptId: 1 });

export const LiveSubmission = mongoose.model("LiveSubmission", liveSubmissionSchema);
