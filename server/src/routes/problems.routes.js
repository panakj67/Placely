import { Router } from "express";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { listProblems, getProblemBySlug, getProblemDashboardStats, submitProblem, getSubmissionById, getProblemStatus, runProblem } from "../controllers/problems.controller.js";

const router = Router();
router.get("/", requireAuth, listProblems);
router.get("/dashboard/stats", requireAuth, getProblemDashboardStats);
router.get("/status/:problemId", requireAuth, getProblemStatus);
router.get("/submissions/:id", requireAuth, getSubmissionById);
router.post("/run", requireAuth, runProblem);
router.get("/:slug", requireAuth, getProblemBySlug);
router.post("/submit", requireAuth, submitProblem);

export default router;
