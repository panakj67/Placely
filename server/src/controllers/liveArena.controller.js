import { Router } from "express";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { LiveTest } from "../models/LiveTest.js";
import { LiveTestQuestion } from "../models/LiveTestQuestion.js";
import { LiveTestCodeProblem } from "../models/LiveTestCodeProblem.js";
import { LiveTestAttempt } from "../models/LiveTestAttempt.js";
import { LeaderboardEntry } from "../models/LeaderboardEntry.js";
import { LiveSubmission } from "../models/LiveSubmission.js";
import { User } from "../models/User.js";
import { Ranking } from "../models/Ranking.js";
import { McqQuestion } from "../models/McqQuestion.js";
import { Problem } from "../models/Problem.js";
import { getLiveArenaIo } from "../sockets/liveArena.socket.js";
import mongoose from "mongoose";

const router = Router();
const answerLimiter = new Map();
const isValidObjectId = (v) => mongoose.Types.ObjectId.isValid(String(v || ""));

const nowMs = () => Date.now();
const toId = (v) => String(v || "");

function getStatus(test) {
  if (test.status === "cancelled") return "cancelled";
  const now = nowMs();
  const start = new Date(test.startTime).getTime();
  const end = new Date(test.endTime).getTime();
  if (now < start) return "upcoming";
  if (now <= end) return "ongoing";
  return "completed";
}

function getBadge(rank) {
  if (rank === 1) return "diamond";
  if (rank === 2) return "gold";
  if (rank === 3) return "bronze";
  return "none";
}

function sanitizeQuestion(question) {
  return {
    id: String(question._id),
    sectionKey: question.sectionKey,
    type: question.type,
    prompt: question.prompt,
    options: question.options,
    topic: question.topic,
    difficulty: question.difficulty,
    points: question.points,
  };
}

function isCorrect(question, answer) {
  if (question.type === "mcq") return Number(answer) === Number(question.correctOptions?.[0]);
  if (question.type === "multiple_correct") {
    const selected = Array.isArray(answer) ? answer.map(Number).sort((a, b) => a - b) : [];
    const expected = (question.correctOptions || []).map(Number).sort((a, b) => a - b);
    return selected.length === expected.length && selected.every((v, i) => v === expected[i]);
  }
  if (question.type === "numerical") {
    const numeric = Number(answer);
    if (!Number.isFinite(numeric) || question.numericalAnswer == null) return false;
    return Math.abs(numeric - Number(question.numericalAnswer)) <= Number(question.tolerance || 0);
  }
  return false;
}

async function recomputeAttempt(test, attempt) {
  const questions = await LiveTestQuestion.find({ liveTestId: test._id }).lean();
  const questionMap = new Map(questions.map((q) => [String(q._id), q]));
  let score = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let attemptedCount = 0;
  let codingScore = 0;
  let codingPassedCount = 0;
  let codingTotalCount = 0;

  for (const [qid, answer] of Object.entries(attempt.answers || {})) {
    const question = questionMap.get(String(qid));
    if (!question) continue;
    attemptedCount += 1;
    if (isCorrect(question, answer)) {
      score += Number(question.points || test.pointsPerQuestion || 4);
      correctCount += 1;
    } else {
      score -= Number(test.negativeMarking || 0);
      incorrectCount += 1;
    }
  }

  // Coding score policy: 1 point per passed test case (e.g. 5/10 => 5 points).
  // Keep best submission per problem in attempt.codingSubmissions.
  for (const row of Object.values(attempt.codingSubmissions || {})) {
    const passed = Math.max(0, Number(row?.passedCount || 0));
    const total = Math.max(0, Number(row?.totalCount || 0));
    codingPassedCount += passed;
    codingTotalCount += total;
    codingScore += passed;
  }

  score += codingScore;

  const overallAttempted = attemptedCount + codingTotalCount;
  const overallCorrect = correctCount + codingPassedCount;
  const accuracy = overallAttempted ? Math.round((overallCorrect * 10000) / overallAttempted) / 100 : 0;
  const startedAt = attempt.startedAt ? new Date(attempt.startedAt).getTime() : nowMs();
  const upperBoundEnd = Math.min(new Date(test.endTime).getTime(), startedAt + Number(test.durationMinutes) * 60000);
  const timeTakenSeconds = Math.max(0, Math.floor((Math.min(nowMs(), upperBoundEnd) - startedAt) / 1000));

  attempt.score = score;
  attempt.correctCount = correctCount;
  attempt.incorrectCount = incorrectCount;
  attempt.attemptedCount = attemptedCount;
  attempt.accuracy = accuracy;
  attempt.timeTakenSeconds = timeTakenSeconds;
  attempt.codingScore = codingScore;
  attempt.codingPassedCount = codingPassedCount;
  attempt.codingTotalCount = codingTotalCount;
  return attempt;
}

