import { Router } from "express";
import { requireAdmin, requireAuth } from "../middleware/auth.js";
import { McqQuestion } from "../models/McqQuestion.js";
import { MockTest } from "../models/MockTest.js";
import { MockTestQuestion } from "../models/MockTestQuestion.js";
import { MockTestCodeProblem } from "../models/MockTestCodeProblem.js";
import { Problem } from "../models/Problem.js";
import { TestCase } from "../models/TestCase.js";
import { AptitudeCategory } from "../models/AptitudeCategory.js";
import { AptitudeTopic } from "../models/AptitudeTopic.js";
import { DsaTopic } from "../models/DsaTopic.js";
import { UserRole } from "../models/UserRole.js";
import { User } from "../models/User.js";
import { DailyProblem } from "../models/DailyProblem.js";

const router = Router();
router.use(requireAuth, requireAdmin);

router.get("/mcqs", async (_req, res) => res.json(await McqQuestion.find({}).sort({ createdAt: -1 }).lean()));
router.post("/mcqs", async (req, res) => {
  const { id, ...payload } = req.body || {};
  const row = id ? await McqQuestion.findByIdAndUpdate(id, payload, { new: true }) : await McqQuestion.create(payload);
  res.json({ id: row._id });
});
router.delete("/mcqs/:id", async (req, res) => { await McqQuestion.findByIdAndDelete(req.params.id); res.json({ ok: true }); });

router.get("/mocks", async (_req, res) => res.json(await MockTest.find({}).sort({ createdAt: -1 }).lean()));
router.post("/mocks", async (req, res) => {
  const { id, ...payload } = req.body || {};
  const row = id ? await MockTest.findByIdAndUpdate(id, payload, { new: true }) : await MockTest.create(payload);
  res.json({ id: row._id });
});
router.delete("/mocks/:id", async (req, res) => {
  await MockTest.findByIdAndDelete(req.params.id);
  await MockTestQuestion.deleteMany({ testId: req.params.id });
  await MockTestCodeProblem.deleteMany({ testId: req.params.id });
  res.json({ ok: true });
});
router.get("/mocks/:testId/assignments", async (req, res) => res.json(await MockTestQuestion.find({ testId: req.params.testId }).sort({ orderIndex: 1 }).lean()));
router.post("/mocks/:testId/assignments", async (req, res) => {
  const assignments = req.body?.assignments || [];
  await MockTestQuestion.deleteMany({ testId: req.params.testId });
  let count = 0;
  for (const a of assignments) {
    const qids = a.questionIds || [];
    for (let i = 0; i < qids.length; i += 1) {
      await MockTestQuestion.create({ testId: req.params.testId, section: a.section, questionId: qids[i], orderIndex: i });
      count += 1;
    }
  }
  res.json({ count });
});

router.get("/mocks/:testId/code-assignments", async (req, res) => {
  const rows = await MockTestCodeProblem.find({ testId: req.params.testId }).sort({ orderIndex: 1 }).lean();
  res.json(rows);
});

router.post("/mocks/:testId/code-assignments", async (req, res) => {
  const assignments = req.body?.assignments || [];
  await MockTestCodeProblem.deleteMany({ testId: req.params.testId });
  let count = 0;

  for (const a of assignments) {
    const section = String(a?.section ?? "").trim();
    if (!section) continue;

    const problems = Array.isArray(a?.problems)
      ? a.problems
      : Array.isArray(a?.problemIds)
      ? a.problemIds.map((problemId) => ({ problemId }))
      : [];

    for (let i = 0; i < problems.length; i += 1) {
      const p = problems[i] ?? {};
      const problemId = String(p?.problemId ?? p ?? "").trim();
      if (!problemId) continue;
      const durationMinutes = Math.max(1, Number(p?.durationMinutes ?? p?.duration_minutes ?? 30) || 30);
      await MockTestCodeProblem.create({
        testId: req.params.testId,
        section,
        problemId,
        orderIndex: i,
        durationMinutes,
      });
      count += 1;
    }
  }

  res.json({ count });
});

