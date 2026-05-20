import { createServerFn } from "@/lib/reactStartShim";
import { z } from "zod";
import { mentorApi } from "@/api/mentorApi";

export type MentorInsights = {
  summary: string;
  weakTopics: { topic: string; category: string; accuracy: number; attempted: number }[];
  strongTopics: { topic: string; category: string; accuracy: number; attempted: number }[];
  dsa: { solved: number; attempted: number; weakTopics: { topic: string; solved: number; total: number }[]; byTopic: { topic: string; solved: number; total: number }[]; recentSolved: { title: string; topic: string; difficulty: string; at: string }[]; };
  mcq: { total: number; correct: number; accuracy: number; byCategory: { category: string; total: number; correct: number; accuracy: number }[]; recent: { topic: string; category: string; correct: boolean; at: string }[]; };
  mock: { attempts: number; bestPct: number; lastScore: number | null; history: { name: string; score: number; total: number; pct: number; at: string }[]; };
  points: number;
  streak: { current: number; longest: number };
  targets: { companies: string[]; gradYear: number | null };
  nextSteps: string[];
  readinessScore?: number;
};

export const analyzePerformance = createServerFn({ method: "GET" })
  .handler(async () => {
    const { data } = await mentorApi.analyzePerformance();
    const s = data?.summary || {};
    const summaryText = `Readiness ${s.readinessScore ?? 0}/100 · MCQ accuracy ${s.mcqAccuracy ?? 0}% · DSA progress ${s.dsaSolved ?? 0}% · Streak ${s.currentStreak ?? 0}d`;
    return {
      summary: summaryText,
      weakTopics: (data.weakTopics ?? []).map((t: any) => ({ ...t, category: t.category || "General", attempted: t.attempts ?? t.attempted ?? 0 })),
      strongTopics: (data.strongTopics ?? []).map((t: any) => ({ ...t, category: t.category || "General", attempted: t.attempts ?? t.attempted ?? 0 })),
      dsa: {
        solved: data?.summary?.dsaSolved ?? 0,
        attempted: data?.summary?.dsaSolved ?? 0,
        weakTopics: [],
        byTopic: [],
        recentSolved: [],
      },
      mcq: {
        total: data.mcqTotal ?? 0,
        correct: data.mcqCorrect ?? 0,
        accuracy: data.mcqAccuracy ?? s.mcqAccuracy ?? 0,
        byCategory: [],
        recent: [],
      },
      mock: {
        attempts: data?.snapshot?.recent_trends?.mock?.history?.length ?? 0,
        bestPct: data?.snapshot?.recent_trends?.mock?.history?.reduce((m: number, h: any) => Math.max(m, h.pct || 0), 0) ?? 0,
        lastScore: data?.snapshot?.recent_trends?.mock?.lastScorePct ?? null,
        history: (data?.snapshot?.recent_trends?.mock?.history ?? []).map((h: any) => ({ name: "Mock", score: h.score ?? 0, total: h.total ?? 0, pct: h.pct ?? 0, at: h.at })),
      },
      points: data.points ?? 0,
      streak: {
        current: data.currentStreak ?? s.currentStreak ?? 0,
        longest: data.longestStreak ?? s.longestStreak ?? 0,
      },
      targets: {
        companies: data?.snapshot?.profile?.targetCompanies ?? [],
        gradYear: data?.snapshot?.profile?.graduationYear ?? null,
      },
      nextSteps: data.nextSteps ?? [],
      readinessScore: s.readinessScore ?? 0,
    } as MentorInsights;
  });

export const listMentorConversations = createServerFn({ method: "GET" })
  .handler(async () => {
    const { data } = await mentorApi.getConversations();
    return data;
  });

const ConvInput = z.object({ conversationId: z.string().min(1) });
export const getMentorMessages = createServerFn({ method: "POST" })
  .inputValidator((d: z.infer<typeof ConvInput>) => ConvInput.parse(d))
  .handler(async ({ data }) => {
    const { data: resp } = await mentorApi.getMessages(data.conversationId);
    return resp;
  });

const CreateConvInput = z.object({ title: z.string().min(1).max(120).optional() });
export const createMentorConversation = createServerFn({ method: "POST" })
  .inputValidator((d: z.infer<typeof CreateConvInput>) => CreateConvInput.parse(d))
  .handler(async ({ data }) => {
    const { data: resp } = await mentorApi.createConversation(data);
    return { conversation: resp };
  });

export const getDailyPlan = createServerFn({ method: "GET" }).handler(async () => {
  const { data } = await mentorApi.getDailyPlan();
  return data;
});

export const regenerateDailyPlan = createServerFn({ method: "POST" }).handler(async () => {
  const { data } = await mentorApi.regenerateDailyPlan();
  return data;
});

const MockEvalInput = z.object({ attemptId: z.string().min(1) });
export const getMockEvaluation = createServerFn({ method: "POST" })
  .inputValidator((d: z.infer<typeof MockEvalInput>) => MockEvalInput.parse(d))
  .handler(async ({ data }) => {
    const { data: resp } = await mentorApi.getMockEvaluation(data.attemptId);
    return resp;
  });