async function publishLeaderboard(liveTestId, finalize = false) {
  const entries = await LeaderboardEntry.find({ liveTestId }).sort({ score: -1, timeTakenSeconds: 1, updatedAt: 1 }).lean();
  const bulk = [];
  const normalized = entries.map((entry, idx) => {
    const rank = idx + 1;
    const badge = getBadge(rank);
    bulk.push({ updateOne: { filter: { _id: entry._id }, update: { $set: { rank, badge, isFinal: finalize ? true : entry.isFinal } } } });
    return { userId: String(entry.userId), userName: entry.userName, rank, score: entry.score, accuracy: entry.accuracy, timeTakenSeconds: entry.timeTakenSeconds, badge };
  });
  if (bulk.length) await LeaderboardEntry.bulkWrite(bulk);
  getLiveArenaIo().to(`live-test:${String(liveTestId)}`).emit("live:leaderboard:update", { entries: normalized, finalized: finalize });
  return normalized;
}

function buildSectionDeadlines(sections, startMs) {
  const deadlines = {};
  let cursor = startMs;
  for (const s of sections) {
    cursor += Math.max(1, Number(s.durationMinutes || s.duration_minutes || 1)) * 60000;
    deadlines[String(s.key)] = cursor;
  }
  return deadlines;
}

function normalizeLiveTestPayload(body) {
  const title = String(body.title || "").trim();
  const sections = Array.isArray(body.sections) ? body.sections : [];
  const manualQuestions = Array.isArray(body.questions) ? body.questions : [];
  const mcqAssignments = body.mcqAssignments && typeof body.mcqAssignments === "object" ? body.mcqAssignments : {};
  const dsaAssignments = body.dsaAssignments && typeof body.dsaAssignments === "object" ? body.dsaAssignments : {};
  const startTime = new Date(body.startTime);
  const endTime = new Date(body.endTime);

  if (!title) return { error: "Title is required" };
  if (!sections.length) return { error: "At least one section is required" };
  if (!Number.isFinite(startTime.getTime()) || !Number.isFinite(endTime.getTime()) || endTime <= startTime) {
    return { error: "Invalid start/end time" };
  }

  const normalizedSections = sections.map((s, idx) => ({
    key: String(s.key || `section-${idx + 1}`),
    name: String(s.name || `Section ${idx + 1}`),
    type: String(s.type || "mcq"),
    durationMinutes: Math.max(1, Number(s.durationMinutes || s.duration_minutes || 10)),
    orderIndex: idx,
  }));

  return {
    title,
    description: String(body.description || ""),
    startTime,
    endTime,
    durationMinutes: normalizedSections.reduce((sum, s) => sum + Number(s.durationMinutes), 0),
    difficulty: body.difficulty || "Mixed",
    topics: Array.isArray(body.topics) ? body.topics.map(String) : [],
    pointsPerQuestion: Number(body.pointsPerQuestion || 4),
    negativeMarking: Number(body.negativeMarking || 0),
    randomizeQuestions: Boolean(body.randomizeQuestions),
    lockAfterStart: body.lockAfterStart !== false,
    leaderboardVisibleDuringExam: body.leaderboardVisibleDuringExam !== false,
    maxParticipants: Number(body.maxParticipants || 0),
    normalizedSections,
    manualQuestions,
    mcqAssignments,
    dsaAssignments,
  };
}

