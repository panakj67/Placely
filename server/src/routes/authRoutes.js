import { Router } from "express";
import { googleAuth, login, logout, me, refresh, register } from "../controllers/authController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.post("/login", login);
router.post("/register", register);
router.post("/google", googleAuth);
router.get("/me", requireAuth, me);
router.post("/logout", logout);
router.post("/refresh", refresh);
router.post("/forgot-password", (_req, res) => res.status(501).json({ message: "Not implemented yet" }));
router.post("/reset-password", (_req, res) => res.status(501).json({ message: "Not implemented yet" }));

export default router;
