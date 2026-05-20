import { z } from "zod";

export const mentorReplySchema = z.object({
  summary: z.string().min(1),
  priorities: z.array(z.string()).max(6).default([]),
  actionItems: z.array(z.string()).max(6).default([]),
  encouragement: z.string().min(1),
  replyText: z.string().min(1),
});

export const dailyPlanSchema = z.object({
  tasks: z.array(z.object({
    title: z.string().min(1),
    topic: z.string().min(1),
    estimatedMinutes: z.number().int().min(10).max(240),
    priority: z.enum(["high", "medium", "low"]),
    aiReason: z.string().min(1),
  })).min(3).max(4),
});

export const mockEvaluationSchema = z.object({
  summary: z.string().min(1),
  topicLossMap: z.array(z.object({ topic: z.string(), accuracy: z.number().min(0).max(100), attempts: z.number().int().min(0) })).max(6),
  errorClusters: z.array(z.string()).max(5),
  correctiveActions: z.array(z.string()).min(1).max(6),
  speedInsight: z.string().min(1),
});

export const potdSchema = z.object({
  title: z.string().min(5),
  difficulty: z.enum(["Easy", "Medium", "Hard"]),
  topic: z.string().min(2),
  tags: z.array(z.string()).max(8).default([]),
  description: z.string().min(40),
  constraintsText: z.string().min(5),
  examples: z.array(z.object({ input: z.string(), output: z.string(), explanation: z.string().optional() })).min(1).max(3),
  starterCode: z.object({
    "C++": z.string().min(1),
    Python: z.string().min(1),
    Java: z.string().min(1),
    JavaScript: z.string().min(1),
  }),
  testCases: z.array(z.object({ stdin: z.string(), expectedOutput: z.string() })).min(3).max(8),
});