async function rebuildTestQuestionSets(testId, parsed) {
  const questionDocs = [];
  for (const section of parsed.normalizedSections) {
    const sectionKey = section.key;
    const manualInSection = parsed.manualQuestions.filter((q) => String(q.sectionKey || "") === sectionKey);
    manualInSection.forEach((q) => questionDocs.push({
      liveTestId: testId,
      sectionKey,
      type: q.type,
      prompt: String(q.prompt || ""),
      options: Array.isArray(q.options) ? q.options.map(String) : [],
      correctOptions: Array.isArray(q.correctOptions) ? q.correctOptions.map(Number) : [],
      numericalAnswer: q.numericalAnswer == null ? null : Number(q.numericalAnswer),
      tolerance: Number(q.tolerance || 0),
      points: Number(q.points || parsed.pointsPerQuestion),
      orderIndex: questionDocs.length,
      topic: String(q.topic || section.name),
      difficulty: q.difficulty || parsed.difficulty || "Medium",
    }));

    const bankIds = Array.isArray(parsed.mcqAssignments[sectionKey]) ? parsed.mcqAssignments[sectionKey] : [];
    if (bankIds.length) {
      const bankMcqs = await McqQuestion.find({ _id: { $in: bankIds } }).lean();
      bankMcqs.forEach((q) => questionDocs.push({
        liveTestId: testId,
        sectionKey,
        type: "mcq",
        prompt: q.question,
        options: q.options || [],
        correctOptions: [Number(q.correctIndex ?? 0)],
        numericalAnswer: null,
        tolerance: 0,
        points: Number(parsed.pointsPerQuestion || 4),
        orderIndex: questionDocs.length,
        topic: q.topic || section.name,
        difficulty: q.difficulty || "Medium",
        sourceMcqId: q._id,
      }));
    }
  }

  const codingDocs = [];
  for (const section of parsed.normalizedSections) {
    const ids = Array.isArray(parsed.dsaAssignments[section.key]) ? parsed.dsaAssignments[section.key] : [];
    if (!ids.length) continue;
    const bankProblems = await Problem.find({ _id: { $in: ids } }).select("_id").lean();
    bankProblems.forEach((p, idx) => codingDocs.push({
      liveTestId: testId,
      sectionKey: section.key,
      problemId: p._id,
      orderIndex: idx,
      durationMinutes: Math.max(1, Number(section.durationMinutes || 30)),
    }));
  }

  await LiveTestQuestion.deleteMany({ liveTestId: testId });
  await LiveTestCodeProblem.deleteMany({ liveTestId: testId });
  if (questionDocs.length) await LiveTestQuestion.insertMany(questionDocs);
  if (codingDocs.length) await LiveTestCodeProblem.insertMany(codingDocs);
  return { totalQuestions: questionDocs.length + codingDocs.length };
}

async function buildAssignmentsForEdit(testId) {
  const mcqQuestions = await LiveTestQuestion.find({ liveTestId: testId, type: "mcq" }).select("_id sectionKey prompt options sourceMcqId").lean();
  const codingDocs = await LiveTestCodeProblem.find({ liveTestId: testId }).select("sectionKey problemId").lean();

  const mcqAssignments = {};
  const unresolved = [];
  for (const q of mcqQuestions) {
    const key = String(q.sectionKey || "");
    if (!key) continue;
    if (!mcqAssignments[key]) mcqAssignments[key] = [];
    if (q.sourceMcqId) {
      mcqAssignments[key].push(String(q.sourceMcqId));
      continue;
    }
    unresolved.push(q);
  }

  if (unresolved.length) {
    const maybeMatches = await McqQuestion.find({
      question: { $in: unresolved.map((q) => String(q.prompt || "")) },
    }).select("_id question options").lean();
    const byPrompt = new Map();
    for (const row of maybeMatches) {
      const p = String(row.question || "");
      if (!byPrompt.has(p)) byPrompt.set(p, []);
      byPrompt.get(p).push(row);
    }

    for (const q of unresolved) {
      const key = String(q.sectionKey || "");
      const candidates = byPrompt.get(String(q.prompt || "")) || [];
      const exact = candidates.find((c) => JSON.stringify(c.options || []) === JSON.stringify(q.options || []));
      if (exact) mcqAssignments[key].push(String(exact._id));
    }
  }

  const dsaAssignments = {};
  for (const row of codingDocs) {
    const key = String(row.sectionKey || "");
    if (!key) continue;
    if (!dsaAssignments[key]) dsaAssignments[key] = [];
    dsaAssignments[key].push(String(row.problemId));
  }

  return { mcqAssignments, dsaAssignments };
}

router.get("/tests", requireAuth, async (_req, res) => {
  const rows = await LiveTest.find({ status: { $ne: "cancelled" } }).sort({ startTime: 1 }).lean();
  const ids = rows.map((t) => t._id);
  const participantsAgg = await LiveTestAttempt.aggregate([{ $match: { liveTestId: { $in: ids } } }, { $group: { _id: "$liveTestId", participants: { $sum: 1 } } }]);
  const participantMap = new Map(participantsAgg.map((r) => [String(r._id), Number(r.participants || 0)]));
  const myAttempts = await LiveTestAttempt.find({ liveTestId: { $in: ids }, userId: _req.user.id }).select("_id liveTestId status").lean();
  const myAttemptMap = new Map(myAttempts.map((a) => [String(a.liveTestId), { attemptId: String(a._id), status: a.status }]));
  res.json(rows.map((test) => ({
    id: String(test._id),
    title: test.title,
    description: test.description,
    startTime: test.startTime,
    endTime: test.endTime,
    durationMinutes: test.durationMinutes,
    difficulty: test.difficulty,
    totalQuestions: test.totalQuestions,
    topics: test.topics || [],
    sections: test.sections || [],
    participants: participantMap.get(String(test._id)) || 0,
    status: getStatus(test),
    leaderboardVisibleDuringExam: test.leaderboardVisibleDuringExam,
    lockAfterStart: test.lockAfterStart,
    myAttempt: myAttemptMap.get(String(test._id)) || null,
  })));
});

