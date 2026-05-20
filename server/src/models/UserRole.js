import mongoose from "mongoose";

const userRoleSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    role: { type: String, enum: ["admin", "user"], required: true, default: "user" }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

userRoleSchema.index({ userId: 1, role: 1 }, { unique: true });

export const UserRole = mongoose.model("UserRole", userRoleSchema);
