import { createServerFn } from "@/lib/reactStartShim";
import { z } from "zod";
import { problemsApi } from "@/api/problemsApi";

const RunInput = z.object({
  problemId: z.string().min(1),
  language: z.enum(["C++", "Python", "Java", "JavaScript"]),
  code: z.string().min(1),
  customStdin: z.string().optional(),
  samples: z.array(
    z.object({
      stdin: z.string().default(""),
      expected_output: z.string().optional(),
      expectedOutput: z.string().optional(),
    })
  ).optional(),
});

export const runCode = createServerFn({ method: "POST" })
  .inputValidator((input: z.infer<typeof RunInput>) => RunInput.parse(input))
  .handler(async ({ data }) => {
    const { data: res } = await problemsApi.run(data);
    return { results: res?.results ?? [] };
  });

const SubmitInput = z.object({
  problemId: z.string().min(1),
  language: z.enum(["C++", "Python", "Java", "JavaScript"]),
  code: z.string().min(1),
});

export const submitCode = createServerFn({ method: "POST" })
  .inputValidator((input: z.infer<typeof SubmitInput>) => SubmitInput.parse(input))
  .handler(async ({ data }) => {
    const { data: res } = await problemsApi.submit({
      problemId: data.problemId,
      language: data.language,
      code: data.code,
    });
    return res;
  });
