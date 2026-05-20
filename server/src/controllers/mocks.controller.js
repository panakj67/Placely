import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { MockTest } from "../models/MockTest.js";
import { MockTestQuestion } from "../models/MockTestQuestion.js";
import { MockTestCodeProblem } from "../models/MockTestCodeProblem.js";
import { MockTestAttempt } from "../models/MockTestAttempt.js";
import { McqQuestion } from "../models/McqQuestion.js";
import { McqAttempt } from "../models/McqAttempt.js";
import { Problem } from "../models/Problem.js";
import { TestCase } from "../models/TestCase.js";
import { createRewardNotification } from "../lib/notifications.js";
import { generateMockEvaluation } from "../ai/orchestrators/mockEvaluator.orchestrator.js";

const router = Router();

const ONLINECOMPILER_LANGUAGES = {
  "C++": "g++-15",
  Python: "python-3.14",
  Java: "openjdk-25",
  JavaScript: "typescript-deno",
};

function isCodingLabel(value) {
  const v = String(value || "").toLowerCase();
  return v.includes("coding") || v.includes("code");
}

function normalizeOutput(s) {
  if (!s) return "";
  return String(s).replace(/\r\n/g, "\n").trimEnd();
}

function pickFirstNonEmpty(...values) {
  for (const value of values) {
    const text = typeof value === "string" ? value : value == null ? "" : String(value);
    if (text.trim()) return text;
  }
  return "";
}

async function runOnOnlineCompiler({ compiler, code, stdin, apiKey }) {
  const ocRes = await fetch("https://api.onlinecompiler.io/api/run-code-sync/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: apiKey,
    },
    body: JSON.stringify({
      compiler,
      code: String(code),
      input: String(stdin ?? ""),
    }),
  });

  if (!ocRes.ok) {
    const text = await ocRes.text();
    throw new Error(`OnlineCompiler error ${ocRes.status}: ${text}`);
  }

  const out = await ocRes.json();
  const detailedError = pickFirstNonEmpty(
    out?.compile_output,
    out?.stderr,
    out?.error,
    out?.message,
    out?.exception,
  );
  const isCompileError = /(compile|compil|syntax|expected|undeclared|cannot find symbol|error:)/i.test(detailedError);
  const compile_output = detailedError ? (isCompileError ? detailedError : null) : null;
  const stderr = detailedError ? (isCompileError ? null : detailedError) : null;
  return {
    actual: normalizeOutput(out?.output ?? ""),
    compile_output,
    stderr,
    timeMs: Number.isFinite(Number(out?.time)) ? Math.round(Number(out.time) * 1000) : null,
    memoryKb: Number.isFinite(Number(out?.memory)) ? Number(out.memory) : null,
  };
}

