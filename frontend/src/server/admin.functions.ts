import { createServerFn } from "@/lib/reactStartShim";
import { z } from "zod";
import { adminApi } from "@/api/adminApi";

const IdInput = z.object({ id: z.string().min(1) });

export const adminListMcqs = createServerFn({ method: "GET" }).handler(async () => {
  const { data } = await adminApi.getMcqs();
  return { questions: data ?? [] };
});

export const adminUpsertMcq = createServerFn({ method: "POST" })
  .handler(async ({ data }) => {
    const payload = data as any;
    const res = payload.id ? await adminApi.updateMcq(payload.id, payload) : await adminApi.createMcq(payload);
    return res.data;
  });

export const adminDeleteMcq = createServerFn({ method: "POST" })
  .inputValidator((d: z.infer<typeof IdInput>) => IdInput.parse(d))
  .handler(async ({ data }) => {
    const { data: res } = await adminApi.deleteMcq(data.id);
    return res;
  });

export const adminListMockTests = createServerFn({ method: "GET" }).handler(async () => {
  const { data } = await adminApi.getMocks();
  return { tests: data ?? [] };
});

export const adminUpsertMockTest = createServerFn({ method: "POST" })
  .handler(async ({ data }) => {
    const payload = data as any;
    const res = payload.id ? await adminApi.updateMock(payload.id, payload) : await adminApi.createMock(payload);
    return res.data;
  });

export const adminDeleteMockTest = createServerFn({ method: "POST" })
  .inputValidator((d: z.infer<typeof IdInput>) => IdInput.parse(d))
  .handler(async ({ data }) => {
    const { data: res } = await adminApi.deleteMock(data.id);
    return res;
  });

export const adminListMcqBank = createServerFn({ method: "POST" })
  .handler(async ({ data }) => {
    const { data: rows } = await adminApi.getMcqs();
    const d = (data as any) ?? {};
    const questions = (rows ?? []).filter((q: any) => {
      if (d.category && q.category !== d.category) return false;
      if (d.topic && q.topic !== d.topic) return false;
      if (d.difficulty && q.difficulty !== d.difficulty) return false;
      if (d.search && !String(q.question ?? "").toLowerCase().includes(String(d.search).toLowerCase())) return false;
      return true;
    });
    return { questions };
  });

export const adminAssignMockQuestions = createServerFn({ method: "POST" })
  .handler(async ({ data }) => {
    const payload = data as any;
    const { data: res } = await adminApi.createMockAssignment(payload.testId, { assignments: payload.assignments ?? [] });
    return res;
  });

export const adminAssignMockCodeProblems = createServerFn({ method: "POST" })
  .handler(async ({ data }) => {
    const payload = data as any;
    const { data: res } = await adminApi.createMockCodeAssignment(payload.testId, { assignments: payload.assignments ?? [] });
    return res;
  });

export const adminGetMockAssignments = createServerFn({ method: "POST" })
  .handler(async ({ data }) => {
    const payload = data as any;
    const { data: rows } = await adminApi.getMockAssignments(payload.testId);
    return { assignments: rows ?? [] };
  });

export const adminGetMockCodeAssignments = createServerFn({ method: "POST" })
  .handler(async ({ data }) => {
    const payload = data as any;
    const { data: rows } = await adminApi.getMockCodeAssignments(payload.testId);
    return { assignments: rows ?? [] };
  });

export const adminListProblems = createServerFn({ method: "GET" }).handler(async () => {
  const { data } = await adminApi.getProblems();
  return { problems: data ?? [] };
});

export const adminUpsertProblem = createServerFn({ method: "POST" })
  .handler(async ({ data }) => {
    const payload = data as any;
    const res = payload.id ? await adminApi.updateProblem(payload.id, payload) : await adminApi.createProblem(payload);
    return res.data;
  });

export const adminGetProblem = createServerFn({ method: "POST" })
  .handler(async ({ data }) => {
    const payload = data as any;
    const { data: res } = await adminApi.getProblemById(payload.id);
    return res;
  });

export const adminDeleteProblem = createServerFn({ method: "POST" })
  .inputValidator((d: z.infer<typeof IdInput>) => IdInput.parse(d))
  .handler(async ({ data }) => {
    const { data: res } = await adminApi.deleteProblem(data.id);
    return res;
  });

export const adminListAllCategories = createServerFn({ method: "GET" }).handler(async () => {
  const { data } = await adminApi.getCategories();
  return {
    aptitudeCategories: data?.aptitudeCategories ?? [],
    aptitudeTopics: data?.aptitudeTopics ?? [],
    dsaTopics: data?.dsaTopics ?? [],
  };
});

export const adminUpsertAptitudeCategory = createServerFn({ method: "POST" })
  .handler(async ({ data }) => {
    const { data: res } = await adminApi.createAptitudeCategory(data as any);
    return res;
  });

export const adminDeleteAptitudeCategory = createServerFn({ method: "POST" })
  .inputValidator((d: z.infer<typeof IdInput>) => IdInput.parse(d))
  .handler(async ({ data }) => {
    const { data: res } = await adminApi.deleteAptitudeCategory(data.id);
    return res;
  });

export const adminUpsertAptitudeTopic = createServerFn({ method: "POST" })
  .handler(async ({ data }) => {
    const { data: res } = await adminApi.createAptitudeTopic(data as any);
    return res;
  });

export const adminDeleteAptitudeTopic = createServerFn({ method: "POST" })
  .inputValidator((d: z.infer<typeof IdInput>) => IdInput.parse(d))
  .handler(async ({ data }) => {
    const { data: res } = await adminApi.deleteAptitudeTopic(data.id);
    return res;
  });

export const adminUpsertDsaTopic = createServerFn({ method: "POST" })
  .handler(async ({ data }) => {
    const { data: res } = await adminApi.createDsaTopic(data as any);
    return res;
  });

export const adminDeleteDsaTopic = createServerFn({ method: "POST" })
  .inputValidator((d: z.infer<typeof IdInput>) => IdInput.parse(d))
  .handler(async ({ data }) => {
    const { data: res } = await adminApi.deleteDsaTopic(data.id);
    return res;
  });

export const adminListUsers = createServerFn({ method: "GET" }).handler(async () => {
  const { data } = await adminApi.getUsers();
  return { users: data ?? [] };
});

export const adminToggleAdminRole = createServerFn({ method: "POST" })
  .handler(async ({ data }) => {
    const payload = data as any;
    const { data: res } = await adminApi.toggleAdminRole(payload.userId, payload.makeAdmin);
    return res;
  });

export const adminGrantSubscription = createServerFn({ method: "POST" })
  .handler(async ({ data }) => {
    const payload = data as any;
    const { data: res } = await adminApi.grantSubscription(payload.userId);
    return res;
  });

export const adminRevokeSubscription = createServerFn({ method: "POST" })
  .handler(async ({ data }) => {
    const payload = data as any;
    const { data: res } = await adminApi.revokeSubscription(payload.userId);
    return res;
  });

export const adminDashboardStats = createServerFn({ method: "GET" }).handler(async () => {
  const { data } = await adminApi.getDashboard();
  return data;
});

export const adminGetAIStats = createServerFn({ method: "GET" }).handler(async () => {
  const { data } = await adminApi.getAIStats();
  return data;
});