router.get("/admin/tests/:testId/edit-data", requireAuth, requireAdmin, async (req, res) => {
  if (!isValidObjectId(req.params.testId)) return res.status(400).json({ message: "Invalid test id" });
  const test = await LiveTest.findById(req.params.testId).lean();
  if (!test) return res.status(404).json({ message: "Live test not found" });
  const assignments = await buildAssignmentsForEdit(test._id);
  res.json({
    id: String(test._id),
    ...assignments,
  });
});

router.get("/rankings/weekly", requireAuth, async (_req, res) => {
  const weekStart = new Date();
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - 7);
  const rows = await LeaderboardEntry.aggregate([
    { $match: { updatedAt: { $gte: weekStart } } },
    { $group: { _id: "$userId", userName: { $first: "$userName" }, weeklyScore: { $sum: "$score" } } },
    { $sort: { weeklyScore: -1 } },
    { $limit: 100 },
  ]);
  res.json(rows.map((row, idx) => ({ rank: idx + 1, userName: row.userName, weeklyScore: row.weeklyScore })));
});

router.post("/admin/tests", requireAuth, requireAdmin, async (req, res) => {
  const body = req.body || {};
  const parsed = normalizeLiveTestPayload(body);
  if (parsed.error) return res.status(400).json({ message: parsed.error });

  const test = await LiveTest.create({
    title: parsed.title,
    description: parsed.description,
    startTime: parsed.startTime,
    endTime: parsed.endTime,
    durationMinutes: parsed.durationMinutes,
    difficulty: parsed.difficulty,
    topics: parsed.topics,
    pointsPerQuestion: parsed.pointsPerQuestion,
    negativeMarking: parsed.negativeMarking,
    randomizeQuestions: parsed.randomizeQuestions,
    lockAfterStart: parsed.lockAfterStart,
    leaderboardVisibleDuringExam: parsed.leaderboardVisibleDuringExam,
    maxParticipants: parsed.maxParticipants,
    createdBy: req.user.id,
    sections: parsed.normalizedSections,
    totalQuestions: 0,
  });

  const rebuilt = await rebuildTestQuestionSets(test._id, parsed);
  test.totalQuestions = rebuilt.totalQuestions;
  await test.save();
  res.status(201).json({ id: String(test._id) });
});

router.put("/admin/tests/:testId", requireAuth, requireAdmin, async (req, res) => {
  if (!isValidObjectId(req.params.testId)) return res.status(400).json({ message: "Invalid test id" });
  const test = await LiveTest.findById(req.params.testId);
  if (!test) return res.status(404).json({ message: "Live test not found" });
  if (getStatus(test) === "ongoing") return res.status(400).json({ message: "Ongoing tests cannot be edited" });

  const parsed = normalizeLiveTestPayload(req.body || {});
  if (parsed.error) return res.status(400).json({ message: parsed.error });

  test.title = parsed.title;
  test.description = parsed.description;
  test.startTime = parsed.startTime;
  test.endTime = parsed.endTime;
  test.durationMinutes = parsed.durationMinutes;
  test.difficulty = parsed.difficulty;
  test.topics = parsed.topics;
  test.pointsPerQuestion = parsed.pointsPerQuestion;
  test.negativeMarking = parsed.negativeMarking;
  test.randomizeQuestions = parsed.randomizeQuestions;
  test.lockAfterStart = parsed.lockAfterStart;
  test.leaderboardVisibleDuringExam = parsed.leaderboardVisibleDuringExam;
  test.maxParticipants = parsed.maxParticipants;
  test.sections = parsed.normalizedSections;

  const rebuilt = await rebuildTestQuestionSets(test._id, parsed);
  test.totalQuestions = rebuilt.totalQuestions;
  await test.save();
  res.json({ id: String(test._id), updated: true });
});

router.delete("/admin/tests/:testId", requireAuth, requireAdmin, async (req, res) => {
  if (!isValidObjectId(req.params.testId)) return res.status(400).json({ message: "Invalid test id" });
  const test = await LiveTest.findById(req.params.testId);
  if (!test) return res.status(404).json({ message: "Live test not found" });
  if (getStatus(test) !== "upcoming") return res.status(400).json({ message: "Only upcoming tests can be deleted" });

  await LiveTestQuestion.deleteMany({ liveTestId: test._id });
  await LiveTestCodeProblem.deleteMany({ liveTestId: test._id });
  await LiveTestAttempt.deleteMany({ liveTestId: test._id });
  await LeaderboardEntry.deleteMany({ liveTestId: test._id });
  await LiveSubmission.deleteMany({ liveTestId: test._id });
  await Ranking.deleteMany({ rankingType: "live_test", scopeRef: String(test._id) });
  await LiveTest.deleteOne({ _id: test._id });

  res.json({ ok: true });
});