async function evaluateCoding({ problemId, language, code }) {
  const problem = await Problem.findById(problemId).lean();
  if (!problem) {
    return { status: "not_found", passed: false, passedCount: 0, totalCount: 0, errorMessage: "Problem not found" };
  }

  const selectedLanguage = String(language || "").trim();
  const sourceCode = String(code || "");
  if (!selectedLanguage || !sourceCode.trim()) {
    return { status: "not_attempted", passed: false, passedCount: 0, totalCount: 0, errorMessage: "No code submitted" };
  }

  const compiler = ONLINECOMPILER_LANGUAGES[selectedLanguage];
  if (!compiler) {
    return { status: "unsupported_language", passed: false, passedCount: 0, totalCount: 0, errorMessage: "Unsupported language" };
  }

  const key = process.env.ONLINECOMPILER_API_KEY;
  if (!key) {
    return { status: "infra_error", passed: false, passedCount: 0, totalCount: 0, errorMessage: "ONLINECOMPILER_API_KEY not configured" };
  }

  const testCases = await TestCase.find({ problemId }).sort({ orderIndex: 1 }).lean();
  if (!testCases.length) {
    return { status: "infra_error", passed: false, passedCount: 0, totalCount: 0, errorMessage: "No test cases configured" };
  }

  let passedCount = 0;
  let runtimeMs = 0;
  let memoryKb = 0;
  let errorMessage = null;

  for (let i = 0; i < testCases.length; i += 1) {
    const tc = testCases[i];
    let run;
    try {
      run = await runOnOnlineCompiler({ compiler, code: sourceCode, stdin: tc.stdin, apiKey: key });
    } catch (e) {
      return {
        status: "infra_error",
        passed: false,
        passedCount,
        totalCount: testCases.length,
        errorMessage: e instanceof Error ? e.message : "Execution failed",
      };
    }

    runtimeMs += run.timeMs ?? 0;
    memoryKb = Math.max(memoryKb, run.memoryKb ?? 0);

    if (run.compile_output) {
      errorMessage = run.compile_output;
      return {
        status: "compile_error",
        passed: false,
        passedCount,
        totalCount: testCases.length,
        runtimeMs,
        memoryKb,
        errorMessage,
      };
    }

    if (run.stderr) {
      errorMessage = run.stderr;
      return {
        status: "runtime_error",
        passed: false,
        passedCount,
        totalCount: testCases.length,
        runtimeMs,
        memoryKb,
        errorMessage,
      };
    }

    const expected = normalizeOutput(tc.expectedOutput);
    if (run.actual === expected) {
      passedCount += 1;
      continue;
    }

    return {
      status: "wrong_answer",
      passed: false,
      passedCount,
      totalCount: testCases.length,
      runtimeMs,
      memoryKb,
      errorMessage: null,
    };
  }

  return {
    status: "accepted",
    passed: true,
    passedCount,
    totalCount: testCases.length,
    runtimeMs,
    memoryKb,
    errorMessage,
  };
}

async function saveAttemptOrRespondGone(res, attempt, message = "Attempt no longer exists. Please restart the test.") {
  try {
    await attempt.save();
    return true;
  } catch (e) {
    if (e?.name === "DocumentNotFoundError") {
      res.status(409).json({ message });
      return false;
    }
    throw e;
  }
}

function extractExampleTests(problem) {
  const examples = Array.isArray(problem?.examples) ? problem.examples : [];
  return examples
    .map((ex) => ({
      stdin: String(ex?.input ?? ""),
      expected: String(ex?.output ?? ""),
    }))
    .filter((ex) => ex.stdin.length > 0 || ex.expected.length > 0);
}

async function getNextCodingProblemIdForSection({ testId, section, codingResults = {} }) {
  const links = await MockTestCodeProblem.find({ testId, section }).sort({ orderIndex: 1 }).lean();
  for (const link of links) {
    const pid = String(link.problemId);
    if (!codingResults[pid]) return pid;
  }
  return null;
}

router.post("/coding/run", requireAuth, async (req, res) => {
  const { attemptId, problemId, language, code } = req.body || {};
  const a = await MockTestAttempt.findOne({ _id: attemptId, userId: req.user.id });
  if (!a) return res.status(404).json({ message: "Attempt not found" });
  if (a.completed) return res.status(400).json({ message: "Attempt already submitted" });

  const link = await MockTestCodeProblem.findOne({ testId: a.testId, problemId });
  if (!link) return res.status(404).json({ message: "Coding problem is not assigned to this mock" });

  const problem = await Problem.findById(problemId).lean();
  if (!problem) return res.status(404).json({ message: "Problem not found" });

  const compiler = ONLINECOMPILER_LANGUAGES[String(language || "").trim()];
  if (!compiler) return res.status(400).json({ message: "Unsupported language" });
  const sourceCode = String(code || "");
  if (!sourceCode.trim()) return res.status(400).json({ message: "Code is required" });

  const key = process.env.ONLINECOMPILER_API_KEY;
  if (!key) return res.status(500).json({ message: "ONLINECOMPILER_API_KEY not configured" });

  const tests = extractExampleTests(problem);
  if (!tests.length) return res.json({ results: [] });

  const results = [];
  for (const t of tests) {
    let run;
    try {
      run = await runOnOnlineCompiler({ compiler, code: sourceCode, stdin: t.stdin, apiKey: key });
    } catch (e) {
      return res.status(502).json({ message: e instanceof Error ? e.message : "OnlineCompiler request failed" });
    }
    const { compile_output, stderr, actual } = run;
    const expected = normalizeOutput(t.expected);
    const isRuntimeError = !!stderr;
    const passed = !compile_output && !isRuntimeError && actual === expected;
    results.push({
      stdin: t.stdin,
      expected: t.expected,
      actual,
      stderr,
      compile_output,
      status: compile_output ? "Compilation Error" : isRuntimeError ? "Runtime Error" : passed ? "Accepted" : "Wrong Answer",
      passed,
    });
    if (compile_output || isRuntimeError) break;
  }
  return res.json({ results });
});

