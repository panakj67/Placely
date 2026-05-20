import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { MockTest } from "../models/MockTest.js";
import { MockTestQuestion } from "../models/MockTestQuestion.js";
import { MockTestCodeProblem } from "../models/MockTestCodeProblem.js";
import { MockTestAttempt } from "../models/MockTestAttempt.js";
import { McqQuestion } from "../models/McqQuestion.js";
import { McqAttempt } from "../models/McqAttempt.js";
import { Problem } from "../models/Problem.js";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  const tests = await MockTest.find({}).lean();
  const attempts = await MockTestAttempt.find({ userId: req.user.id }).sort({ completedAt: -1 }).lean();
  const byTest = new Map();
  for (const a of attempts) {
    const testKey = String(a.testId);
    if (!byTest.has(testKey)) byTest.set(testKey, { count: 0, best: 0, lastAttemptId: null });
    if (a.completed) {
      byTest.get(testKey).count += 1;
      if (!byTest.get(testKey).lastAttemptId) byTest.get(testKey).lastAttemptId = String(a._id);
      if (a.total > 0) {
        const pct = Math.round((a.score * 100) / a.total);
        byTest.get(testKey).best = Math.max(byTest.get(testKey).best, pct);
      }
    }
  }

  res.json(
    tests.map((t) => {
      const agg = byTest.get(String(t._id)) || { count: 0, best: 0, lastAttemptId: null };
      return {
        id: t._id,
        slug: t.slug,
        name: t.name,
        company: t.company,
        description: t.description,
        durationMinutes: t.durationMinutes,
        sections: t.sections,
        badge: t.badge,
        premium: t.premium,
        userAttempts: agg.count,
        bestPct: agg.best,
        lastAttemptId: agg.lastAttemptId
      };
    })
  );
});

const loadCodingProblems = async (testId) => {
  const links = await MockTestCodeProblem.find({ testId }).sort({ orderIndex: 1 }).lean();
  const problemIds = links.map((l) => l.problemId);
  const rows = await Problem.find({ _id: { $in: problemIds } }).lean();
  const problemMap = new Map(rows.map((p) => [String(p._id), p]));
  return links.map((l) => {
    const problem = problemMap.get(String(l.problemId));
    if (!problem) return null;
    return {
      id: String(problem._id),
      section: l.section,
      slug: problem.slug,
      title: problem.title,
      description: problem.description,
      constraintsText: problem.constraintsText,
      examples: problem.examples,
      starterCode: problem.starterCode,
      solutionCode: problem.solutionCode,
      topic: problem.topic,
      difficulty: problem.difficulty,
      orderIndex: l.orderIndex,
    };
  }).filter(Boolean);
};

router.get("/attempts", requireAuth, async (req, res) => {
  const rows = await MockTestAttempt.find({ userId: req.user.id }).sort({ startedAt: -1 }).lean();
  res.json(rows);
});

router.get("/attempts/:attemptId", requireAuth, async (req, res) => {
  const row = await MockTestAttempt.findOne({ _id: req.params.attemptId, userId: req.user.id }).lean();
  if (!row) return res.status(404).json({ message: "Attempt not found" });
  res.json(row);
});

router.post("/start", requireAuth, async (req, res) => {
  const { slug } = req.body || {};
  const test = await MockTest.findOne({ slug });
  if (!test) return res.status(404).json({ message: "Test not found" });

  let attempt = await MockTestAttempt.findOne({ userId: req.user.id, testId: test._id, completed: false }).sort({ startedAt: -1 });
  
  if (!attempt) {
    const links = await MockTestQuestion.find({ testId: test._id }).lean();
    const total = links.length;
    const now = Date.now();
    const deadlines = {};
    for (const s of test.sections || []) {
      deadlines[s.key] = now + Number(s.duration_minutes || s.durationMinutes || 0) * 60000;
    }
    attempt = await MockTestAttempt.create({
      userId: req.user.id,
      testId: test._id,
      total,
      answers: {},
      sectionScores: {},
      attemptState: {
        sectionDeadlines: deadlines,
        lockedSections: [],
        currentSection: (test.sections || [])[0]?.key || null
      }
    });
  } else {
    // When resuming: recalculate deadlines from current time to prevent stale timeouts
    // This fixes the "auto-submit on resume" bug caused by stale absolute timestamps
    const now = Date.now();
    const deadlines = {};
    for (const s of test.sections || []) {
      deadlines[s.key] = now + Number(s.duration_minutes || s.durationMinutes || 0) * 60000;
    }
    const attemptState = attempt.attemptState || {};
    attemptState.sectionDeadlines = deadlines;
    attempt.attemptState = attemptState;
    await attempt.save();
  }

  const links = await MockTestQuestion.find({ testId: test._id }).sort({ orderIndex: 1 }).lean();
  const qids = links.map((l) => l.questionId);
  const qs = await McqQuestion.find({ _id: { $in: qids } }).lean();
  const qmap = new Map(qs.map((q) => [String(q._id), q]));
  const codingProblems = await loadCodingProblems(test._id);

  const questions = links.map((l) => {
    const q = qmap.get(String(l.questionId));
    if (!q) return null;
    return {
      id: String(q._id),
      section: l.section,
      question: q.question,
      options: q.options,
      difficulty: q.difficulty,
      topic: q.topic,
      correctIndex: q.correctIndex,
    };
  }).filter(Boolean);

  res.json({
    attemptId: attempt._id,
    startedAt: attempt.startedAt,
    test: {
      id: test._id,
      slug: test.slug,
      name: test.name,
      company: test.company,
      sections: test.sections
    },
    questions,
    answers: attempt.answers || {},
    attemptState: attempt.attemptState || {},
    codingProblems,
  });
});