router.post("/:testId/join", requireAuth, async (req, res) => {
  if (!isValidObjectId(req.params.testId)) return res.status(400).json({ message: "Invalid test id" });
  const test = await LiveTest.findById(req.params.testId);
  if (!test) return res.status(404).json({ message: "Live test not found" });
  const status = getStatus(test);
  if (status === "completed" || status === "cancelled") return res.status(400).json({ message: "Test already ended" });

  let attempt = await LiveTestAttempt.findOne({ liveTestId: test._id, userId: req.user.id });
  if (!attempt && status === "ongoing" && test.lockAfterStart) {
    return res.status(403).json({ message: "Joining closed after start" });
  }

  if (!attempt) {
    const participantCount = await LiveTestAttempt.countDocuments({ liveTestId: test._id });
    if (test.maxParticipants > 0 && participantCount >= test.maxParticipants) return res.status(400).json({ message: "Seats full" });

    attempt = await LiveTestAttempt.create({
      liveTestId: test._id,
      userId: req.user.id,
      status: status === "ongoing" ? "started" : "joined",
      startedAt: status === "ongoing" ? new Date() : null,
      lastHeartbeatAt: new Date(),
      attemptState: { sectionDeadlines: {}, lockedSections: [], currentSection: null, sectionOrder: [] },
    });
  }

  getLiveArenaIo().to(`live-test:${String(test._id)}`).emit("live:participants:update", { liveTestId: String(test._id), participants: await LiveTestAttempt.countDocuments({ liveTestId: test._id }) });

  res.json({
    attemptId: String(attempt._id),
    status: getStatus(test),
    serverTime: new Date().toISOString(),
    startTime: test.startTime,
    endTime: test.endTime,
    durationMinutes: test.durationMinutes,
  });
});

router.post("/:testId/start", requireAuth, async (req, res) => {
  if (!isValidObjectId(req.params.testId)) return res.status(400).json({ message: "Invalid test id" });
  const test = await LiveTest.findById(req.params.testId).lean();
  if (!test) return res.status(404).json({ message: "Live test not found" });
  if (getStatus(test) === "upcoming") return res.status(400).json({ message: "Test has not started yet" });

  const attempt = await LiveTestAttempt.findOne({ liveTestId: test._id, userId: req.user.id });
  if (!attempt) return res.status(404).json({ message: "Join the test first" });

  const sections = Array.isArray(test.sections) ? [...test.sections].sort((a, b) => Number(a.orderIndex || 0) - Number(b.orderIndex || 0)) : [];
  if (!attempt.startedAt) attempt.startedAt = new Date();
  if (!attempt.attemptState?.sectionDeadlines || !Object.keys(attempt.attemptState.sectionDeadlines).length) {
    attempt.attemptState = {
      ...(attempt.attemptState || {}),
      sectionDeadlines: buildSectionDeadlines(sections, new Date(attempt.startedAt).getTime()),
      lockedSections: [],
      currentSection: sections[0]?.key || null,
      sectionOrder: sections.map((s) => String(s.key)),
    };
  }
  attempt.status = "started";
  attempt.lastHeartbeatAt = new Date();
  await attempt.save();

  let questions = await LiveTestQuestion.find({ liveTestId: test._id }).sort({ orderIndex: 1 }).lean();
  if (test.randomizeQuestions) {
    const bySection = new Map();
    for (const q of questions) {
      const key = String(q.sectionKey || "general");
      if (!bySection.has(key)) bySection.set(key, []);
      bySection.get(key).push(q);
    }
    questions = [];
    for (const s of sections) {
      const arr = (bySection.get(String(s.key)) || []).sort(() => Math.random() - 0.5);
      questions.push(...arr);
    }
  }

  const coding = await LiveTestCodeProblem.find({ liveTestId: test._id }).sort({ orderIndex: 1 }).lean();
  const codingProblemIds = coding.map((c) => c.problemId);
  const codingProblems = codingProblemIds.length ? await Problem.find({ _id: { $in: codingProblemIds } }).select("_id title slug topic difficulty").lean() : [];
  const codingMap = new Map(codingProblems.map((p) => [toId(p._id), p]));

  res.json({
    attemptId: String(attempt._id),
    test: {
      id: String(test._id),
      title: test.title,
      description: test.description,
      durationMinutes: test.durationMinutes,
      startTime: test.startTime,
      endTime: test.endTime,
      leaderboardVisibleDuringExam: test.leaderboardVisibleDuringExam,
      sections,
    },
    questions: questions.map(sanitizeQuestion),
    codingProblems: coding.map((c) => ({ ...c, id: toId(c._id), sectionKey: c.sectionKey, problem: codingMap.get(toId(c.problemId)) || null })),
    answers: attempt.answers || {},
    attemptState: attempt.attemptState || {},
    serverTime: new Date().toISOString(),
  });
});