router.get("/", requireAuth, async (req, res) => {
  const tests = await MockTest.find({}).lean();
  const attempts = await MockTestAttempt.find({ userId: req.user.id }).sort({ completedAt: -1, startedAt: -1 }).lean();
  const [mcqCounts, codingCounts] = await Promise.all([
    MockTestQuestion.aggregate([{ $group: { _id: "$testId", count: { $sum: 1 } } }]),
    MockTestCodeProblem.aggregate([{ $group: { _id: "$testId", count: { $sum: 1 } } }]),
  ]);
  const mcqCountMap = new Map(mcqCounts.map((r) => [String(r._id), Number(r.count || 0)]));
  const codingCountMap = new Map(codingCounts.map((r) => [String(r._id), Number(r.count || 0)]));

  const byTest = new Map();
  for (const a of attempts) {
    const testKey = String(a.testId);
    if (!byTest.has(testKey)) byTest.set(testKey, { count: 0, best: 0, lastAttemptId: null });
    if (a.completed) {
      byTest.get(testKey).count += 1;
      if (!byTest.get(testKey).lastAttemptId) byTest.get(testKey).lastAttemptId = String(a._id);
    }
    if (a.completed && a.total > 0) {
      const pct = Math.round((a.score * 100) / a.total);
      byTest.get(testKey).best = Math.max(byTest.get(testKey).best, pct);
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
        totalQuestions: (mcqCountMap.get(String(t._id)) || 0) + (codingCountMap.get(String(t._id)) || 0),
        mcqQuestions: mcqCountMap.get(String(t._id)) || 0,
        codingQuestions: codingCountMap.get(String(t._id)) || 0,
        userAttempts: agg.count,
        bestPct: agg.best,
        lastAttemptId: agg.lastAttemptId
      };
    })
  );
});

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

  const createFreshAttempt = async () => {
    const links = await MockTestQuestion.find({ testId: test._id }).lean();
    const codeLinks = await MockTestCodeProblem.find({ testId: test._id }).lean();
    const total = links.length + codeLinks.length;
    const now = Date.now();
    const deadlines = {};
    let cursor = now;
    for (const s of test.sections || []) {
      const sectionDurationMs = Number(s.duration_minutes || s.durationMinutes || 0) * 60000;
      cursor += Math.max(0, sectionDurationMs);
      deadlines[s.key] = cursor;
    }
    return MockTestAttempt.create({
      userId: req.user.id,
      testId: test._id,
      total,
      answers: {},
      codingAnswers: {},
      codingResults: {},
      sectionScores: {},
      attemptState: {
        sectionDeadlines: deadlines,
        lockedSections: [],
        currentSection: (test.sections || [])[0]?.key || null,
        codingDeadlines: {},
        codingOpened: {},
        codingSubmitted: {}
      }
    });
  };

  let attempt = await MockTestAttempt.findOne({ userId: req.user.id, testId: test._id, completed: false }).sort({ startedAt: -1 });
  if (!attempt) {
    attempt = await createFreshAttempt();
  } else {
    const sections = Array.isArray(test.sections) ? test.sections : [];
    const firstSectionKey = String(sections[0]?.key || "");
    const state = { ...(attempt.attemptState || {}) };
    const locked = Array.isArray(state.lockedSections) ? state.lockedSections : [];
    const currentKey = String(state.currentSection || "");

    // If user re-starts while still on the first section, reset sectional timers
    // to full admin durations so section-1 never reopens with stale reduced time.
    if (sections.length > 0 && locked.length === 0 && currentKey === firstSectionKey) {
      const now = Date.now();
      let cursor = now;
      const deadlines = {};
      for (const s of sections) {
        const sectionDurationMs = Number(s.duration_minutes || s.durationMinutes || 0) * 60000;
        cursor += Math.max(0, sectionDurationMs);
        deadlines[String(s.key)] = cursor;
      }
      state.sectionDeadlines = deadlines;
      attempt.attemptState = state;
      try {
        await attempt.save();
      } catch (e) {
        if (e?.name === "DocumentNotFoundError") {
          attempt = await createFreshAttempt();
        } else {
          throw e;
        }
      }
    }
  }

  const links = await MockTestQuestion.find({ testId: test._id }).sort({ orderIndex: 1 }).lean();
  const qids = links.map((l) => l.questionId);
  const qs = await McqQuestion.find({ _id: { $in: qids } }).lean();
  const qmap = new Map(qs.map((q) => [String(q._id), q]));

  const questions = links.map((l) => {
    const q = qmap.get(String(l.questionId));
    if (!q) return null;
    return {
      id: q._id,
      section: l.section,
      question: q.question,
      options: q.options,
      difficulty: q.difficulty,
      topic: q.topic
    };
  }).filter(Boolean);

  const codeLinks = await MockTestCodeProblem.find({ testId: test._id }).sort({ orderIndex: 1 }).lean();
  const codeIds = codeLinks.map((l) => l.problemId);
  const codeProblems = await Problem.find({ _id: { $in: codeIds } }).select("_id slug title topic difficulty").lean();
  const codeMap = new Map(codeProblems.map((p) => [String(p._id), p]));
  const codingProblems = codeLinks
    .map((l) => {
      const p = codeMap.get(String(l.problemId));
      if (!p) return null;
      return {
        id: p._id,
        slug: p.slug,
        title: p.title,
        topic: p.topic,
        difficulty: p.difficulty,
        section: l.section,
        durationMinutes: Number(l.durationMinutes ?? 30),
      };
    })
    .filter(Boolean);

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
    codingProblems,
    answers: attempt.answers || {},
    codingAnswers: attempt.codingAnswers || {},
    codingResults: attempt.codingResults || {},
    attemptState: attempt.attemptState || {}
  });
});

