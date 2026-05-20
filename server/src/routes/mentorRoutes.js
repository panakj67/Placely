import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { MentorConversation } from "../models/MentorConversation.js";
import { MentorMessage } from "../models/MentorMessage.js";
import { MentorMemory } from "../models/MentorMemory.js";
import { MockEvaluation } from "../models/MockEvaluation.js";
import { McqAttempt } from "../models/McqAttempt.js";
import { UserProblemStatus } from "../models/UserProblemStatus.js";
import { generateMentorReply } from "../ai/orchestrators/mentor.orchestrator.js";
import { generateOrGetDailyPlan } from "../ai/orchestrators/planner.orchestrator.js";
import { buildUserSnapshot } from "../ai/analytics/userSnapshot.analytics.js";

const router = Router();

router.get("/analyze", requireAuth, async (req, res) => {
  const [snapshot, mcqTotal, mcqCorrect, dsaSolved] = await Promise.all([
    buildUserSnapshot(req.user.id),
    McqAttempt.countDocuments({ userId: req.user.id }),
    McqAttempt.countDocuments({ userId: req.user.id, isCorrect: true }),
    UserProblemStatus.countDocuments({ userId: req.user.id, status: "solved" }),
  ]);
  const weakTopics = (snapshot.weak_topics || []).map((x) => ({ ...x, category: "General" }));
  const strongTopics = (snapshot.strong_topics || []).map((x) => ({ ...x, category: "General" }));
  const nextSteps = weakTopics.length
    ? [
        `Practice ${weakTopics[0].topic} with 8-10 targeted questions`,
        "Take one timed MCQ drill",
        "Solve one DSA problem and review mistakes",
      ]
    : ["Maintain consistency with one DSA + one MCQ drill today"];

  res.json({
    summary: {
      mcqAccuracy: snapshot.readiness_components?.mcqAccuracy || 0,
      dsaSolved,
      currentStreak: snapshot.streak?.current || 0,
      longestStreak: snapshot.streak?.longest || 0,
      readinessScore: snapshot.readiness_score || 0,
    },
    snapshot,
    weakTopics,
    strongTopics,
    mcqTotal,
    mcqCorrect,
    mcqAccuracy: snapshot.readiness_components?.mcqAccuracy || 0,
    currentStreak: snapshot.streak?.current || 0,
    longestStreak: snapshot.streak?.longest || 0,
    nextSteps,
    traces: {
      weak: weakTopics._trace,
    },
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

router.delete("/conversations/:conversationId", requireAuth, async (req, res) => {
  const { conversationId } = req.params;
  const convo = await MentorConversation.findOne({ _id: conversationId, userId: req.user.id });
  if (!convo) return res.status(404).json({ message: "Conversation not found" });
  await MentorMessage.deleteMany({ conversationId: convo._id, userId: req.user.id });
  await MentorConversation.deleteOne({ _id: convo._id, userId: req.user.id });
  res.json({ ok: true });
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
  const { conversationId, message, messages } = req.body || {};
  const latestMessage = String(message || (Array.isArray(messages) ? messages[messages.length - 1]?.content : "") || "").trim();
  if (!latestMessage) return res.status(400).json({ message: "message is required" });

  let convo = null;
  if (conversationId) {
    convo = await MentorConversation.findOne({ _id: conversationId, userId: req.user.id });
    if (!convo) return res.status(404).json({ message: "Conversation not found" });
    await MentorMessage.create({ conversationId, userId: req.user.id, role: "user", content: latestMessage });
  }

  const history = Array.isArray(messages)
    ? messages
    : conversationId
    ? await MentorMessage.find({ conversationId, userId: req.user.id }).sort({ createdAt: -1 }).limit(12).lean()
    : [{ role: "user", content: latestMessage }];

  const mentorEnvelope = await generateMentorReply({
    userId: req.user.id,
    message: latestMessage,
    history,
  });

  if (convo) {
    await MentorMessage.create({ conversationId, userId: req.user.id, role: "assistant", content: mentorEnvelope.replyText });
    convo.updatedAt = new Date();
    await convo.save();
  }

  res.json({
    reply: mentorEnvelope.replyText,
    envelope: {
      summary: mentorEnvelope.summary,
      priorities: mentorEnvelope.priorities,
      actionItems: mentorEnvelope.actionItems,
      encouragement: mentorEnvelope.encouragement,
    },
  });
});

router.get("/daily-plan", requireAuth, async (req, res) => {
  const plan = await generateOrGetDailyPlan({ userId: req.user.id, force: false });
  res.json({
    dateKey: plan.dateKey,
    tasks: plan.tasks || [],
    readinessScore: plan.readinessScore || 0,
  });
});

router.post("/daily-plan/regenerate", requireAuth, async (req, res) => {
  const plan = await generateOrGetDailyPlan({ userId: req.user.id, force: true });
  res.json({
    dateKey: plan.dateKey,
    tasks: plan.tasks || [],
    readinessScore: plan.readinessScore || 0,
  });
});

router.get("/mock-evaluation/:attemptId", requireAuth, async (req, res) => {
  const evaluation = await MockEvaluation.findOne({ userId: req.user.id, attemptId: req.params.attemptId }).lean();
  if (!evaluation) return res.json({ evaluation: null });
  res.json({ evaluation: evaluation.evaluation, generatedAt: evaluation.updatedAt });
});

router.get("/memory", requireAuth, async (req, res) => {
  const memory = await MentorMemory.findOne({ userId: req.user.id }).lean();
  res.json({ memory });
});

export default router;