router.post("/:testId/state", requireAuth, async (req, res) => {
  if (!isValidObjectId(req.params.testId)) return res.status(400).json({ message: "Invalid test id" });
  const { currentSection, lockedSections } = req.body || {};
  const attempt = await LiveTestAttempt.findOne({ liveTestId: req.params.testId, userId: req.user.id });
  if (!attempt) return res.status(404).json({ message: "Attempt not found" });
  const state = { ...(attempt.attemptState || {}) };
  if (currentSection !== undefined) state.currentSection = currentSection;
  if (lockedSections !== undefined) state.lockedSections = lockedSections;
  attempt.attemptState = state;
  await attempt.save();
  res.json({ ok: true });
});

router.post("/:testId/answer", requireAuth, async (req, res) => {
  if (!isValidObjectId(req.params.testId)) return res.status(400).json({ message: "Invalid test id" });
  const limiterKey = `${req.user.id}:${req.params.testId}`;
  const now = nowMs();
  const latest = answerLimiter.get(limiterKey) || 0;
  if (now - latest < 100) return res.status(429).json({ message: "Rate limited" });
  answerLimiter.set(limiterKey, now);

  const { questionId, answer } = req.body || {};
  if (!questionId) return res.status(400).json({ message: "questionId is required" });

  const test = await LiveTest.findById(req.params.testId);
  if (!test) return res.status(404).json({ message: "Live test not found" });
  if (getStatus(test) !== "ongoing") return res.status(400).json({ message: "Test is not active" });

  const question = await LiveTestQuestion.findOne({ _id: questionId, liveTestId: test._id }).lean();
  if (!question) return res.status(404).json({ message: "Question not found" });

  const attempt = await LiveTestAttempt.findOne({ liveTestId: test._id, userId: req.user.id });
  if (!attempt) return res.status(404).json({ message: "Attempt not found" });
  if (attempt.status === "submitted" || attempt.status === "timeout") return res.status(400).json({ message: "Attempt closed" });

  const state = attempt.attemptState || {};
  const locked = Array.isArray(state.lockedSections) ? state.lockedSections : [];
  if (locked.includes(String(question.sectionKey))) return res.status(400).json({ message: "Section locked" });

  const sectionDeadline = Number(state.sectionDeadlines?.[String(question.sectionKey)] || 0);
  if (sectionDeadline && nowMs() > sectionDeadline) return res.status(400).json({ message: "Section time ended" });

  const answers = { ...(attempt.answers || {}) };
  answers[String(questionId)] = answer;
  attempt.answers = answers;
  attempt.lastHeartbeatAt = new Date();
  await recomputeAttempt(test, attempt);
  await attempt.save();

  const me = await User.findById(req.user.id).lean();
  await LeaderboardEntry.updateOne(
    { liveTestId: test._id, userId: req.user.id },
    { $set: { userName: me?.fullName || req.user.fullName || req.user.email || "Anonymous", score: attempt.score, accuracy: attempt.accuracy, timeTakenSeconds: attempt.timeTakenSeconds } },
    { upsert: true }
  );
  await publishLeaderboard(test._id, false);

  res.json({ ok: true, score: attempt.score, accuracy: attempt.accuracy });
});

router.post("/:testId/anti-cheat", requireAuth, async (req, res) => {
  if (!isValidObjectId(req.params.testId)) return res.status(400).json({ message: "Invalid test id" });
  const { type, details } = req.body || {};
  const attempt = await LiveTestAttempt.findOne({ liveTestId: req.params.testId, userId: req.user.id });
  if (!attempt) return res.status(404).json({ message: "Attempt not found" });
  attempt.integrityLog = [...(attempt.integrityLog || []), { type, details, at: new Date().toISOString() }];
  attempt.suspiciousCount = Number(attempt.suspiciousCount || 0) + 1;
  attempt.lastHeartbeatAt = new Date();
  await attempt.save();
  res.json({ suspiciousCount: attempt.suspiciousCount });
});