router.post("/coding/open", requireAuth, async (req, res) => {
  const { attemptId, problemId } = req.body || {};
  const a = await MockTestAttempt.findOne({ _id: attemptId, userId: req.user.id });
  if (!a) return res.status(404).json({ message: "Attempt not found" });
  if (a.completed) return res.status(400).json({ message: "Attempt already submitted" });

  const link = await MockTestCodeProblem.findOne({ testId: a.testId, problemId });
  if (!link) return res.status(404).json({ message: "Coding problem is not assigned to this mock" });

  const problem = await Problem.findById(problemId).lean();
  if (!problem) return res.status(404).json({ message: "Problem not found" });

  const state = { ...(a.attemptState || {}) };
  state.codingDeadlines = state.codingDeadlines || {};
  state.codingOpened = state.codingOpened || {};
  state.codingSubmitted = state.codingSubmitted || {};
  state.lockedSections = state.lockedSections || [];

  const nextPid = await getNextCodingProblemIdForSection({
    testId: a.testId,
    section: link.section,
    codingResults: a.codingResults || {},
  });
  if (nextPid && String(problemId) !== String(nextPid)) {
    return res.status(400).json({ message: "Complete previous coding problem first" });
  }

  const pid = String(problemId);
  if (!state.codingDeadlines[pid]) {
    state.codingDeadlines[pid] = Date.now() + Math.max(1, Number(link.durationMinutes ?? 30)) * 60000;
  }
  state.codingOpened[pid] = true;
  a.attemptState = state;
  if (!(await saveAttemptOrRespondGone(res, a))) return;

  res.json({
    problem: {
      id: problem._id,
      slug: problem.slug,
      title: problem.title,
      topic: problem.topic,
      difficulty: problem.difficulty,
      description: problem.description,
      constraintsText: problem.constraintsText,
      examples: problem.examples || [],
      starterCode: problem.starterCode || {},
      timeLimitMs: problem.timeLimitMs,
      memoryLimitMb: problem.memoryLimitMb,
    },
    deadline: state.codingDeadlines[pid],
    submitted: Boolean(state.codingSubmitted[pid]),
  });
});

