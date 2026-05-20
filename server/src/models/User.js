import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    fullName: { type: String, default: null },
    roles: { type: [String], default: ["user"] },
    avatarUrl: { type: String, default: null },
    college: { type: String, default: null },
    branch: { type: String, default: null },
    graduationYear: { type: Number, default: null },
    targetCompanies: { type: [String], default: [] }
    ,
    // email verification / OTP
    isVerified: { type: Boolean, default: false },
    // premium subscription flag
    isPremium: { type: Boolean, default: false },
    otpCode: { type: String, default: null },
    otpExpiresAt: { type: Date, default: null },
    // tracks if user has set their own password (false for Google-only users)
    hasPasswordSet: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);