router.post("/:testId/coding-progress", requireAuth, async (req, res) => {
  if (!isValidObjectId(req.params.testId)) return res.status(400).json({ message: "Invalid test id" });
  const test = await LiveTest.findById(req.params.testId);
  if (!test) return res.status(404).json({ message: "Live test not found" });

  const { problemId, problemTitle, passedCount, totalCount, status } = req.body || {};
  if (!problemId) return res.status(400).json({ message: "problemId is required" });

  const attempt = await LiveTestAttempt.findOne({ liveTestId: test._id, userId: req.user.id });
  if (!attempt) return res.status(404).json({ message: "Attempt not found" });
  if (attempt.status === "submitted" || attempt.status === "timeout") return res.status(400).json({ message: "Attempt closed" });

  const codingSubmissions = { ...(attempt.codingSubmissions || {}) };
  const key = String(problemId);
  const nextPassed = Math.max(0, Number(passedCount || 0));
  const nextTotal = Math.max(0, Number(totalCount || 0));
  const prev = codingSubmissions[key];

  // Preserve best attempt per problem by higher passed cases.
  if (!prev || nextPassed > Number(prev.passedCount || 0)) {
    codingSubmissions[key] = {
      problemId: key,
      problemTitle: String(problemTitle || prev?.problemTitle || "Coding Problem"),
      passedCount: nextPassed,
      totalCount: nextTotal,
      status: String(status || ""),
      updatedAt: new Date().toISOString(),
    };
  }

  attempt.codingSubmissions = codingSubmissions;
  attempt.lastHeartbeatAt = new Date();
  await recomputeAttempt(test, attempt);
  await attempt.save();

  const me = await User.findById(req.user.id).lean();
  await LeaderboardEntry.updateOne(
    { liveTestId: test._id, userId: req.user.id },
    { $set: { userName: me?.fullName || req.user.fullName || req.user.email || "Anonymous", score: attempt.score, accuracy: attempt.accuracy, timeTakenSeconds: attempt.timeTakenSeconds } },
    { upsert: true }
  );
  await publishLeaderboard(test._id, false);

  res.json({
    ok: true,
    score: attempt.score,
    codingScore: attempt.codingScore || 0,
    codingPassedCount: attempt.codingPassedCount || 0,
    codingTotalCount: attempt.codingTotalCount || 0,
  });
});

router.post("/:testId/submit", requireAuth, async (req, res) => {
  if (!isValidObjectId(req.params.testId)) return res.status(400).json({ message: "Invalid test id" });
  const test = await LiveTest.findById(req.params.testId);
  if (!test) return res.status(404).json({ message: "Live test not found" });
  const attempt = await LiveTestAttempt.findOne({ liveTestId: test._id, userId: req.user.id });
  if (!attempt) return res.status(404).json({ message: "Attempt not found" });
  if (attempt.status === "submitted" || attempt.status === "timeout") return res.json({ attemptId: String(attempt._id) });

  await recomputeAttempt(test, attempt);
  attempt.submittedAt = new Date();
  attempt.status = "submitted";
  await attempt.save();

  await LiveSubmission.create({
    liveTestId: test._id,
    attemptId: attempt._id,
    userId: attempt.userId,
    payload: { answers: attempt.answers || {}, codingSubmissions: attempt.codingSubmissions || {} },
    score: attempt.score,
  });

  const me = await User.findById(req.user.id).lean();
  await LeaderboardEntry.updateOne(
    { liveTestId: test._id, userId: req.user.id },
    { $set: { userName: me?.fullName || req.user.fullName || req.user.email || "Anonymous", score: attempt.score, accuracy: attempt.accuracy, timeTakenSeconds: attempt.timeTakenSeconds, isFinal: true } },
    { upsert: true }
  );
  const board = await publishLeaderboard(test._id, false);
  const myRank = board.find((row) => row.userId === String(req.user.id))?.rank || 0;
  res.json({ attemptId: String(attempt._id), score: attempt.score, rank: myRank });
});

router.get("/:testId/leaderboard", requireAuth, async (req, res) => {
  if (!isValidObjectId(req.params.testId)) return res.status(400).json({ message: "Invalid test id" });
  const test = await LiveTest.findById(req.params.testId).lean();
  if (!test) return res.status(404).json({ message: "Live test not found" });
  const status = getStatus(test);
  if (status === "ongoing" && !test.leaderboardVisibleDuringExam) return res.status(403).json({ message: "Leaderboard hidden during exam" });
  const rows = await LeaderboardEntry.find({ liveTestId: test._id }).sort({ rank: 1 }).limit(200).lean();
  const me = rows.find((row) => String(row.userId) === String(req.user.id));
  res.json({ entries: rows.map((row) => ({ rank: row.rank, userName: row.userName, score: row.score, accuracy: row.accuracy, timeTakenSeconds: row.timeTakenSeconds, badge: row.badge })), myRank: me?.rank || null });
});

