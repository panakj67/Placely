export function sanitizeMessage(message) {
  return String(message || "").replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, 1500);
}

export function sanitizeMessages(messages, maxMessages = 8) {
  const arr = Array.isArray(messages) ? messages : [];
  return arr
    .slice(-Math.max(1, maxMessages))
    .map((m) => ({ role: m?.role === "assistant" ? "assistant" : "user", content: sanitizeMessage(m?.content) }))
    .filter((m) => m.content.length > 0);
}

export function compressSnapshot(snapshot) {
  return {
    user: {
      name: snapshot?.profile?.fullName || "Student",
      graduationYear: snapshot?.profile?.graduationYear || null,
      targetCompanies: snapshot?.profile?.targetCompanies || [],
    },
    weakTopics: (snapshot?.weak_topics || []).slice(0, 5),
    strongTopics: (snapshot?.strong_topics || []).slice(0, 3),
    consistencyScore: snapshot?.consistency_score || 0,
    readinessScore: snapshot?.readiness_score || 0,
    readinessComponents: snapshot?.readiness_components || {},
    streak: snapshot?.streak || { current: 0, longest: 0 },
    trends: snapshot?.recent_trends || {},
    availableHours: snapshot?.available_hours || 3,
    goals: snapshot?.user_goals || {},
  };
}

export function applyPromptBudget({ messages, maxMessages }) {
  return sanitizeMessages(messages, maxMessages);
}