router.post("/state", requireAuth, async (req, res) => {
  const { attemptId, answers, currentSection, lockedSections } = req.body || {};
  const a = await MockTestAttempt.findOne({ _id: attemptId, userId: req.user.id });
  if (!a) return res.status(404).json({ message: "Attempt not found" });

  const state = { ...(a.attemptState || {}) };
  if (currentSection !== undefined) state.currentSection = currentSection;
  if (lockedSections !== undefined) state.lockedSections = lockedSections;

  a.answers = answers || {};
  a.attemptState = state;
  await a.save();
  res.json({ ok: true });
});

router.post("/submit", requireAuth, async (req, res) => {
  const { attemptId, answers = {}, durationSeconds = 0 } = req.body || {};
  const a = await MockTestAttempt.findOne({ _id: attemptId, userId: req.user.id });
  if (!a) return res.status(404).json({ message: "Attempt not found" });

  const links = await MockTestQuestion.find({ testId: a.testId }).lean();
  const qids = links.map((l) => l.questionId);
  const qs = await McqQuestion.find({ _id: { $in: qids } }).lean();
  const qmap = new Map(qs.map((q) => [String(q._id), q]));

  let score = 0;
  let correct = 0;
  const sectionScores = {};

  for (const l of links) {
    const key = String(l.questionId);
    const q = qmap.get(key);
    if (!q) continue;
    const selected = answers[key];
    const isCorrect = Number(selected) === Number(q.correctIndex);

    if (!sectionScores[l.section]) sectionScores[l.section] = { correct: 0, total: 0 };
    sectionScores[l.section].total += 1;

    if (selected === undefined || selected === null || selected === "") continue;

    if (isCorrect) {
      score += 4;
      correct += 1;
      sectionScores[l.section].correct += 1;
    } else {
      score -= 1;
    }

    await McqAttempt.create({
      userId: req.user.id,
      questionId: q._id,
      selectedIndex: Number(selected),
      isCorrect,
      timeSpentSeconds: 0,
      source: "mock",
      mockAttemptId: a._id,
      category: q.category,
      topic: q.topic || "General",
      difficulty: q.difficulty
    });
  }

  a.answers = answers;
  a.score = score;
  a.total = links.length;
  a.sectionScores = sectionScores;
  a.durationSeconds = Number(durationSeconds) || 0;
  a.completed = true;
  a.completedAt = new Date();
  await a.save();

  res.json({ attemptId: a._id, score, total: links.length, correct, durationSeconds: a.durationSeconds });
});

router.get("/result/:attemptId", requireAuth, async (req, res) => {
  const a = await MockTestAttempt.findOne({ _id: req.params.attemptId, userId: req.user.id }).lean();
  if (!a) return res.status(404).json({ message: "Attempt not found" });

  const test = await MockTest.findById(a.testId).lean();
  const links = await MockTestQuestion.find({ testId: a.testId }).sort({ orderIndex: 1 }).lean();
  const qids = links.map((l) => l.questionId);
  const qs = await McqQuestion.find({ _id: { $in: qids } }).lean();
  const qmap = new Map(qs.map((q) => [String(q._id), q]));
  const answers = a.answers || {};
  const codingProblems = await loadCodingProblems(a.testId);

  const questions = links.map((l) => {
    const q = qmap.get(String(l.questionId));
    if (!q) return null;
    const selectedIndex = answers[String(l.questionId)];
    const selectedNumber = selectedIndex === undefined || selectedIndex === null || selectedIndex === "" ? null : Number(selectedIndex);
    const isCorrect = selectedNumber !== null && Number(selectedNumber) === Number(q.correctIndex);
    return {
      id: String(q._id),
      section: l.section,
      question: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation ?? null,
      topic: q.topic || "General",
      difficulty: q.difficulty,
      selectedIndex: selectedNumber,
      isCorrect,
    };
  }).filter(Boolean);

  const sectionScores = {};
  const topicStats = new Map();
  let correctCount = 0;

  for (const q of questions) {
    if (!sectionScores[q.section]) sectionScores[q.section] = { correct: 0, total: 0 };
    sectionScores[q.section].total += 1;
    const topicKey = String(q.topic || "General");
    if (!topicStats.has(topicKey)) topicStats.set(topicKey, { correct: 0, attempted: 0 });
    const stat = topicStats.get(topicKey);
    if (q.selectedIndex !== null) {
      stat.attempted += 1;
      if (q.isCorrect) {
        stat.correct += 1;
        sectionScores[q.section].correct += 1;
        correctCount += 1;
      }
    }
  }

  const weakTopics = Array.from(topicStats.entries())
    .map(([topic, stat]) => ({
      topic,
      attempted: stat.attempted,
      accuracy: stat.attempted ? Math.round((stat.correct * 100) / stat.attempted) : 0,
    }))
    .filter((item) => item.attempted > 0 && item.accuracy < 60)
    .sort((a, b) => a.accuracy - b.accuracy);

  res.json({
    attempt: {
      score: correctCount,
      total: questions.length,
      section_scores: sectionScores,
      duration_seconds: Number(a.durationSeconds || 0),
    },
    test: test ? { name: test.name, company: test.company } : null,
    questions,
    codingProblems,
    weakTopics,
  });
});

router.get("/:id", requireAuth, async (req, res) => {
  const row = await MockTest.findById(req.params.id).lean();
  if (!row) return res.status(404).json({ message: "Test not found" });
  res.json(row);
});

export default router;
