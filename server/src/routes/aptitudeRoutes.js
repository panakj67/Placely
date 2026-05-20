import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { McqQuestion } from "../models/McqQuestion.js";
import { McqAttempt } from "../models/McqAttempt.js";

const router = Router();

router.get("/categories", requireAuth, async (req, res) => {
  const questions = await McqQuestion.find({}).lean();
  const attempts = await McqAttempt.find({ userId: req.user.id, isCorrect: true }).lean();

  const map = new Map();
  for (const q of questions) {
    const topic = q.topic || "General";
    const ckey = q.category;
    if (!map.has(ckey)) map.set(ckey, new Map());
    const topicMap = map.get(ckey);
    if (!topicMap.has(topic)) topicMap.set(topic, { total: 0, easy: 0, medium: 0, hard: 0 });
    const s = topicMap.get(topic);
    s.total += 1;
    if (q.difficulty === "Easy") s.easy += 1;
    else if (q.difficulty === "Hard") s.hard += 1;
    else s.medium += 1;
  }

  const solvedMap = new Map();
  for (const a of attempts) {
    const key = `${a.category}|${a.topic || "General"}`;
    if (!solvedMap.has(key)) solvedMap.set(key, new Set());
    solvedMap.get(key).add(String(a.questionId));
  }

  const out = [];
  for (const [name, tmap] of map.entries()) {
    const topics = [];
    for (const [topic, s] of tmap.entries()) {
      const solvedCount = (solvedMap.get(`${name}|${topic}`) || new Set()).size;
      topics.push({ name: topic, total: s.total, easy: s.easy, medium: s.medium, hard: s.hard, solved: solvedCount });
    }
    out.push({ name, topics });
  }

  const order = ["Quantitative", "Logical Reasoning", "Verbal"];
  out.sort((a, b) => {
    const ai = order.indexOf(a.name);
    const bi = order.indexOf(b.name);
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });

  res.json(out);
});

router.get("/topics/:category", requireAuth, async (req, res) => {
  const questions = await McqQuestion.find({ category: req.params.category }).lean();
  const topics = [...new Set(questions.map((q) => q.topic || "General"))];
  res.json(topics);
});

router.get("/questions", requireAuth, async (req, res) => {
  const { category, topic, difficulty = "All" } = req.query;
  const filter = {};
  if (category) filter.category = String(category);
  if (topic) filter.topic = String(topic);
  if (difficulty && difficulty !== "All") filter.difficulty = String(difficulty);

  const rows = await McqQuestion.find(filter).sort({ _id: 1 }).lean();
  res.json(
    rows.map((q) => ({
      id: q._id,
      category: q.category,
      topic: q.topic,
      difficulty: q.difficulty,
      question: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation
    }))
  );
});

router.post("/attempt", requireAuth, async (req, res) => {
  const { questionId, selectedIndex, timeSpentSeconds = 0 } = req.body || {};
  const q = await McqQuestion.findById(questionId);
  if (!q) return res.status(404).json({ message: "Question not found" });

  const correct = Number(q.correctIndex) === Number(selectedIndex);
  await McqAttempt.create({
    userId: req.user.id,
    questionId: q._id,
    selectedIndex,
    isCorrect: correct,
    timeSpentSeconds,
    source: "practice",
    category: q.category,
    topic: q.topic || "General",
    difficulty: q.difficulty
  });

  res.json({ correct, correctIndex: q.correctIndex });
});

router.get("/stats", requireAuth, async (req, res) => {
  const data = await McqAttempt.find({ userId: req.user.id }).lean();
  const total = data.length;
  const correct = data.filter((a) => a.isCorrect).length;
  const accuracy = total === 0 ? 0 : Math.round((correct * 100) / total);

  const byTopic = new Map();
  for (const a of data) {
    const topic = a.topic || "General";
    const key = `${a.category}|${topic}`;
    if (!byTopic.has(key)) byTopic.set(key, { total: 0, correct: 0 });
    const s = byTopic.get(key);
    s.total += 1;
    if (a.isCorrect) s.correct += 1;
  }

  const weakTopics = [];
  for (const [key, v] of byTopic.entries()) {
    const acc = Math.round((v.correct * 100) / v.total);
    if (v.total >= 3 && v.correct / v.total < 0.6) {
      const [category, topic] = key.split("|");
      weakTopics.push({ topic, category, accuracy: acc, attempts: v.total });
    }
  }

  weakTopics.sort((a, b) => a.accuracy - b.accuracy);
  res.json({ total, correct, accuracy, weakTopics });
});

export default router;
