import mongoose from "mongoose";

const aptitudeCategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    sortOrder: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export const AptitudeCategory = mongoose.model("AptitudeCategory", aptitudeCategorySchema);