router.get("/problems", async (_req, res) => res.json(await Problem.find({}).sort({ orderIndex: 1 }).lean()));
router.post("/problems", async (req, res) => {
  const { id, testCases = [], constraints, starter_code, solution_code, time_limit_ms, memory_limit_mb, is_premium, order_index, ...rest } = req.body || {};
  const payload = {
    ...rest,
    constraintsText: constraints,
    starterCode: starter_code,
    solutionCode: solution_code,
    timeLimitMs: time_limit_ms,
    memoryLimitMb: memory_limit_mb,
    premium: is_premium,
    orderIndex: order_index
  };
  let row;
  if (id) row = await Problem.findByIdAndUpdate(id, payload, { new: true });
  else row = await Problem.create(payload);

  await TestCase.deleteMany({ problemId: row._id });
  for (let i = 0; i < testCases.length; i += 1) {
    const t = testCases[i];
    await TestCase.create({ problemId: row._id, stdin: t.stdin, expectedOutput: t.expected_output, sample: !!t.is_sample, weight: t.weight || 1, orderIndex: i });
  }
  res.json({ id: row._id });
});
router.get("/problems/:id", async (req, res) => {
  const problem = await Problem.findById(req.params.id).lean();
  if (!problem) return res.status(404).json({ message: "Problem not found" });
  const testCases = await TestCase.find({ problemId: req.params.id }).sort({ orderIndex: 1 }).lean();
  res.json({ problem, testCases });
});
router.delete("/problems/:id", async (req, res) => { await TestCase.deleteMany({ problemId: req.params.id }); await Problem.findByIdAndDelete(req.params.id); res.json({ ok: true }); });

router.get("/categories", async (_req, res) => {
  const [aptitudeCategories, aptitudeTopics, dsaTopics] = await Promise.all([
    AptitudeCategory.find({}).sort({ sortOrder: 1 }).lean(),
    AptitudeTopic.find({}).sort({ sortOrder: 1 }).lean(),
    DsaTopic.find({}).sort({ sortOrder: 1 }).lean()
  ]);
  res.json({ aptitudeCategories, aptitudeTopics, dsaTopics });
});
router.post("/categories/aptitude", async (req, res) => {
  const { id, name, sortOrder, sort_order } = req.body || {};
  const row = id ? await AptitudeCategory.findByIdAndUpdate(id, { name, sortOrder: sortOrder ?? sort_order ?? 0 }, { new: true }) : await AptitudeCategory.create({ name, sortOrder: sortOrder ?? sort_order ?? 0 });
  res.json({ id: row._id });
});
router.delete("/categories/aptitude/:id", async (req, res) => { await AptitudeCategory.findByIdAndDelete(req.params.id); res.json({ ok: true }); });

router.post("/topics/aptitude", async (req, res) => {
  const { id, category_id, categoryId, name, sortOrder, sort_order } = req.body || {};
  const payload = { categoryId: categoryId || category_id, name, sortOrder: sortOrder ?? sort_order ?? 0 };
  const row = id ? await AptitudeTopic.findByIdAndUpdate(id, payload, { new: true }) : await AptitudeTopic.create(payload);
  res.json({ id: row._id });
});
router.delete("/topics/aptitude/:id", async (req, res) => { await AptitudeTopic.findByIdAndDelete(req.params.id); res.json({ ok: true }); });

router.post("/topics/dsa", async (req, res) => {
  const { id, name, sortOrder, sort_order } = req.body || {};
  const row = id ? await DsaTopic.findByIdAndUpdate(id, { name, sortOrder: sortOrder ?? sort_order ?? 0 }, { new: true }) : await DsaTopic.create({ name, sortOrder: sortOrder ?? sort_order ?? 0 });
  res.json({ id: row._id });
});
router.delete("/topics/dsa/:id", async (req, res) => { await DsaTopic.findByIdAndDelete(req.params.id); res.json({ ok: true }); });

