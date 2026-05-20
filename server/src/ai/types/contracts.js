export const AI_TRACE_SOURCE = "analytics_engine_v1";

export function withTrace(data, confidenceScore = 0.8) {
  return {
    ...data,
    _trace: {
      source: AI_TRACE_SOURCE,
      computed_at: new Date().toISOString(),
      confidence_score: Math.max(0, Math.min(1, Number(confidenceScore) || 0)),
    },
  };
}

export function buildUserSnapshotShape(payload) {
  return {
    userId: String(payload.userId),
    profile: {
      fullName: payload.profile?.fullName || null,
      graduationYear: payload.profile?.graduationYear || null,
      targetCompanies: Array.isArray(payload.profile?.targetCompanies) ? payload.profile.targetCompanies : [],
    },
    weak_topics: payload.weak_topics || [],
    strong_topics: payload.strong_topics || [],
    consistency_score: Number(payload.consistency_score || 0),
    readiness_score: Number(payload.readiness_score || 0),
    readiness_components: payload.readiness_components || {},
    recent_trends: payload.recent_trends || {},
    available_hours: Number(payload.available_hours || 3),
    user_goals: payload.user_goals || {},
    streak: payload.streak || { current: 0, longest: 0 },
  };
}
