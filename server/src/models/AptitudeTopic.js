import mongoose from "mongoose";

const aptitudeTopicSchema = new mongoose.Schema(
  {
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "AptitudeCategory", required: true, index: true },
    name: { type: String, required: true },
    sortOrder: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export const AptitudeTopic = mongoose.model("AptitudeTopic", aptitudeTopicSchema);
