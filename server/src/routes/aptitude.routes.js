import { Router } from "express";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { getCategories, getTopicsByCategory, getQuestions, logAttempt, getStats } from "../controllers/aptitude.controller.js";

const router = Router();
router.get("/categories", requireAuth, getCategories);
router.get("/topics/:category", requireAuth, getTopicsByCategory);
router.get("/questions", requireAuth, getQuestions);
router.post("/attempt", requireAuth, logAttempt);
router.get("/stats", requireAuth, getStats);

export default router;
