import { createServerFn } from "@/lib/reactStartShim";
import { z } from "zod";
import { leaderboardApi } from "@/api/leaderboardApi";
import { problemsApi } from "@/api/problemsApi";
import { aptitudeApi } from "@/api/aptitudeApi";
import { mockApi } from "@/api/mockApi";
import { profileApi } from "@/api/profileApi";

export type LeaderRow = {
  user_id: string;
  full_name: string | null;
  avatar_url: string | null;
  points: number;
  mcq_correct: number;
  dsa_solved: number;
  rank: number;
};

const PeriodInput = z.object({ period: z.enum(["all", "week", "month"]).default("all") });

export const getLeaderboard = createServerFn({ method: "POST" })
  .inputValidator((d: z.infer<typeof PeriodInput>) => PeriodInput.parse(d))
  .handler(async ({ data }) => {
    const { data: resp } = await leaderboardApi.getLeaderboard({ period: data.period });
    const normalizeRow = (row: any): LeaderRow => ({
      user_id: String(row?.user_id ?? row?.userId ?? ""),
      full_name: row?.full_name ?? row?.fullName ?? null,
      avatar_url: row?.avatar_url ?? row?.avatarUrl ?? null,
      points: Number(row?.points ?? 0),
      mcq_correct: Number(row?.mcq_correct ?? row?.mcqCorrect ?? 0),
      dsa_solved: Number(row?.dsa_solved ?? row?.dsaSolved ?? 0),
      rank: Number(row?.rank ?? 0),
    });

    const rows = Array.isArray(resp?.rows) ? resp.rows.map(normalizeRow) : [];
    const me = resp?.me ? normalizeRow(resp.me) : null;

    return {
      rows,
      me,
    };
  });

export const getUserStats = createServerFn({ method: "GET" })
  .handler(async () => {
    const [
      { data: dsaStats },
      { data: aptitudeStats },
      { data: mockList },
      { data: lbResp },
      { data: problems },
      { data: dailyGoals },
    ] = await Promise.all([
      problemsApi.getDashboardStats(),
      aptitudeApi.getStats(),
      mockApi.getAll(),
      leaderboardApi.getLeaderboard({ period: "all" }),
      problemsApi.getAll(),
      profileApi.getDailyGoals(),
    ]);

    const points = lbResp?.me?.points ?? 0;
    const problemList = Array.isArray(problems) ? problems : (problems?.problems ?? []);
    const totalProblems = dsaStats?.total ?? dsaStats?.totalProblems ?? problemList.length ?? 0;
    const solvedCount = dsaStats?.solved ?? dsaStats?.solvedCount ?? problemList.filter((p: any) => p?.status === "solved").length;
    const currentStreak = dsaStats?.currentStreak ?? 0;
    const longestStreak = dsaStats?.longestStreak ?? 0;
    const mcqTotal = aptitudeStats?.total ?? 0;
    const mcqCorrect = aptitudeStats?.correct ?? 0;
    const mcqAccuracy = aptitudeStats?.accuracy ?? 0;

    const tests = Array.isArray(mockList) ? mockList : (mockList?.tests ?? []);
    const mockAttempts = tests.reduce((s: number, t: any) => s + (t.userAttempts ?? 0), 0);
    const mockBestPct = tests.reduce((m: number, t: any) => Math.max(m, t.bestPct ?? 0), 0);
    const dsaTopicsMap = new Map<string, { topic: string; total: number; solved: number }>();
    for (const p of problemList as any[]) {
      const topic = String(p?.topic ?? "General");
      if (!dsaTopicsMap.has(topic)) dsaTopicsMap.set(topic, { topic, total: 0, solved: 0 });
      const row = dsaTopicsMap.get(topic)!;
      row.total += 1;
      if (p?.status === "solved") row.solved += 1;
    }
    const dsaTopics = Array.from(dsaTopicsMap.values());

    return {
      points,
      totalProblems,
      solvedCount,
      currentStreak,
      longestStreak,
      mcqTotal,
      mcqCorrect,
      mcqAccuracy,
      mockAttempts,
      mockBestPct,
      dsaTopics,
      recentSubmissions: dsaStats?.recentSubmissions ?? [],
      dailyGoals: dailyGoals ?? null,
    };
  });
