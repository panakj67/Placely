import mongoose from "mongoose";

const dsaTopicSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    sortOrder: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export const DsaTopic = mongoose.model("DsaTopic", dsaTopicSchema);
