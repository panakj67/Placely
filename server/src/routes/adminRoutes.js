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
import mongoose from "mongoose";

const router = Router();
router.use(requireAuth, requireAdmin);
const isValidObjectId = (v) => mongoose.Types.ObjectId.isValid(String(v || ""));

router.get("/mcqs", async (_req, res) => res.json(await McqQuestion.find({}).sort({ createdAt: -1 }).lean()));
router.post("/mcqs", async (req, res) => {
  const { id, ...payload } = req.body || {};
  const categoryName = String(payload?.category || "").trim();
  const topicName = String(payload?.topic || "").trim();
  const category = await AptitudeCategory.findOne({ name: categoryName }).lean();
  if (!category) return res.status(400).json({ message: "Invalid category. Select from configured aptitude categories." });
  const topic = await AptitudeTopic.findOne({ categoryId: category._id, name: topicName }).lean();
  if (!topic) return res.status(400).json({ message: "Invalid topic for selected category. Select from configured aptitude topics." });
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
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid mock id" });
  await MockTest.findByIdAndDelete(req.params.id);
  await MockTestQuestion.deleteMany({ testId: req.params.id });
  res.json({ ok: true });
});
router.get("/mocks/:testId/assignments", async (req, res) => {
  if (!isValidObjectId(req.params.testId)) return res.status(400).json({ message: "Invalid testId" });
  return res.json(await MockTestQuestion.find({ testId: req.params.testId }).sort({ orderIndex: 1 }).lean());
});
router.get("/mocks/:testId/code-assignments", async (req, res) => {
  if (!isValidObjectId(req.params.testId)) return res.status(400).json({ message: "Invalid testId" });
  return res.json(await MockTestCodeProblem.find({ testId: req.params.testId }).sort({ orderIndex: 1 }).lean());
});
router.post("/mocks/:testId/assignments", async (req, res) => {
  if (!isValidObjectId(req.params.testId)) return res.status(400).json({ message: "Invalid testId" });
  const assignments = req.body?.assignments || [];
  await MockTestQuestion.deleteMany({ testId: req.params.testId });
  let count = 0;
  const errors = [];
  for (const a of assignments) {
    const section = String(a?.section || "").trim();
    if (!section) continue;
    const qids = Array.isArray(a?.questionIds) ? a.questionIds : [];
    const validQids = qids
      .map((q) => String(q || "").trim())
      .filter((q) => isValidObjectId(q));
    for (let i = 0; i < validQids.length; i += 1) {
      const qid = validQids[i];
      try {
        await MockTestQuestion.create({ testId: req.params.testId, section, questionId: qid, orderIndex: i });
      } catch (e) {
        errors.push({ section, questionId: qid, message: e instanceof Error ? e.message : "create failed" });
        continue;
      }
      count += 1;
    }
  }
  res.json({ count, skipped: errors.length, errors });
});
router.post("/mocks/:testId/code-assignments", async (req, res) => {
  if (!isValidObjectId(req.params.testId)) return res.status(400).json({ message: "Invalid testId" });
  const assignments = req.body?.assignments || [];
  console.log("[admin] POST /mocks/:testId/code-assignments received", { testId: req.params.testId, assignmentsCount: assignments.length });
  await MockTestCodeProblem.deleteMany({ testId: req.params.testId });
  let count = 0;
  const errors = [];
  for (const a of assignments) {
    const section = String(a?.section || "").trim();
    if (!section) {
      console.log("[admin] skipping assignment with empty section", a);
      continue;
    }

    // Accept either `problems: [{ problemId, durationMinutes }]` or `problemIds: [id]`
    const problems = Array.isArray(a?.problems)
      ? a.problems
      : Array.isArray(a?.problemIds)
      ? a.problemIds.map((pid) => ({ problemId: pid }))
      : [];

    const validProblems = problems
      .map((p) => ({ problemId: String((p && (p.problemId ?? p)) || "").trim(), durationMinutes: Number(p?.durationMinutes ?? p?.duration_minutes ?? 30) || 30 }))
      .filter((p) => isValidObjectId(p.problemId));

    console.log("[admin] section", section, "problemsRaw", problems, "validProblems", validProblems);

    for (let i = 0; i < validProblems.length; i += 1) {
      const p = validProblems[i];
      try {
        await MockTestCodeProblem.create({ testId: req.params.testId, section, problemId: p.problemId, orderIndex: i, durationMinutes: Math.max(1, p.durationMinutes) });
      } catch (e) {
        errors.push({ section, problemId: p.problemId, message: e instanceof Error ? e.message : "create failed" });
        continue;
      }
      count += 1;
    }
  }
  res.json({ count, skipped: errors.length, errors });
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
  const users = await User.find({}).sort({ createdAt: -1 }).lean();
  const roles = await UserRole.find({ role: "admin" }).lean();
  const admins = new Set(roles.map((r) => String(r.userId)));
  res.json(users.map((u) => ({ id: u._id, email: u.email, fullName: u.fullName, avatarUrl: u.avatarUrl, college: u.college, branch: u.branch, createdAt: u.createdAt, is_admin: admins.has(String(u._id)), isPremium: Boolean(u.isPremium) })));
});
router.post("/users/toggle-admin", async (req, res) => {
  const { userId, makeAdmin } = req.body || {};
  if (String(req.user.id) === String(userId) && !makeAdmin) return res.status(400).json({ message: "You cannot demote yourself" });
  if (makeAdmin) await UserRole.updateOne({ userId, role: "admin" }, { $setOnInsert: { userId, role: "admin" } }, { upsert: true });
  else await UserRole.deleteOne({ userId, role: "admin" });
  res.json({ ok: true });
});

router.post("/users/grant-subscription", async (req, res) => {
  const { userId } = req.body || {};
  if (!userId) return res.status(400).json({ message: "userId required" });
  await User.findByIdAndUpdate(userId, { $set: { isPremium: true } });
  res.json({ ok: true });
});

router.post("/users/revoke-subscription", async (req, res) => {
  const { userId } = req.body || {};
  if (!userId) return res.status(400).json({ message: "userId required" });
  await User.findByIdAndUpdate(userId, { $set: { isPremium: false } });
  res.json({ ok: true });
});

router.get("/dashboard", async (_req, res) => {
  const [mcqs, problems, mocks, users] = await Promise.all([
    McqQuestion.countDocuments(),
    Problem.countDocuments(),
    MockTest.countDocuments(),
    User.countDocuments()
  ]);
  res.json({ counts: { mcqs, problems, mocks, users }, topPerformers: [] });
});

export default router;
