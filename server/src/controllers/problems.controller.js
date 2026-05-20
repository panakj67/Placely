import { Problem } from "../models/Problem.js";
import { TestCase } from "../models/TestCase.js";
import { UserProblemStatus } from "../models/UserProblemStatus.js";
import { UserStreak } from "../models/UserStreak.js";
import { Submission } from "../models/Submission.js";
import { createRewardNotification } from "../lib/notifications.js";

const ONLINECOMPILER_LANGUAGES = {
  "C++": "g++-15",
  Python: "python-3.14",
  Java: "openjdk-25",
  JavaScript: "typescript-deno",
};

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

export const listProblems = async (req, res) => {
  const problems = await Problem.find({}).sort({ orderIndex: 1 }).lean();
  const statuses = await UserProblemStatus.find({ userId: req.user.id }).lean();
  const statusMap = new Map(statuses.map((s) => [String(s.problemId), s.status]));
  res.json(problems.map((p) => ({ id: p._id, slug: p.slug, title: p.title, difficulty: p.difficulty, topic: p.topic, tags: p.tags, companies: p.companies, orderIndex: p.orderIndex, premium: p.premium, status: statusMap.get(String(p._id)) || null })));
};

export const getProblemDashboardStats = async (req, res) => {
  const [total, solved, recentSubmissionsRaw, streak] = await Promise.all([
    Problem.countDocuments(),
    UserProblemStatus.countDocuments({ userId: req.user.id, status: "solved" }),
    Submission.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate({ path: "problemId", select: "title slug topic" })
      .lean(),
    getEffectiveStreak(req.user.id),
  ]);

  const recentSubmissions = (recentSubmissionsRaw ?? [])
    .map((s) => {
      const p = s.problemId;
      if (!p || typeof p !== "object") return null;
      return {
        problem_id: String(p._id),
        problems: {
          title: p.title ?? "",
          slug: p.slug ?? "",
          topic: p.topic ?? "",
        },
      };
    })
    .filter(Boolean);

  res.json({
    total,
    solved,
    currentStreak: streak.currentStreak,
    longestStreak: streak.longestStreak,
    recentSubmissions,
  });
};

export const getProblemStatus = async (req, res) => {
  const row = await UserProblemStatus.findOne({ userId: req.user.id, problemId: req.params.problemId }).lean();
  res.json(row ? { status: row.status, bookmarked: row.bookmarked } : { status: "not_started", bookmarked: false });
};

export const getSubmissionById = async (req, res) => {
  const row = await Submission.findOne({ _id: req.params.id, userId: req.user.id }).lean();
  if (!row) return res.status(404).json({ message: "Submission not found" });
  res.json(row);
};

export const getProblemBySlug = async (req, res) => {
  const problem = await Problem.findOne({ slug: req.params.slug }).lean();
  if (!problem) return res.status(404).json({ message: "Problem not found" });

  const [samples, status] = await Promise.all([
    TestCase.find({ problemId: problem._id, sample: true }).sort({ orderIndex: 1 }).lean(),
    UserProblemStatus.findOne({ userId: req.user.id, problemId: problem._id }).lean(),
  ]);

  res.json({ problem, samples: samples.map((s) => ({ stdin: s.stdin, expectedOutput: s.expectedOutput, orderIndex: s.orderIndex })), status: status ? { status: status.status, bookmarked: status.bookmarked } : null });
};

