import { McqAttempt } from "../../models/McqAttempt.js";
import { UserProblemStatus } from "../../models/UserProblemStatus.js";
import { UserStreak } from "../../models/UserStreak.js";
import { MockTestAttempt } from "../../models/MockTestAttempt.js";
import { User } from "../../models/User.js";
import { withTrace, buildUserSnapshotShape } from "../types/contracts.js";

function scoreTopics(items) {
  return Object.entries(items)
    .map(([topic, stat]) => ({ topic, accuracy: stat.total ? Math.round((stat.correct * 100) / stat.total) : 0, attempts: stat.total }))
    .filter((x) => x.attempts >= 2)
    .sort((a, b) => a.accuracy - b.accuracy);
}

export async function getTopicStrength(userId) {
  const rows = await McqAttempt.find({ userId }).lean();
  const byTopic = {};
  for (const row of rows) {
    const key = row.topic || "General";
    if (!byTopic[key]) byTopic[key] = { total: 0, correct: 0 };
    byTopic[key].total += 1;
    if (row.isCorrect) byTopic[key].correct += 1;
  }
  const ranked = scoreTopics(byTopic);
  return withTrace({
    weakTopics: ranked.slice(0, 5),
    strongTopics: [...ranked].reverse().slice(0, 5),
  }, 0.9);
}

export async function getConsistencyScore(userId) {
  const streak = await UserStreak.findOne({ userId }).lean();
  const current = Number(streak?.currentStreak || 0);
  const longest = Number(streak?.longestStreak || 0);
  const ratio = longest > 0 ? current / longest : 0;
  const consistency = Math.round(Math.min(100, ratio * 100));
  return withTrace({ consistencyScore: consistency, streak: { current, longest } }, 0.8);
}

export async function getMockTrend(userId) {
  const attempts = await MockTestAttempt.find({ userId, completed: true }).sort({ completedAt: -1 }).limit(8).lean();
  const history = attempts.map((a) => {
    const pct = a.total > 0 ? Math.round((a.score * 100) / a.total) : 0;
    return { at: a.completedAt || a.updatedAt, pct, score: a.score, total: a.total, attemptId: String(a._id) };
  });
  const last = history[0]?.pct || 0;
  const avg = history.length ? Math.round(history.reduce((s, h) => s + h.pct, 0) / history.length) : 0;
  const trend = history.length >= 2 ? last - history[1].pct : 0;
  return withTrace({ history, lastScorePct: last, averagePct: avg, deltaVsPrevious: trend }, 0.85);
}

export async function getReadiness(userId) {
  const [topic, consistency, mockTrend, solved, mcqCount, mcqCorrect] = await Promise.all([
    getTopicStrength(userId),
    getConsistencyScore(userId),
    getMockTrend(userId),
    UserProblemStatus.countDocuments({ userId, status: "solved" }),
    McqAttempt.countDocuments({ userId }),
    McqAttempt.countDocuments({ userId, isCorrect: true }),
  ]);

  const mcqAccuracy = mcqCount > 0 ? Math.round((mcqCorrect * 100) / mcqCount) : 0;
  const dsaComponent = Math.min(100, solved);
  const mockComponent = mockTrend.averagePct;
  const consistencyComponent = consistency.consistencyScore;
  const readinessScore = Math.round((mcqAccuracy * 0.35) + (dsaComponent * 0.2) + (mockComponent * 0.25) + (consistencyComponent * 0.2));

  return withTrace({
    readinessScore,
    components: {
      mcqAccuracy,
      dsaProgress: dsaComponent,
      mockTrend: mockComponent,
      consistency: consistencyComponent,
    },
    weakTopics: topic.weakTopics,
    strongTopics: topic.strongTopics,
  }, 0.75);
}

export async function buildUserSnapshot(userId) {
  const [profile, topic, consistency, readiness, mockTrend] = await Promise.all([
    User.findById(userId).lean(),
    getTopicStrength(userId),
    getConsistencyScore(userId),
    getReadiness(userId),
    getMockTrend(userId),
  ]);

  return buildUserSnapshotShape({
    userId,
    profile: {
      fullName: profile?.fullName || null,
      graduationYear: profile?.graduationYear || null,
      targetCompanies: profile?.targetCompanies || [],
    },
    weak_topics: topic.weakTopics,
    strong_topics: topic.strongTopics,
    consistency_score: consistency.consistencyScore,
    readiness_score: readiness.readinessScore,
    readiness_components: readiness.components,
    recent_trends: {
      mock: mockTrend,
    },
    available_hours: 3,
    user_goals: {
      targetCompanies: profile?.targetCompanies || [],
      placementTimelineMonths: 6,
    },
    streak: consistency.streak,
  });
}