router.post("/coding/save", requireAuth, async (req, res) => {
  const { attemptId, problemId, language, code } = req.body || {};
  const a = await MockTestAttempt.findOne({ _id: attemptId, userId: req.user.id });
  if (!a) return res.status(404).json({ message: "Attempt not found" });
  if (a.completed) return res.status(400).json({ message: "Attempt already submitted" });

  const link = await MockTestCodeProblem.findOne({ testId: a.testId, problemId });
  if (!link) return res.status(404).json({ message: "Coding problem is not assigned to this mock" });

  const pid = String(problemId);
  const state = { ...(a.attemptState || {}) };
  state.codingDeadlines = state.codingDeadlines || {};
  state.codingOpened = state.codingOpened || {};
  state.codingSubmitted = state.codingSubmitted || {};
  state.lockedSections = state.lockedSections || [];

  const nextPid = await getNextCodingProblemIdForSection({
    testId: a.testId,
    section: link.section,
    codingResults: a.codingResults || {},
  });
  if (nextPid && String(problemId) !== String(nextPid)) {
    return res.status(400).json({ message: "Complete previous coding problem first" });
  }

  if (!state.codingDeadlines[pid]) {
    state.codingDeadlines[pid] = Date.now() + Math.max(1, Number(link.durationMinutes ?? 30)) * 60000;
  }
  if (Date.now() > Number(state.codingDeadlines[pid])) {
    return res.status(400).json({ message: "Coding timer expired for this question" });
  }

  const codingAnswers = { ...(a.codingAnswers || {}) };
  codingAnswers[pid] = {
    language: String(language || ""),
    code: String(code || ""),
    updatedAt: new Date().toISOString(),
  };

  a.codingAnswers = codingAnswers;
  a.attemptState = state;
  if (!(await saveAttemptOrRespondGone(res, a))) return;
  res.json({ ok: true });
});

router.post("/coding/submit", requireAuth, async (req, res) => {
  const { attemptId, problemId, autoSubmitted = false } = req.body || {};
  const a = await MockTestAttempt.findOne({ _id: attemptId, userId: req.user.id });
  if (!a) return res.status(404).json({ message: "Attempt not found" });
  if (a.completed) return res.status(400).json({ message: "Attempt already submitted" });

  const link = await MockTestCodeProblem.findOne({ testId: a.testId, problemId });
  if (!link) return res.status(404).json({ message: "Coding problem is not assigned to this mock" });

  const pid = String(problemId);
  const state = { ...(a.attemptState || {}) };
  state.codingSubmitted = state.codingSubmitted || {};
  state.codingDeadlines = state.codingDeadlines || {};
  state.lockedSections = state.lockedSections || [];

  if (!autoSubmitted) {
    const nextPid = await getNextCodingProblemIdForSection({
      testId: a.testId,
      section: link.section,
      codingResults: a.codingResults || {},
    });
    if (nextPid && String(problemId) !== String(nextPid)) {
      return res.status(400).json({ message: "Complete previous coding problem first" });
    }
  }

  const codingResults = { ...(a.codingResults || {}) };
  if (codingResults[pid]) {
    return res.json({ result: codingResults[pid], alreadySubmitted: true });
  }

  const draft = (a.codingAnswers || {})[pid] || {};
  const evaluation = await evaluateCoding({
    problemId,
    language: draft.language,
    code: draft.code,
  });

  codingResults[pid] = {
    ...evaluation,
    section: link.section,
    durationMinutes: Number(link.durationMinutes ?? 30),
    autoSubmitted: Boolean(autoSubmitted),
    submittedAt: new Date().toISOString(),
  };
  state.codingSubmitted[pid] = true;

  a.codingResults = codingResults;
  a.attemptState = state;
  if (!(await saveAttemptOrRespondGone(res, a))) return;

  return res.json({ result: codingResults[pid], alreadySubmitted: false });
});