export const runProblem = async (req, res) => {
  const { language, code, customStdin, samples } = req.body || {};
  if (!language || !code) return res.status(400).json({ message: "language and code are required" });

  const compiler = ONLINECOMPILER_LANGUAGES[String(language)];
  if (!compiler) return res.status(400).json({ message: "Unsupported language" });

  const key = process.env.ONLINECOMPILER_API_KEY;
  if (!key) return res.status(500).json({ message: "ONLINECOMPILER_API_KEY not configured" });

  const tests = customStdin !== undefined
    ? [{ stdin: String(customStdin), expected: "" }]
    : (Array.isArray(samples) ? samples : []).map((s) => ({
        stdin: String(s?.stdin ?? ""),
        expected: String(s?.expected_output ?? s?.expectedOutput ?? ""),
      }));

  if (!tests.length) return res.json({ results: [] });

  const results = [];
  for (const t of tests) {
    let run;
    try {
      run = await runOnOnlineCompiler({ compiler, code, stdin: t.stdin, apiKey: key });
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
};

export const submitProblem = async (req, res) => {
  const { problemId, language, code } = req.body || {};
  if (!problemId || !language || !code) {
    return res.status(400).json({ message: "problemId, language and code are required" });
  }
  const problem = await Problem.findById(problemId).lean();
  if (!problem) return res.status(404).json({ message: "Problem not found" });
  const compiler = ONLINECOMPILER_LANGUAGES[String(language)];
  if (!compiler) return res.status(400).json({ message: "Unsupported language" });
  const key = process.env.ONLINECOMPILER_API_KEY;
  if (!key) return res.status(500).json({ message: "ONLINECOMPILER_API_KEY not configured" });

  const testCases = await TestCase.find({ problemId: problem._id }).sort({ orderIndex: 1 }).lean();
  if (!testCases.length) return res.status(400).json({ message: "No test cases configured for this problem" });

  const totalCount = testCases.length;
  let passedCount = 0;
  let normalizedRuntimeMs = 0;
  let normalizedMemoryKb = 0;
  let firstFail = null;
  let compileError = null;
  let runtimeError = null;
  const caseResults = [];
  const previousStatus = await UserProblemStatus.findOne({ userId: req.user.id, problemId }).lean();

  for (let index = 0; index < testCases.length; index += 1) {
    const tc = testCases[index];
    let run;
    try {
      run = await runOnOnlineCompiler({
        compiler,
        code,
        stdin: tc.stdin,
        apiKey: key,
      });
    } catch (e) {
      return res.status(502).json({ message: e instanceof Error ? e.message : "OnlineCompiler request failed" });
    }

    normalizedRuntimeMs += run.timeMs ?? 0;
    normalizedMemoryKb = Math.max(normalizedMemoryKb, run.memoryKb ?? 0);

    if (run.compile_output) {
      compileError = run.compile_output;
      caseResults.push({ index: index + 1, passed: false, status: "Compilation Error", runtimeMs: run.timeMs, memoryKb: run.memoryKb });
      break;
    }
    if (run.stderr) {
      runtimeError = run.stderr;
      caseResults.push({ index: index + 1, passed: false, status: "Runtime Error", runtimeMs: run.timeMs, memoryKb: run.memoryKb });
      break;
    }

    const expected = normalizeOutput(tc.expectedOutput);
    if (run.actual === expected) {
      passedCount += 1;
      caseResults.push({ index: index + 1, passed: true, status: "Passed", runtimeMs: run.timeMs, memoryKb: run.memoryKb });
    } else {
      if (!firstFail) {
        firstFail = {
          input: tc.stdin,
          expected: tc.expectedOutput,
          actual: run.actual,
        };
      }
      caseResults.push({ index: index + 1, passed: false, status: "Wrong Answer", runtimeMs: run.timeMs, memoryKb: run.memoryKb });
      break;
    }
  }

  const normalizedStatus = compileError
    ? "compile_error"
    : runtimeError
    ? "runtime_error"
    : passedCount === totalCount
    ? "accepted"
    : "wrong_answer";
  const errorMessage = compileError || runtimeError || null;

  await Submission.create({
    userId: req.user.id,
    problemId,
    language,
    code,
    status: normalizedStatus,
    runtimeMs: normalizedRuntimeMs,
    memoryKb: normalizedMemoryKb,
    passedCount,
    totalCount,
    errorMessage,
  });

  const solved = normalizedStatus.toLowerCase() === "accepted";
  const now = new Date();
  await UserProblemStatus.findOneAndUpdate({ userId: req.user.id, problemId }, { $set: { status: solved ? "solved" : "attempted", lastAttemptedAt: now, solvedAt: solved ? now : null }, $setOnInsert: { bookmarked: false } }, { upsert: true, new: true });

  if (solved && previousStatus?.status !== "solved") {
    await createRewardNotification({
      userId: req.user.id,
      kind: "dsa_solved",
      title: "DSA problem solved",
      message: `You solved ${problem.title} and earned +10 points.`,
      points: 10,
      targetType: "problem",
      targetId: String(problem._id),
    });
  }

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

  res.json({
    status: normalizedStatus,
    passed: passedCount,
    total: totalCount,
    runtimeMs: normalizedRuntimeMs,
    memoryKb: normalizedMemoryKb,
    errorMessage,
    firstFail,
    caseResults,
  });
};
