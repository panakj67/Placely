import { Router } from "express";
import { requireAuth, requireAdmin } from "../middlewares/auth.middleware.js";
import { getMyProfile, updateMyProfile, getProfileById, updateProfileById, getMyDailyGoals } from "../controllers/profile.controller.js";

const router = Router();
router.get("/me", requireAuth, getMyProfile);
router.get("/me/daily-goals", requireAuth, getMyDailyGoals);
router.put("/me", requireAuth, updateMyProfile);
router.get("/:userId", requireAuth, getProfileById);
router.put("/:userId", requireAuth, requireAdmin, updateProfileById);

export default router;