router.post("/state", requireAuth, async (req, res) => {
  const { attemptId, answers, currentSection, lockedSections, sectionDeadlines } = req.body || {};
  const a = await MockTestAttempt.findOne({ _id: attemptId, userId: req.user.id });
  if (!a) return res.status(404).json({ message: "Attempt not found" });

  const state = { ...(a.attemptState || {}) };
  if (currentSection !== undefined) state.currentSection = currentSection;
  if (lockedSections !== undefined) state.lockedSections = lockedSections;
  if (sectionDeadlines !== undefined) state.sectionDeadlines = sectionDeadlines;

  a.answers = answers || {};
  a.attemptState = state;
  if (!(await saveAttemptOrRespondGone(res, a))) return;
  res.json({ ok: true });
});

router.post("/submit", requireAuth, async (req, res) => {
  const { attemptId, answers = {}, durationSeconds = 0 } = req.body || {};
  const a = await MockTestAttempt.findOne({ _id: attemptId, userId: req.user.id });
  if (!a) return res.status(404).json({ message: "Attempt not found" });
  if (a.completed) return res.status(400).json({ message: "Attempt already submitted" });

  const links = await MockTestQuestion.find({ testId: a.testId }).lean();
  const qids = links.map((l) => l.questionId);
  const qs = await McqQuestion.find({ _id: { $in: qids } }).lean();
  const qmap = new Map(qs.map((q) => [String(q._id), q]));
  const codeLinks = await MockTestCodeProblem.find({ testId: a.testId }).sort({ orderIndex: 1 }).lean();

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

  const codingResults = { ...(a.codingResults || {}) };
  const codingAnswers = { ...(a.codingAnswers || {}) };
  const state = { ...(a.attemptState || {}) };
  state.codingSubmitted = state.codingSubmitted || {};
  for (const link of codeLinks) {
    const pid = String(link.problemId);
    if (codingResults[pid]) continue;
    const draft = codingAnswers[pid] || {};
    const evaluation = await evaluateCoding({
      problemId: link.problemId,
      language: draft.language,
      code: draft.code,
    });
    codingResults[pid] = {
      ...evaluation,
      section: link.section,
      durationMinutes: Number(link.durationMinutes ?? 30),
      autoSubmitted: true,
      submittedAt: new Date().toISOString(),
    };
    state.codingSubmitted[pid] = true;
  }

  const codingCorrect = Object.values(codingResults).filter((r) => r?.passed).length;
  const mcqMaxScore = links.length * 4;
  const codingMaxScore = codeLinks.length * 20;
  const codingScore = codingCorrect * 20;
  const finalScore = score + codingScore;
  const finalTotal = mcqMaxScore + codingMaxScore;

  a.answers = answers;
  a.codingResults = codingResults;
  a.score = finalScore;
  a.total = finalTotal;
  a.sectionScores = sectionScores;
  a.durationSeconds = Number(durationSeconds) || 0;
  a.completed = true;
  a.completedAt = new Date();
  a.attemptState = state;
  if (!(await saveAttemptOrRespondGone(res, a))) return;

  if (correct > 0) {
    await createRewardNotification({
      userId: req.user.id,
      kind: "mock_correct",
      title: "Mock test completed",
      message: `You answered ${correct} question${correct === 1 ? "" : "s"} correctly and earned ${correct * 4} points.`,
      points: correct * 4,
      targetType: "mockAttempt",
      targetId: String(a._id),
    });
  }

  try {
    const weakTopics = Object.entries(sectionScores || {})
      .map(([topic, s]) => ({
        topic,
        attempted: Number(s?.total || 0),
        accuracy: Number(s?.total || 0) > 0 ? Math.round((Number(s?.correct || 0) * 100) / Number(s.total)) : 0,
      }))
      .sort((a, b) => a.accuracy - b.accuracy)
      .slice(0, 5);
    await generateMockEvaluation({ userId: req.user.id, attempt: a, weakTopics });
  } catch {
    // non-blocking AI evaluator
  }

  res.json({
    attemptId: a._id,
    score: finalScore,
    total: finalTotal,
    mcq: { score, totalQuestions: links.length, correct, maxScore: mcqMaxScore },
    coding: { score: codingScore, totalProblems: codeLinks.length, solved: codingCorrect, maxScore: codingMaxScore },
  });
});

