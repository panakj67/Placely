import { createServerFn } from "@/lib/reactStartShim";
import { z } from "zod";
import { aptitudeApi } from "@/api/aptitudeApi";

export const listAptitudeCategories = createServerFn({ method: "GET" })
  .handler(async () => {
    try {
      const { data } = await aptitudeApi.getCategories();
      return { categories: data ?? [], error: null };
    } catch (error) {
      console.error('Failed to load categories:', error);
      return { categories: [], error: 'Failed to load topics. Please try refreshing.' };
    }
  });

const TopicQuestionsInput = z.object({
  category: z.string().min(1),
  topic: z.string().min(1),
  difficulty: z.enum(["Easy", "Medium", "Hard", "All"]).default("All"),
});

export const getTopicQuestions = createServerFn({ method: "POST" })
  .inputValidator((d: z.infer<typeof TopicQuestionsInput>) => TopicQuestionsInput.parse(d))
  .handler(async ({ data }) => {
    const { data: rows } = await aptitudeApi.getQuestions(data);
    return { questions: rows ?? [] };
  });

const LogAttemptInput = z.object({
  questionId: z.string().min(1),
  selectedIndex: z.number().int().min(0),
  timeSpentSeconds: z.number().int().min(0),
});

export const logMcqAttempt = createServerFn({ method: "POST" })
  .inputValidator((d: z.infer<typeof LogAttemptInput>) => LogAttemptInput.parse(d))
  .handler(async ({ data }) => {
    const { data: res } = await aptitudeApi.recordAttempt(data);
    return res;
  });

export const getAptitudeStats = createServerFn({ method: "GET" })
  .handler(async () => {
    const { data } = await aptitudeApi.getStats();
    return data;
  });