router.get("/users", async (_req, res) => {
  // Return users along with realtime stats: points, mcq_correct, dsa_solved
  const users = await User.find({}).sort({ createdAt: -1 }).lean();
  const roles = await UserRole.find({ role: "admin" }).lean();
  const admins = new Set(roles.map((r) => String(r.userId)));

  const userIds = users.map((u) => u._id);

  // Aggregate MCQ correct counts per user
  const mcqAgg = await McqAttempt.aggregate([
    { $match: { userId: { $in: userIds }, isCorrect: true } },
    { $group: { _id: "$userId", mcq_correct: { $sum: 1 } } },
  ]);
  const mcqMap = new Map(mcqAgg.map((r) => [String(r._id), r.mcq_correct]));

  // Aggregate DSA solved counts per user (based on UserProblemStatus.solvedAt)
  const dsaAgg = await UserProblemStatus.aggregate([
    { $match: { userId: { $in: userIds }, solvedAt: { $ne: null } } },
    { $group: { _id: "$userId", dsa_solved: { $sum: 1 } } },
  ]);
  const dsaMap = new Map(dsaAgg.map((r) => [String(r._id), r.dsa_solved]));

  // Aggregate completed mock test scores per user
  const mockAgg = await MockTestAttempt.aggregate([
    { $match: { userId: { $in: userIds }, completed: true } },
    { $group: { _id: "$userId", mock_score: { $sum: "$score" } } },
  ]);
  const mockMap = new Map(mockAgg.map((r) => [String(r._id), r.mock_score]));

  // Build response; compute a simple points metric (mock score + mcq_correct + dsa_solved*10)
  const resp = users.map((u) => {
    const id = String(u._id);
    const mcq_correct = Number(mcqMap.get(id) ?? 0);
    const dsa_solved = Number(dsaMap.get(id) ?? 0);
    const mock_score = Number(mockMap.get(id) ?? 0);
    const points = mock_score + mcq_correct + dsa_solved * 10;
    return {
      id: u._id,
      email: u.email,
      fullName: u.fullName,
      avatarUrl: u.avatarUrl,
      college: u.college,
      branch: u.branch,
      createdAt: u.createdAt,
      is_admin: admins.has(id),
      points,
      mcq_correct,
      dsa_solved,
    };
  });

  // Sort by points desc to match frontend expectation
  resp.sort((a, b) => b.points - a.points);
  res.json(resp);
});
router.post("/users/toggle-admin", async (req, res) => {
  const { userId, makeAdmin } = req.body || {};
  if (String(req.user.id) === String(userId) && !makeAdmin) return res.status(400).json({ message: "You cannot demote yourself" });
  if (makeAdmin) await UserRole.updateOne({ userId, role: "admin" }, { $setOnInsert: { userId, role: "admin" } }, { upsert: true });
  else await UserRole.deleteOne({ userId, role: "admin" });
  res.json({ ok: true });
});

router.get("/dashboard", async (_req, res) => {
  const [mcqs, problems, mocks, users, todayProblem] = await Promise.all([
    McqQuestion.countDocuments(),
    Problem.countDocuments(),
    MockTest.countDocuments(),
    User.countDocuments(),
    DailyProblem.findOne({}).sort({ forDate: -1 }).lean()
  ]);
  res.json({ counts: { mcqs, problems, mocks, users }, todayProblem, topPerformers: [] });
});

router.get("/daily-problems", async (_req, res) => res.json(await DailyProblem.find({}).sort({ forDate: -1 }).limit(60).lean()));
router.post("/daily-problems/generate", async (_req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  let row = await DailyProblem.findOne({ forDate: today });
  if (!row) {
    row = await DailyProblem.create({
      forDate: today,
      title: "Daily Problem",
      slug: `daily-${today}`,
      description: "Generated fallback problem",
      difficulty: "Medium",
      topic: "Arrays",
      examples: [],
      starterCode: {},
      testCases: [],
      generatedBy: "admin-fallback"
    });
  }
  res.json({ id: row._id, slug: row.slug, generated: true });
});

export default router;
