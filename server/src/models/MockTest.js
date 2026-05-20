import mongoose from "mongoose";

const mockTestSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    company: { type: String, required: true },
    description: { type: String, default: "" },
    durationMinutes: { type: Number, default: 60 },
    sections: { type: Array, default: [] },
    badge: { type: String, default: null },
    premium: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const MockTest = mongoose.model("MockTest", mockTestSchema);
