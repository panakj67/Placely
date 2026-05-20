import { Router } from "express";
import { getMyProfile, getProfileById, updateMyProfile, updateProfileById } from "../controllers/profileController.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";

const router = Router();
router.get("/me", requireAuth, getMyProfile);
router.put("/me", requireAuth, updateMyProfile);
router.get("/:userId", requireAuth, getProfileById);
router.put("/:userId", requireAuth, requireAdmin, updateProfileById);

export default router;
