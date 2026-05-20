import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";
import { User } from "../models/User.js";
import { RefreshToken } from "../models/RefreshToken.js";
import { UserRole } from "../models/UserRole.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../config/tokens.js";
import { sendOtpEmail } from "../lib/mailer.js";

async function toUserDto(user) {
  const roleRows = await UserRole.find({ userId: user._id }).lean();
  return {
    id: user._id.toString(),
    email: user.email,
    fullName: user.fullName || null,
    roles: roleRows.length ? roleRows.map((r) => r.role) : ["user"]
  };
}

export async function register(req, res) {
  try {
    const { email, password, fullName } = req.body || {};
    if (!email || !password) return res.status(400).json({ message: "email and password are required" });
    const existing = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (existing) return res.status(409).json({ message: "Email already in use" });

    const passwordHash = await bcrypt.hash(password, 10);
    // create user as unverified and generate OTP
    const otpCode = String(Math.floor(100000 + Math.random() * 900000));
    const otpExpiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    const user = await User.create({
      email: String(email).toLowerCase().trim(),
      passwordHash,
      fullName: fullName || null,
      roles: ["user"],
      isVerified: false,
      otpCode,
      otpExpiresAt,
      hasPasswordSet: true
    });
    await UserRole.updateOne({ userId: user._id, role: "user" }, { $setOnInsert: { userId: user._id, role: "user" } }, { upsert: true });

    try {
      await sendOtpEmail(user.email, otpCode, { subject: 'Placely verification code' });
    } catch (err) {
      console.error('sendOtpEmail error:', err?.message || err);
    }

    const responsePayload = { message: "OTP sent to email. Verify to complete registration", email: user.email };
    return res.status(201).json(responsePayload);
  } catch (error) {
    return res.status(500).json({ message: "Registration failed", error: error.message });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ message: "email and password are required" });

    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    // If user not verified, send OTP
    if (!user.isVerified) {
      const otpCode = String(Math.floor(100000 + Math.random() * 900000));
      const otpExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
      user.otpCode = otpCode;
      user.otpExpiresAt = otpExpiresAt;
      await user.save();

      try {
        await sendOtpEmail(user.email, otpCode, { subject: 'Placely verification code' });
      } catch (err) {
        console.error('sendOtpEmail error:', err?.message || err);
      }

      const payload = { message: "Email not verified. OTP sent to complete registration", email: user.email, requiresOtp: true };
      return res.status(403).json(payload);
    }

    // If verified but password not set (Google-only user), send OTP and ask to set password
    if (!user.hasPasswordSet) {
      const otpCode = String(Math.floor(100000 + Math.random() * 900000));
      const otpExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
      user.otpCode = otpCode;
      user.otpExpiresAt = otpExpiresAt;
      await user.save();

      try {
        await sendOtpEmail(user.email, otpCode, { subject: 'Placely verification code' });
      } catch (err) {
        console.error('sendOtpEmail error:', err?.message || err);
      }

      const payload = { message: "Please verify OTP to set password", email: user.email, requiresOtp: true, needsPasswordSet: true };
      return res.status(403).json(payload);
    }

    // Check password
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    const token = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    await RefreshToken.create({ userId: user._id, token: refreshToken, revoked: false, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) });

    return res.json({ token, refreshToken, user: await toUserDto(user) });
  } catch (error) {
    return res.status(500).json({ message: "Login failed", error: error.message });
  }
}

