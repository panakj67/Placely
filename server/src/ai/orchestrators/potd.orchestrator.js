import { getAIProvider } from "../providers/index.js";
import { potdSchema } from "../schemas/output.schemas.js";
import { Problem } from "../../models/Problem.js";
import { TestCase } from "../../models/TestCase.js";
import { DailyProblem } from "../../models/DailyProblem.js";

function dateKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function toSlug(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function normalizeTopicLabel(topic) {
  const raw = String(topic || "").trim();
  if (!raw) return "General";
  const lower = raw.toLowerCase();
  const map = {
    tree: "Trees",
    graph: "Graphs",
    array: "Arrays",
    string: "Strings",
    stack: "Stacks",
    queue: "Queues",
    heap: "Heaps",
    trie: "Tries",
    matrix: "Matrices",
    linkedlist: "Linked Lists",
    "linked list": "Linked Lists",
    recursion: "Recursion",
    "dynamic programming": "Dynamic Programming",
    dp: "Dynamic Programming",
    greedy: "Greedy",
    backtracking: "Backtracking",
    binarysearch: "Binary Search",
    "binary search": "Binary Search",
    twopointers: "Two Pointers",
    "two pointers": "Two Pointers",
    slidingwindow: "Sliding Window",
    "sliding window": "Sliding Window",
    bitmanipulation: "Bit Manipulation",
    "bit manipulation": "Bit Manipulation",
  };
  if (map[lower]) return map[lower];
  if (lower.endsWith("s")) return raw[0].toUpperCase() + raw.slice(1);
  if (lower.endsWith("y")) return `${raw.slice(0, -1)}ies`;
  return `${raw[0].toUpperCase()}${raw.slice(1)}s`;
}

function starterFallback(title) {
  return {
    "C++": `#include <bits/stdc++.h>\nusing namespace std;\n\nint solve() {\n  // TODO: ${title}\n  return 0;\n}`,
    Python: `def solve():\n    # TODO: ${title}\n    return 0`,
    Java: `class Solution {\n  int solve() {\n    // TODO: ${title}\n    return 0;\n  }\n}`,
    JavaScript: `function solve() {\n  // TODO: ${title}\n  return 0;\n}`,
  };
}

function isWeakPotd(problem) {
  const badTitle = /daily problem|daily challenge|potd/i.test(String(problem?.title || ""));
  const weakDesc = !problem?.description || String(problem.description).trim().length < 80;
  return badTitle || weakDesc;
}

async function generatePotdPayload(forDate) {
  const provider = getAIProvider();
  const existingTitleRows = await Problem.find({})
    .select("title -_id")
    .lean();
  const existingProblemTitles = existingTitleRows
    .map((row) => String(row?.title || "").trim())
    .filter(Boolean);

  const input = {
    forDate,
    objective: "Generate one fresh coding interview problem for the DSA bank. Title must be a real problem title, not 'daily problem'.",
    existingProblemTitles,
    constraints: {
      includeTestCases: true,
      includeStarterCode: true,
      languageSet: ["C++", "Python", "Java", "JavaScript"],
      minDescriptionChars: 120,
    },
  };

  try {
    const first = await provider.generatePotd(input);
    let parsed = potdSchema.safeParse(first.parsed);
    if (!parsed.success) {
      const retry = await provider.generatePotd({ ...input, repair: "Return strict schema JSON only. Real problem title required." });
      parsed = potdSchema.safeParse(retry.parsed);
    }
    if (parsed.success && !/daily problem|daily challenge|potd/i.test(parsed.data.title)) return parsed.data;
  } catch {
    // fallback below
  }

  return {
    title: "Subarray Sum Divisible by K",
    difficulty: "Medium",
    topic: "Arrays",
    tags: ["Arrays", "Prefix Sum", "Hashing"],
    description:
      "Given an integer array nums and an integer k, return the total number of non-empty subarrays whose sum is divisible by k.",
    constraintsText: "1 <= nums.length <= 2e5, -1e4 <= nums[i] <= 1e4, 2 <= k <= 1e4",
    examples: [
      { input: "nums = [4,5,0,-2,-3,1], k = 5", output: "7", explanation: "There are 7 qualifying subarrays." },
    ],
    starterCode: starterFallback("Subarray Sum Divisible by K"),
    testCases: [
      { stdin: "6\n4 5 0 -2 -3 1\n5", expectedOutput: "7" },
      { stdin: "5\n5 10 15 20 25\n5", expectedOutput: "15" },
      { stdin: "4\n1 2 3 4\n3", expectedOutput: "4" },
    ],
  };
}

export async function ensureTodayPotd() {
  const forDate = dateKey();
  const existing = await DailyProblem.findOne({ forDate }).lean();
  if (existing) {
    let mainProblem = await Problem.findOne({ slug: existing.slug }).lean();
    if (!mainProblem) {
      const maxOrder = await Problem.findOne({}).sort({ orderIndex: -1 }).select("orderIndex").lean();
      const orderIndex = Number(maxOrder?.orderIndex || 0) + 1;
      const created = await Problem.create({
        slug: existing.slug,
        title: existing.title,
        difficulty: existing.difficulty || "Medium",
        topic: existing.topic || "General",
        tags: [],
        companies: ["Placely Daily"],
        orderIndex,
        premium: false,
        description: existing.description || "",
        constraintsText: existing.constraintsText || "",
        examples: Array.isArray(existing.examples) ? existing.examples : [],
        starterCode: existing.starterCode || starterFallback(existing.title),
      });
      const testCases = Array.isArray(existing.testCases) ? existing.testCases : [];
      if (testCases.length) {
        await TestCase.insertMany(
          testCases.map((tc, idx) => ({
            problemId: created._id,
            stdin: String(tc.stdin || ""),
            expectedOutput: String(tc.expected_output || tc.expectedOutput || ""),
            sample: idx < 2,
            weight: 1,
            orderIndex: idx,
          }))
        );
      }
      await DailyProblem.updateOne(
        { _id: existing._id },
        { $set: { sourceProblemId: created._id } }
      );
      mainProblem = created.toObject();
    }
    const shouldRegenerate = isWeakPotd(existing);
    if (shouldRegenerate) {
      const payload = await generatePotdPayload(forDate);
      payload.topic = normalizeTopicLabel(payload.topic);
      await Problem.updateOne(
        { _id: mainProblem._id },
        {
          $set: {
            title: payload.title,
            difficulty: payload.difficulty,
            topic: payload.topic,
            tags: payload.tags || [],
            description: payload.description,
            constraintsText: payload.constraintsText,
            examples: payload.examples || [],
            starterCode: payload.starterCode || starterFallback(payload.title),
          },
        }
      );
      await TestCase.deleteMany({ problemId: mainProblem._id });
      const refreshedCases = (payload.testCases || []).map((tc, idx) => ({
        problemId: mainProblem._id,
        stdin: String(tc.stdin || ""),
        expectedOutput: String(tc.expectedOutput || ""),
        sample: idx < 2,
        weight: 1,
        orderIndex: idx,
      }));
      if (refreshedCases.length) await TestCase.insertMany(refreshedCases);
      const newSlugBase = toSlug(payload.title) || `potd-${forDate}`;
      const newSlug = `${newSlugBase}-${forDate}`;
      await Problem.updateOne({ _id: mainProblem._id }, { $set: { slug: newSlug } });
      mainProblem = await Problem.findById(mainProblem._id).lean();
    }
    if (mainProblem) {
      const linkedTests = await TestCase.find({ problemId: mainProblem._id }).sort({ orderIndex: 1 }).lean();
      await DailyProblem.updateOne(
        { _id: existing._id },
        {
          $set: {
            title: mainProblem.title || existing.title,
            description: mainProblem.description || existing.description,
            difficulty: mainProblem.difficulty || existing.difficulty,
            topic: mainProblem.topic || existing.topic,
            constraintsText: mainProblem.constraintsText || existing.constraintsText || "",
            examples: Array.isArray(mainProblem.examples) ? mainProblem.examples : (existing.examples || []),
            starterCode: mainProblem.starterCode || existing.starterCode || starterFallback(mainProblem.title || existing.title),
            testCases: linkedTests.length
              ? linkedTests.map((t) => ({ stdin: t.stdin, expected_output: t.expectedOutput }))
              : (existing.testCases || []),
            generatedBy: "ai",
            sourceProblemId: mainProblem._id,
          },
        }
      );
    }
    return await DailyProblem.findOne({ forDate }).lean();
  }

  const payload = await generatePotdPayload(forDate);
  payload.topic = normalizeTopicLabel(payload.topic);

  const baseSlug = toSlug(payload.title) || `potd-${forDate}`;
  let finalSlug = `${baseSlug}-${forDate}`;
  let counter = 1;
  while (await Problem.findOne({ slug: finalSlug }).lean()) {
    counter += 1;
    finalSlug = `${baseSlug}-${forDate}-${counter}`;
  }

  const maxOrder = await Problem.findOne({}).sort({ orderIndex: -1 }).select("orderIndex").lean();
  const orderIndex = Number(maxOrder?.orderIndex || 0) + 1;

  const createdProblem = await Problem.create({
    slug: finalSlug,
    title: payload.title,
    difficulty: payload.difficulty,
    topic: payload.topic,
    tags: payload.tags || [],
    companies: ["Placely Daily"],
    orderIndex,
    premium: false,
    description: payload.description,
    constraintsText: payload.constraintsText,
    examples: payload.examples || [],
    starterCode: payload.starterCode || starterFallback(payload.title),
  });

  const tests = (payload.testCases || []).map((tc, idx) => ({
    problemId: createdProblem._id,
    stdin: String(tc.stdin || ""),
    expectedOutput: String(tc.expectedOutput || ""),
    sample: idx < 2,
    weight: 1,
    orderIndex: idx,
  }));
  if (tests.length) await TestCase.insertMany(tests);

  const daily = await DailyProblem.create({
    forDate,
    title: createdProblem.title,
    slug: createdProblem.slug,
    description: createdProblem.description,
    difficulty: createdProblem.difficulty,
    topic: createdProblem.topic,
    examples: createdProblem.examples || [],
    constraintsText: createdProblem.constraintsText || "",
    starterCode: createdProblem.starterCode || {},
    testCases: tests.map((t) => ({ stdin: t.stdin, expected_output: t.expectedOutput })),
    generatedBy: "ai",
    sourceProblemId: createdProblem._id,
  });

  return daily.toObject();
}
