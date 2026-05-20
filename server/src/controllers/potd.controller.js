import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { DailyProblem } from "../models/DailyProblem.js";
import { DailyProblemAttempt } from "../models/DailyProblemAttempt.js";
import { createRewardNotification } from "../lib/notifications.js";
import { ensureTodayPotd } from "../ai/orchestrators/potd.orchestrator.js";

const router = Router();

router.get("/today", requireAuth, async (req, res) => {
  const generated = await ensureTodayPotd();
  const problem = generated || (await DailyProblem.findOne({ forDate: new Date().toISOString().slice(0, 10) }).lean());
  if (!problem) return res.json({ problem: null, attempt: null });
  const attempt = await DailyProblemAttempt.findOne({ userId: req.user.id, dailyProblemId: problem._id }).lean();
  res.json({ problem, attempt });
});

router.get("/today/status", requireAuth, async (req, res) => {
  const generated = await ensureTodayPotd();
  const problem = generated || (await DailyProblem.findOne({ forDate: new Date().toISOString().slice(0, 10) }).lean());
  if (!problem) return res.json({ hasProblem: false, solved: false });
  const attempt = await DailyProblemAttempt.findOne({ userId: req.user.id, dailyProblemId: problem._id }).lean();
  res.json({ hasProblem: true, solved: attempt?.status === "solved" });
});

router.post("/submit", requireAuth, async (req, res) => {
  const { dailyProblemId, language, code } = req.body || {};
  const p = await DailyProblem.findById(dailyProblemId).lean();
  if (!p) return res.status(404).json({ message: "Daily problem not found" });
  const previousAttempt = await DailyProblemAttempt.findOne({ userId: req.user.id, dailyProblemId }).lean();

  const tests = Array.isArray(p.testCases) ? p.testCases : [];
  let passed = 0;
  let firstFailed = null;
  for (const tc of tests) {
    const expected = String(tc.expected_output || tc.expectedOutput || "").trim();
    const actual = String(code || "").trim();
    if (expected && actual.includes(expected)) passed += 1;
    else if (!firstFailed) firstFailed = { input: String(tc.stdin || ""), expected, actual };
  }
  const total = tests.length;
  const accepted = total > 0 && passed === total;

  const row = await DailyProblemAttempt.findOneAndUpdate(
    { userId: req.user.id, dailyProblemId },
    {
      $set: {
        status: accepted ? "solved" : "attempted",
        language,
        code,
        attemptedAt: new Date(),
        solvedAt: accepted ? new Date() : null
      }
    },
    { upsert: true, new: true }
  );

  if (accepted && previousAttempt?.status !== "solved") {
    await createRewardNotification({
      userId: req.user.id,
      kind: "potd_solved",
      title: "POD solved",
      message: `You solved today's problem and earned +15 points.`,
      points: 15,
      targetType: "dailyProblem",
      targetId: String(p._id),
    });
  }

  res.json({ passed, total, accepted, firstFailed, attemptId: row._id });
});

export default router;