router.get("/attempt/:attemptId/result", requireAuth, async (req, res) => {
  if (!isValidObjectId(req.params.attemptId)) return res.status(400).json({ message: "Invalid attempt id" });
  const attempt = await LiveTestAttempt.findOne({ _id: req.params.attemptId, userId: req.user.id }).lean();
  if (!attempt) return res.status(404).json({ message: "Attempt not found" });
  const test = await LiveTest.findById(attempt.liveTestId).lean();
  if (!test) return res.status(404).json({ message: "Live test not found" });

  const topEntry = await LeaderboardEntry.findOne({ liveTestId: test._id }).sort({ rank: 1 }).lean();
  const myEntry = await LeaderboardEntry.findOne({ liveTestId: test._id, userId: req.user.id }).lean();
  const leaderboard = await LeaderboardEntry.find({ liveTestId: test._id }).sort({ rank: 1 }).limit(10).lean();
  const lbUserIds = leaderboard.map((row) => row.userId).filter(Boolean);
  const lbAttempts = lbUserIds.length
    ? await LiveTestAttempt.find({ liveTestId: test._id, userId: { $in: lbUserIds } })
      .select("userId correctCount incorrectCount attemptedCount codingPassedCount codingTotalCount codingScore")
      .lean()
    : [];
  const attemptByUser = new Map(lbAttempts.map((a) => [String(a.userId), a]));
  const percentile = topEntry?.score ? Math.max(0, Math.min(100, Math.round((attempt.score / topEntry.score) * 100))) : 0;

  const topicRows = await LiveTestQuestion.find({ liveTestId: test._id }).lean();
  const byTopic = new Map();
  for (const q of topicRows) {
    if (!byTopic.has(q.topic)) byTopic.set(q.topic, { total: 0, correct: 0 });
    byTopic.get(q.topic).total += 1;
    const userAnswer = (attempt.answers || {})[String(q._id)];
    if (userAnswer !== undefined && isCorrect(q, userAnswer)) byTopic.get(q.topic).correct += 1;
  }

  res.json({
    attemptId: String(attempt._id),
    testTitle: test.title,
    score: attempt.score,
    rank: myEntry?.rank || null,
    badge: myEntry?.badge || "none",
    percentile,
    accuracy: attempt.accuracy,
    correctCount: attempt.correctCount,
    incorrectCount: attempt.incorrectCount,
    attemptedCount: attempt.attemptedCount,
    timeTakenSeconds: attempt.timeTakenSeconds,
    codingScore: attempt.codingScore || 0,
    codingPassedCount: attempt.codingPassedCount || 0,
    codingTotalCount: attempt.codingTotalCount || 0,
    codingBreakdown: Object.values(attempt.codingSubmissions || {}).map((row) => ({
      problemId: String(row.problemId || ""),
      problemTitle: row.problemTitle || "Coding Problem",
      passedCount: Number(row.passedCount || 0),
      totalCount: Number(row.totalCount || 0),
      status: row.status || "",
    })),
    leaderboard: leaderboard.map((row) => ({
      rank: row.rank,
      userName: row.userName,
      score: row.score,
      accuracy: row.accuracy,
      timeTakenSeconds: row.timeTakenSeconds,
      badge: row.badge,
      correctCount: Number(attemptByUser.get(String(row.userId))?.correctCount || 0),
      incorrectCount: Number(attemptByUser.get(String(row.userId))?.incorrectCount || 0),
      attemptedCount: Number(attemptByUser.get(String(row.userId))?.attemptedCount || 0),
      codingPassedCount: Number(attemptByUser.get(String(row.userId))?.codingPassedCount || 0),
      codingTotalCount: Number(attemptByUser.get(String(row.userId))?.codingTotalCount || 0),
      codingScore: Number(attemptByUser.get(String(row.userId))?.codingScore || 0),
    })),
    topPerformer: topEntry ? { userName: topEntry.userName, score: topEntry.score, accuracy: topEntry.accuracy, timeTakenSeconds: topEntry.timeTakenSeconds } : null,
    topicBreakdown: Array.from(byTopic.entries()).map(([topic, row]) => ({ topic, total: row.total, correct: row.correct, accuracy: row.total ? Math.round((row.correct * 10000) / row.total) / 100 : 0 })),
  });
});

router.post("/admin/finalize/:testId", requireAuth, requireAdmin, async (req, res) => {
  if (!isValidObjectId(req.params.testId)) return res.status(400).json({ message: "Invalid test id" });
  const test = await LiveTest.findById(req.params.testId);
  if (!test) return res.status(404).json({ message: "Live test not found" });
  test.status = "completed";
  await test.save();
  const finalEntries = await publishLeaderboard(test._id, true);
  await Ranking.updateOne({ rankingType: "live_test", scopeRef: String(test._id) }, { $set: { entries: finalEntries, generatedAt: new Date() } }, { upsert: true });
  res.json({ ok: true });
});

export default router;
