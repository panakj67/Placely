import { Router } from "express";
import { login, register, googleAuth, me, logout, refresh, verifyOtp, resendOtp, setPassword, forgotPassword, resetPasswordWithOtp } from "../controllers/auth.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";

const router = Router();
router.post("/register", register);
router.post("/login", login);
router.post("/verify-otp", verifyOtp);
router.post("/resend-otp", resendOtp);
router.post("/set-password", setPassword);
router.post("/google", googleAuth);
router.post("/refresh", refresh);
router.post("/logout", logout);
router.get("/me", requireAuth, me);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPasswordWithOtp);

export default router;