export async function googleAuth(req, res) {
  try {
    const { idToken } = req.body || {};
    // removed verbose debug log
    const googleClientId = process.env.GOOGLE_CLIENT_ID;
    if (!googleClientId) return res.status(400).json({ message: "Google sign-in is not configured" });
    if (!idToken) return res.status(400).json({ message: "idToken is required" });

    const encoded = encodeURIComponent(String(idToken));
    const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encoded}`);
    if (!response.ok) return res.status(401).json({ message: "Invalid Google token" });
    const claims = await response.json();
    // removed verbose debug log

    const aud = String(claims?.aud || "");
    const email = String(claims?.email || "").trim().toLowerCase();
    const emailVerified = String(claims?.email_verified || "false");
    const name = String(claims?.name || "User");
    const picture = claims?.picture ? String(claims.picture) : null;

    if (aud !== googleClientId || !email || emailVerified !== "true") {
      return res.status(401).json({ message: "Google token validation failed" });
    }

    let user = await User.findOne({ email });
    // removed verbose debug log
    if (!user) {
      const passwordHash = await bcrypt.hash(randomUUID(), 10);
      user = await User.create({
        email,
        passwordHash,
        fullName: name,
        avatarUrl: picture,
        targetCompanies: [],
        roles: ["user"],
        isVerified: true,
        hasPasswordSet: false
      });
      await UserRole.updateOne(
        { userId: user._id, role: "user" },
        { $setOnInsert: { userId: user._id, role: "user" } },
        { upsert: true }
      );
    } else {
      const updates = {};
      if (!user.fullName && name) updates.fullName = name;
      if (!user.avatarUrl && picture) updates.avatarUrl = picture;
      // Always mark as verified when signing in with Google
      updates.isVerified = true;
      if (Object.keys(updates).length) {
        user = await User.findByIdAndUpdate(user._id, { $set: updates }, { new: true });
      }
    }

    const token = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    // removed verbose debug log
    await RefreshToken.create({
      userId: user._id,
      token: refreshToken,
      revoked: false,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    });

    return res.json({ token, refreshToken, user: await toUserDto(user) });
  } catch {
    return res.status(401).json({ message: "Google sign-in failed" });
  }
}

export async function me(req, res) {
  // removed verbose debug log
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: "User not found" });
  return res.json(await toUserDto(user));
}

export async function logout(req, res) {
  try {
    const { refreshToken } = req.body || {};
    if (refreshToken) await RefreshToken.updateOne({ token: refreshToken }, { $set: { revoked: true } });
    return res.json({ success: true });
  } catch {
    return res.json({ success: true });
  }
}

export async function refresh(req, res) {
  try {
    const { refreshToken } = req.body || {};
    // removed verbose debug log
    if (!refreshToken) return res.status(400).json({ message: "refreshToken is required" });

    verifyRefreshToken(refreshToken);
    const tokenDoc = await RefreshToken.findOne({ token: refreshToken, revoked: false });
    if (!tokenDoc) return res.status(401).json({ message: "Invalid refresh token" });

    const user = await User.findById(tokenDoc.userId);
    if (!user) return res.status(401).json({ message: "Invalid refresh token" });

    tokenDoc.revoked = true;
    await tokenDoc.save();

    const token = signAccessToken(user);
    const newRefreshToken = signRefreshToken(user);
    // removed verbose debug log
    await RefreshToken.create({ userId: user._id, token: newRefreshToken, revoked: false, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) });

    return res.json({ token, refreshToken: newRefreshToken, user: await toUserDto(user) });
  } catch {
    return res.status(401).json({ message: "Invalid refresh token" });
  }
}

export async function verifyOtp(req, res) {
  try {
    const { email, otp } = req.body || {};
    if (!email || !otp) return res.status(400).json({ message: "email and otp are required" });

    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user) return res.status(404).json({ message: "User not found" });

    if (!user.otpCode || !user.otpExpiresAt || new Date() > user.otpExpiresAt) {
      return res.status(400).json({ message: "OTP expired or not set" });
    }

    if (String(otp).trim() !== String(user.otpCode).trim()) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    // Mark as verified if not already
    user.isVerified = true;
    user.otpCode = null;
    user.otpExpiresAt = null;
    await user.save();

    // If user needs to set password (Google-only user), return without issuing tokens
    if (!user.hasPasswordSet) {
      return res.json({ message: "OTP verified. Please set your password.", email: user.email, needsPasswordSet: true, requiresPasswordEntry: true });
    }

    // issue tokens on successful verification
    const token = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    await RefreshToken.create({ userId: user._id, token: refreshToken, revoked: false, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) });

    return res.json({ token, refreshToken, user: await toUserDto(user) });
  } catch (err) {
    return res.status(500).json({ message: "OTP verification failed", error: err.message });
  }
}

export async function resendOtp(req, res) {
  try {
    const { email } = req.body || {};
    if (!email) return res.status(400).json({ message: "email is required" });

    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.isVerified) return res.status(400).json({ message: "User already verified" });

    const otpCode = String(Math.floor(100000 + Math.random() * 900000));
    const otpExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
    user.otpCode = otpCode;
    user.otpExpiresAt = otpExpiresAt;
    await user.save();

    try {
      await sendOtpEmail(user.email, otpCode, { subject: 'Placely verification code' });
    } catch (err) {
      console.error('sendOtpEmail error:', err?.message || err);
    }

    const payload = { message: "OTP resent", email: user.email };
    return res.json(payload);
  } catch (err) {
    return res.status(500).json({ message: "Resend OTP failed", error: err.message });
  }
}

export async function setPassword(req, res) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ message: "email and password are required" });

    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user) return res.status(404).json({ message: "User not found" });

    // User must be verified but not have a password set (typically Google-only users)
    if (!user.isVerified) return res.status(400).json({ message: "User not verified. Verify OTP first." });

    const passwordHash = await bcrypt.hash(password, 10);
    user.passwordHash = passwordHash;
    user.hasPasswordSet = true;
    await user.save();

    // issue tokens
    const token = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    await RefreshToken.create({ userId: user._id, token: refreshToken, revoked: false, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) });

    return res.json({ token, refreshToken, user: await toUserDto(user) });
  } catch (err) {
    return res.status(500).json({ message: "Set password failed", error: err.message });
  }
}

export async function forgotPassword(req, res) {
  try {
    const { email } = req.body || {};
    if (!email) return res.status(400).json({ message: "email is required" });

    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user) return res.status(404).json({ message: "User not found" });

    // Generate OTP for password reset
    const otpCode = String(Math.floor(100000 + Math.random() * 900000));
    const otpExpiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    user.otpCode = otpCode;
    user.otpExpiresAt = otpExpiresAt;
    await user.save();

    try {
      await sendOtpEmail(user.email, otpCode, { subject: 'Placely password reset code' });
    } catch (err) {
      console.error('sendOtpEmail error:', err?.message || err);
    }

    const payload = { message: "OTP sent to your email. Use it to reset your password.", email: user.email };
    return res.json(payload);
  } catch (err) {
    return res.status(500).json({ message: "Forgot password request failed", error: err.message });
  }
}

export async function resetPasswordWithOtp(req, res) {
  try {
    const { email, otp, newPassword } = req.body || {};
    if (!email || !otp || !newPassword) return res.status(400).json({ message: "email, otp, and newPassword are required" });

    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user) return res.status(404).json({ message: "User not found" });

    // Verify OTP
    if (!user.otpCode || !user.otpExpiresAt || new Date() > user.otpExpiresAt) {
      return res.status(400).json({ message: "OTP expired or not set" });
    }

    if (String(otp).trim() !== String(user.otpCode).trim()) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    // Reset password
    const passwordHash = await bcrypt.hash(newPassword, 10);
    user.passwordHash = passwordHash;
    user.otpCode = null;
    user.otpExpiresAt = null;
    await user.save();

    return res.json({ message: "Password reset successfully. You can now login with your new password." });
  } catch (err) {
    return res.status(500).json({ message: "Password reset failed", error: err.message });
  }
}
