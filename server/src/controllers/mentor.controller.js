import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { MentorConversation } from "../models/MentorConversation.js";
import { MentorMessage } from "../models/MentorMessage.js";
import { McqAttempt } from "../models/McqAttempt.js";
import { UserProblemStatus } from "../models/UserProblemStatus.js";
import { UserStreak } from "../models/UserStreak.js";

const router = Router();

router.get("/analyze", requireAuth, async (req, res) => {
  const [mcqAttempts, solved, streak] = await Promise.all([
    McqAttempt.find({ userId: req.user.id }).lean(),
    UserProblemStatus.countDocuments({ userId: req.user.id, status: "solved" }),
    UserStreak.findOne({ userId: req.user.id }).lean()
  ]);

  const totalMcq = mcqAttempts.length;
  const correctMcq = mcqAttempts.filter((a) => a.isCorrect).length;
  const accuracy = totalMcq ? Math.round((correctMcq * 100) / totalMcq) : 0;
  const byTopic = {};
  for (const a of mcqAttempts) {
    const topic = a.topic || "General";
    if (!byTopic[topic]) byTopic[topic] = { total: 0, correct: 0 };
    byTopic[topic].total += 1;
    if (a.isCorrect) byTopic[topic].correct += 1;
  }

  const weakTopics = Object.entries(byTopic)
    .map(([topic, v]) => ({ topic, accuracy: v.total ? Math.round((v.correct * 100) / v.total) : 0, attempts: v.total }))
    .filter((t) => t.attempts >= 3)
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 5);

  res.json({
    summary: {
      dsaSolved: solved,
      mcqAttempts: totalMcq,
      mcqAccuracy: accuracy,
      currentStreak: streak?.currentStreak || 0,
      longestStreak: streak?.longestStreak || 0
    },
    weakTopics,
    recommendations: weakTopics.length ? weakTopics.map((w) => `Practice ${w.topic}`) : ["Keep consistency with daily practice"]
  });
});

router.get("/conversations", requireAuth, async (req, res) => {
  const rows = await MentorConversation.find({ userId: req.user.id }).sort({ updatedAt: -1 }).lean();
  res.json({ conversations: rows });
});

router.post("/conversations", requireAuth, async (req, res) => {
  const row = await MentorConversation.create({ userId: req.user.id, title: req.body?.title || "New chat" });
  res.json(row);
});

router.post("/messages", requireAuth, async (req, res) => {
  const { conversationId } = req.body || {};
  if (!conversationId) return res.status(400).json({ message: "conversationId is required" });

  const convo = await MentorConversation.findOne({ _id: conversationId, userId: req.user.id });
  if (!convo) return res.status(404).json({ message: "Conversation not found" });

  const msgs = await MentorMessage.find({ conversationId, userId: req.user.id }).sort({ createdAt: 1 }).lean();
  res.json({ conversation: convo, messages: msgs });
});

router.post("/chat", requireAuth, async (req, res) => {
  const { conversationId, message } = req.body || {};
  if (!conversationId || !message) return res.status(400).json({ message: "conversationId and message are required" });

  const convo = await MentorConversation.findOne({ _id: conversationId, userId: req.user.id });
  if (!convo) return res.status(404).json({ message: "Conversation not found" });

  await MentorMessage.create({ conversationId, userId: req.user.id, role: "user", content: String(message) });

  const insights = await McqAttempt.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(20).lean();
  const recentCorrect = insights.filter((a) => a.isCorrect).length;
  const reply = `I reviewed your recent activity. You got ${recentCorrect}/${insights.length} recent MCQs correct. Focus on your weakest topics and do one mock + one DSA problem today.`;

  await MentorMessage.create({ conversationId, userId: req.user.id, role: "assistant", content: reply });
  convo.updatedAt = new Date();
  await convo.save();

  res.json({ reply });
});

export default router;
