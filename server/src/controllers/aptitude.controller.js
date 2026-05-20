import { McqQuestion } from "../models/McqQuestion.js";
import { McqAttempt } from "../models/McqAttempt.js";

export const getCategories = async (req, res) => {
  const questions = await McqQuestion.find({}).lean();
  const attempts = await McqAttempt.find({ userId: req.user.id, isCorrect: true }).lean();

  const map = new Map();
  for (const q of questions) {
    const topic = q.topic || "General";
    if (!map.has(q.category)) map.set(q.category, new Map());
    const topicMap = map.get(q.category);
    if (!topicMap.has(topic)) topicMap.set(topic, { total: 0, easy: 0, medium: 0, hard: 0 });
    const bucket = topicMap.get(topic);
    bucket.total += 1;
    if (q.difficulty === "Easy") bucket.easy += 1;
    else if (q.difficulty === "Hard") bucket.hard += 1;
    else bucket.medium += 1;
  }

  const solvedMap = new Map();
  for (const a of attempts) {
    const key = `${a.category}|${a.topic || "General"}`;
    if (!solvedMap.has(key)) solvedMap.set(key, new Set());
    solvedMap.get(key).add(String(a.questionId));
  }

  const result = [];
  for (const [name, topicMap] of map.entries()) {
    const topics = [];
    for (const [topic, s] of topicMap.entries()) {
      topics.push({ name: topic, total: s.total, easy: s.easy, medium: s.medium, hard: s.hard, solved: (solvedMap.get(`${name}|${topic}`) || new Set()).size });
    }
    result.push({ name, topics });
  }

  const order = ["Quantitative", "Logical Reasoning", "Verbal"];
  result.sort((a, b) => (order.indexOf(a.name) === -1 ? 99 : order.indexOf(a.name)) - (order.indexOf(b.name) === -1 ? 99 : order.indexOf(b.name)));

  res.json(result);
};

export const getTopicsByCategory = async (req, res) => {
  const rows = await McqQuestion.find({ category: req.params.category }).lean();
  res.json([...new Set(rows.map((row) => row.topic || "General"))]);
};

export const getQuestions = async (req, res) => {
  const { category, topic, difficulty = "All" } = req.query;
  const filter = {};
  if (category) filter.category = String(category);
  if (topic) filter.topic = String(topic);
  if (difficulty !== "All") filter.difficulty = String(difficulty);

  const rows = await McqQuestion.find(filter).sort({ _id: 1 }).lean();
  res.json(rows.map((q) => ({ id: q._id, category: q.category, topic: q.topic, difficulty: q.difficulty, question: q.question, options: q.options, correctIndex: q.correctIndex, explanation: q.explanation })));
};

export const logAttempt = async (req, res) => {
  const { questionId, selectedIndex, timeSpentSeconds = 0 } = req.body || {};
  const question = await McqQuestion.findById(questionId);
  if (!question) return res.status(404).json({ message: "Question not found" });

  const correct = Number(question.correctIndex) === Number(selectedIndex);
  await McqAttempt.create({ userId: req.user.id, questionId: question._id, selectedIndex, isCorrect: correct, timeSpentSeconds, source: "practice", category: question.category, topic: question.topic || "General", difficulty: question.difficulty });

  res.json({ correct, correctIndex: question.correctIndex });
};

export const getStats = async (req, res) => {
  const rows = await McqAttempt.find({ userId: req.user.id }).lean();
  const total = rows.length;
  const correct = rows.filter((row) => row.isCorrect).length;
  const accuracy = total ? Math.round((correct * 100) / total) : 0;

  const byTopic = new Map();
  for (const row of rows) {
    const topic = row.topic || "General";
    const key = `${row.category}|${topic}`;
    if (!byTopic.has(key)) byTopic.set(key, { total: 0, correct: 0 });
    byTopic.get(key).total += 1;
    if (row.isCorrect) byTopic.get(key).correct += 1;
  }

  const weakTopics = [];
  for (const [key, value] of byTopic.entries()) {
    if (value.total >= 3 && value.correct / value.total < 0.6) {
      const [categoryName, topicName] = key.split("|");
      weakTopics.push({ topic: topicName, category: categoryName, accuracy: Math.round((value.correct * 100) / value.total), attempts: value.total });
    }
  }
  weakTopics.sort((a, b) => a.accuracy - b.accuracy);

  res.json({ total, correct, accuracy, weakTopics });
};
