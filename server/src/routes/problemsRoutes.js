import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { Problem } from "../models/Problem.js";
import { TestCase } from "../models/TestCase.js";
import { UserProblemStatus } from "../models/UserProblemStatus.js";
import { UserStreak } from "../models/UserStreak.js";
import { Submission } from "../models/Submission.js";

const router = Router();

async function getEffectiveStreak(userId) {
  const streak = await UserStreak.findOne({ userId });
  if (!streak) return { currentStreak: 0, longestStreak: 0 };

  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const lastActive = streak.lastActiveDate;

  if (lastActive && lastActive !== today && lastActive !== yesterday && streak.currentStreak !== 0) {
    streak.currentStreak = 0;
    await streak.save();
  }

  return {
    currentStreak: Number(streak.currentStreak || 0),
    longestStreak: Number(streak.longestStreak || 0),
  };
}

router.get("/", requireAuth, async (req, res) => {
  const problems = await Problem.find({}).sort({ orderIndex: 1 }).lean();
  const statuses = await UserProblemStatus.find({ userId: req.user.id }).lean();
  const statusMap = new Map(statuses.map((s) => [String(s.problemId), s.status]));
  res.json(
    problems.map((p) => ({
      id: p._id,
      slug: p.slug,
      title: p.title,
      difficulty: p.difficulty,
      topic: p.topic,
      tags: p.tags,
      companies: p.companies,
      orderIndex: p.orderIndex,
      premium: p.premium,
      status: statusMap.get(String(p._id)) || null
    }))
  );
});

router.get("/dashboard/stats", requireAuth, async (req, res) => {
  const [total, solved, streak] = await Promise.all([
    Problem.countDocuments(),
    UserProblemStatus.countDocuments({ userId: req.user.id, status: "solved" }),
    getEffectiveStreak(req.user.id),
  ]);
  res.json({
    total,
    solved,
    currentStreak: streak.currentStreak,
    longestStreak: streak.longestStreak
  });
});

router.get("/status/:problemId", requireAuth, async (req, res) => {
  const row = await UserProblemStatus.findOne({ userId: req.user.id, problemId: req.params.problemId }).lean();
  res.json(row ? { status: row.status, bookmarked: row.bookmarked } : { status: "not_started", bookmarked: false });
});

router.get("/submissions/:id", requireAuth, async (req, res) => {
  const row = await Submission.findOne({ _id: req.params.id, userId: req.user.id }).lean();
  if (!row) return res.status(404).json({ message: "Submission not found" });
  res.json(row);
});

router.get("/:slug", requireAuth, async (req, res) => {
  const p = await Problem.findOne({ slug: req.params.slug }).lean();
  if (!p) return res.status(404).json({ message: "Problem not found" });

  const samples = await TestCase.find({ problemId: p._id, sample: true }).sort({ orderIndex: 1 }).lean();
  const status = await UserProblemStatus.findOne({ userId: req.user.id, problemId: p._id }).lean();

  res.json({
    problem: p,
    samples: samples.map((s) => ({ stdin: s.stdin, expectedOutput: s.expectedOutput, orderIndex: s.orderIndex })),
    status: status ? { status: status.status, bookmarked: status.bookmarked } : null
  });
});

router.post("/submit", requireAuth, async (req, res) => {
  const { problemId, language, code, status, runtimeMs, memoryKb, passed, total, errorMessage } = req.body || {};
  const p = await Problem.findById(problemId).lean();
  if (!p) return res.status(404).json({ message: "Problem not found" });

  await Submission.create({
    userId: req.user.id,
    problemId,
    language,
    code,
    status,
    runtimeMs,
    memoryKb,
    passedCount: passed || 0,
    totalCount: total || 0,
    errorMessage: errorMessage || null
  });

  const solved = String(status || "").toLowerCase() === "accepted";
  const now = new Date();
  await UserProblemStatus.findOneAndUpdate(
    { userId: req.user.id, problemId },
    {
      $set: {
        status: solved ? "solved" : "attempted",
        lastAttemptedAt: now,
        solvedAt: solved ? now : null
      },
      $setOnInsert: { bookmarked: false }
    },
    { upsert: true, new: true }
  );

  if (solved) {
    const today = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const streak = await UserStreak.findOne({ userId: req.user.id });
    if (!streak) {
      await UserStreak.create({ userId: req.user.id, currentStreak: 1, longestStreak: 1, lastActiveDate: today });
    } else if (streak.lastActiveDate !== today) {
      const current = streak.lastActiveDate === yesterday ? streak.currentStreak + 1 : 1;
      streak.currentStreak = current;
      streak.longestStreak = Math.max(streak.longestStreak, current);
      streak.lastActiveDate = today;
      await streak.save();
    }
  }

  res.json({ status, passed: passed || 0, total: total || 0, runtimeMs, memoryKb, errorMessage: errorMessage || null });
});

export default router;