router.post("/cancel", requireAuth, async (req, res) => {
  const { attemptId } = req.body || {};
  const a = await MockTestAttempt.findOne({ _id: attemptId, userId: req.user.id });
  if (!a) return res.status(404).json({ message: "Attempt not found" });
  if (a.completed) return res.status(400).json({ message: "Completed attempt cannot be cancelled" });
  await MockTestAttempt.deleteOne({ _id: a._id });
  res.json({ ok: true });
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
  const questionRows = links
    .map((l) => {
      const q = qmap.get(String(l.questionId));
      if (!q) return null;
      const selectedIndex = answers[String(q._id)];
      return {
        id: q._id,
        section: l.section,
        question: q.question,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: q.explanation ?? null,
        topic: q.topic || "General",
        difficulty: q.difficulty,
        selectedIndex: selectedIndex === undefined ? null : Number(selectedIndex),
        isCorrect: selectedIndex !== undefined ? Number(selectedIndex) === Number(q.correctIndex) : false,
      };
    })
    .filter(Boolean);

  const codeLinks = await MockTestCodeProblem.find({ testId: a.testId }).sort({ orderIndex: 1 }).lean();
  const codeIds = codeLinks.map((l) => l.problemId);
  const problems = await Problem.find({ _id: { $in: codeIds } }).select("_id slug title topic difficulty").lean();
  const pmap = new Map(problems.map((p) => [String(p._id), p]));
  const codingResults = a.codingResults || {};
  const codingRows = codeLinks
    .map((l) => {
      const p = pmap.get(String(l.problemId));
      if (!p) return null;
      const result = codingResults[String(l.problemId)] || null;
      return {
        id: p._id,
        slug: p.slug,
        title: p.title,
        topic: p.topic,
        difficulty: p.difficulty,
        section: l.section,
        durationMinutes: Number(l.durationMinutes ?? 30),
        result,
      };
    })
    .filter(Boolean);

  const topicAgg = new Map();
  for (const q of questionRows) {
    const key = q.topic || "General";
    if (!topicAgg.has(key)) topicAgg.set(key, { attempted: 0, correct: 0 });
    const row = topicAgg.get(key);
    if (q.selectedIndex !== null) {
      row.attempted += 1;
      if (q.isCorrect) row.correct += 1;
    }
  }
  const weakTopics = Array.from(topicAgg.entries())
    .map(([topic, v]) => ({ topic, attempted: v.attempted, accuracy: v.attempted ? Math.round((v.correct * 100) / v.attempted) : 0 }))
    .filter((v) => v.attempted > 0)
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 3);

  res.json({
    attempt: a,
    test: test ? { id: test._id, name: test.name, company: test.company } : null,
    questions: questionRows,
    codingProblems: codingRows,
    weakTopics,
  });
});

router.get("/:id", requireAuth, async (req, res) => {
  const row = await MockTest.findById(req.params.id).lean();
  if (!row) return res.status(404).json({ message: "Test not found" });
  res.json(row);
});

export default router;
