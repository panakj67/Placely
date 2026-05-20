import { createServerFn } from "@/lib/reactStartShim";
import { z } from "zod";
import { problemsApi } from "@/api/problemsApi";

export const listProblems = createServerFn({ method: "GET" })
  .handler(async () => {
    try {
      const { data } = await problemsApi.getAll();
      const list = Array.isArray(data) ? data : data?.problems ?? [];
      const normalized = list.map((p: any) => ({
        id: String(p?.id ?? p?._id ?? ""),
        slug: String(p?.slug ?? ""),
        title: String(p?.title ?? ""),
        difficulty: p?.difficulty ?? "Medium",
        topic: p?.topic ?? "",
        tags: Array.isArray(p?.tags) ? p.tags : [],
        companies: Array.isArray(p?.companies) ? p.companies : [],
        userStatus: p?.userStatus ?? p?.status ?? null,
      }));
      return { problems: normalized, error: null };
    } catch (error) {
      console.error('Failed to load problems:', error);
      return { problems: [], error: 'Failed to load problems. Please try refreshing.' };
    }
  });

const SlugInput = z.object({ slug: z.string().min(1).max(100) });

export const getProblem = createServerFn({ method: "POST" })
  .inputValidator((d: z.infer<typeof SlugInput>) => SlugInput.parse(d))
  .handler(async ({ data }) => {
    const { data: detail } = await problemsApi.getBySlug(data.slug);
    const rawProblem = detail?.problem ?? detail ?? {};
    const normalizedProblem = {
      ...rawProblem,
      id: String(rawProblem?.id ?? rawProblem?._id ?? ""),
      constraints: rawProblem?.constraints ?? rawProblem?.constraintsText ?? "",
      starter_code: rawProblem?.starter_code ?? rawProblem?.starterCode ?? {},
      solution_code: rawProblem?.solution_code ?? rawProblem?.solutionCode ?? {},
      time_limit_ms: rawProblem?.time_limit_ms ?? rawProblem?.timeLimitMs ?? null,
      memory_limit_mb: rawProblem?.memory_limit_mb ?? rawProblem?.memoryLimitMb ?? null,
      is_premium: rawProblem?.is_premium ?? rawProblem?.premium ?? false,
      order_index: rawProblem?.order_index ?? rawProblem?.orderIndex ?? 0,
    };
    const normalizedSamples = (detail?.samples ?? []).map((s: any) => ({
      stdin: s?.stdin ?? "",
      expected_output: s?.expected_output ?? s?.expectedOutput ?? "",
      order_index: s?.order_index ?? s?.orderIndex ?? 0,
    }));

    return {
      problem: normalizedProblem,
      samples: normalizedSamples,
      status: detail?.status ?? null,
    };
  });

export const getDashboardStats = createServerFn({ method: "GET" })
  .handler(async () => {
    const { data } = await problemsApi.getDashboardStats();
    return data;
  });
