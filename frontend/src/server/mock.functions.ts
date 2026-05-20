import { createServerFn } from "@/lib/reactStartShim";
import { z } from "zod";
import { mockApi } from "@/api/mockApi";

const extractErrorMessage = (error: any, fallback: string): string => {
  const data = error?.response?.data;
  if (typeof data?.message === "string" && data.message.trim()) return data.message;
  if (typeof data?.error === "string" && data.error.trim()) return data.error;
  if (typeof error?.message === "string" && error.message.trim()) return error.message;
  return fallback;
};

export const listMockTests = createServerFn({ method: "GET" })
  .handler(async () => {
    try {
      const { data } = await mockApi.getAll();
      const tests = Array.isArray(data) ? data : data?.tests ?? [];
      return { tests, error: null };
    } catch (error) {
      console.error('Failed to load mock tests:', error);
      return { tests: [], error: 'Failed to load tests. Please try refreshing.' };
    }
  });

const SlugInput = z.object({ slug: z.string().min(1).max(100) });

export const startMockAttempt = createServerFn({ method: "POST" })
  .inputValidator((d: z.infer<typeof SlugInput>) => SlugInput.parse(d))
  .handler(async ({ data }) => {
    try {
      const { data: res } = await mockApi.start(data.slug);
      return res;
    } catch (error) {
      throw new Error(extractErrorMessage(error, "Failed to start mock test"));
    }
  });

const SaveStateInput = z.object({
  attemptId: z.string().min(1),
  answers: z.record(z.string(), z.number().int().min(0).max(20)),
  currentSection: z.string().optional(),
  lockedSections: z.array(z.string()).optional(),
  sectionDeadlines: z.record(z.string(), z.number()).optional(),
});

export const saveMockState = createServerFn({ method: "POST" })
  .inputValidator((d: z.infer<typeof SaveStateInput>) => SaveStateInput.parse(d))
  .handler(async ({ data }) => {
    try {
      const { data: res } = await mockApi.getState(data);
      return res;
    } catch (error) {
      throw new Error(extractErrorMessage(error, "Failed to save test state"));
    }
  });

const CodingOpenInput = z.object({
  attemptId: z.string().min(1),
  problemId: z.string().min(1),
});

export const openMockCodingProblem = createServerFn({ method: "POST" })
  .inputValidator((d: z.infer<typeof CodingOpenInput>) => CodingOpenInput.parse(d))
  .handler(async ({ data }) => {
    try {
      const { data: res } = await mockApi.openCodingProblem(data);
      return res;
    } catch (error) {
      throw new Error(extractErrorMessage(error, "Failed to open coding problem"));
    }
  });

const CodingSaveInput = z.object({
  attemptId: z.string().min(1),
  problemId: z.string().min(1),
  language: z.string().min(1),
  code: z.string(),
});

export const saveMockCodingDraft = createServerFn({ method: "POST" })
  .inputValidator((d: z.infer<typeof CodingSaveInput>) => CodingSaveInput.parse(d))
  .handler(async ({ data }) => {
    try {
      const { data: res } = await mockApi.saveCodingDraft(data);
      return res;
    } catch (error) {
      throw new Error(extractErrorMessage(error, "Failed to save coding draft"));
    }
  });

const CodingSubmitInput = z.object({
  attemptId: z.string().min(1),
  problemId: z.string().min(1),
  autoSubmitted: z.boolean().optional(),
});

const CodingRunInput = z.object({
  attemptId: z.string().min(1),
  problemId: z.string().min(1),
  language: z.string().min(1),
  code: z.string(),
});

export const runMockCodingProblem = createServerFn({ method: "POST" })
  .inputValidator((d: z.infer<typeof CodingRunInput>) => CodingRunInput.parse(d))
  .handler(async ({ data }) => {
    try {
      const { data: res } = await mockApi.runCodingProblem(data);
      return res;
    } catch (error) {
      throw new Error(extractErrorMessage(error, "Failed to run coding problem"));
    }
  });

export const submitMockCodingProblem = createServerFn({ method: "POST" })
  .inputValidator((d: z.infer<typeof CodingSubmitInput>) => CodingSubmitInput.parse(d))
  .handler(async ({ data }) => {
    try {
      const { data: res } = await mockApi.submitCodingProblem(data);
      return res;
    } catch (error) {
      throw new Error(extractErrorMessage(error, "Failed to submit coding problem"));
    }
  });

const SubmitInput = z.object({
  attemptId: z.string().min(1),
  answers: z.record(z.string(), z.number().int().min(0).max(20)),
  durationSeconds: z.number().int().min(0).optional(),
});

export const submitMockAttempt = createServerFn({ method: "POST" })
  .inputValidator((d: z.infer<typeof SubmitInput>) => SubmitInput.parse(d))
  .handler(async ({ data }) => {
    try {
      const { data: res } = await mockApi.submit(data);
      return res;
    } catch (error) {
      throw new Error(extractErrorMessage(error, "Failed to submit mock test"));
    }
  });

const CancelInput = z.object({
  attemptId: z.string().min(1),
});

export const cancelMockAttempt = createServerFn({ method: "POST" })
  .inputValidator((d: z.infer<typeof CancelInput>) => CancelInput.parse(d))
  .handler(async ({ data }) => {
    try {
      const { data: res } = await mockApi.cancel(data);
      return res;
    } catch (error) {
      throw new Error(extractErrorMessage(error, "Failed to cancel mock test"));
    }
  });

const ResultInput = z.object({ attemptId: z.string().min(1) });

export const getMockResult = createServerFn({ method: "POST" })
  .inputValidator((d: z.infer<typeof ResultInput>) => ResultInput.parse(d))
  .handler(async ({ data }) => {
    try {
      const { data: res } = await mockApi.getResult(data.attemptId);
      return res;
    } catch (error) {
      throw new Error(extractErrorMessage(error, "Failed to load mock result"));
    }
  });
