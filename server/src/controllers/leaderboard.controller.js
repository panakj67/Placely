import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { McqAttempt } from "../models/McqAttempt.js";
import { UserProblemStatus } from "../models/UserProblemStatus.js";
import { DailyProblemAttempt } from "../models/DailyProblemAttempt.js";
import { User } from "../models/User.js";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  const period = req.query.period || "all";
  const since = period === "week" ? Date.now() - 7 * 86400000 : period === "month" ? Date.now() - 30 * 86400000 : null;

  const agg = new Map();
  const add = (uid, points = 0, mcq = 0, dsa = 0) => {
    if (!agg.has(uid)) agg.set(uid, { points: 0, mcqCorrect: 0, dsaSolved: 0 });
    const r = agg.get(uid);
    r.points += points;
    r.mcqCorrect += mcq;
    r.dsaSolved += dsa;
  };

  const mcqs = await McqAttempt.find({}).lean();
  for (const a of mcqs) {
    if (since && new Date(a.createdAt).getTime() < since) continue;
    add(String(a.userId), a.isCorrect ? 4 : -1, a.isCorrect ? 1 : 0, 0);
  }

  const statuses = await UserProblemStatus.find({ status: "solved" }).lean();
  for (const s of statuses) {
    const t = s.solvedAt || s.lastAttemptedAt;
    if (since && t && new Date(t).getTime() < since) continue;
    add(String(s.userId), 10, 0, 1);
  }

  const potd = await DailyProblemAttempt.find({ status: "solved" }).lean();
  for (const p of potd) {
    const t = p.solvedAt || p.attemptedAt;
    if (since && t && new Date(t).getTime() < since) continue;
    add(String(p.userId), 15, 0, 0);
  }

  const top = [...agg.entries()]
    .filter(([, v]) => v.points > 0)
    .sort((a, b) => b[1].points - a[1].points)
    .slice(0, 10);

  const userIds = top.map(([uid]) => uid);
  const users = await User.find({ _id: { $in: userIds } }).lean();
  const umap = new Map(users.map((u) => [String(u._id), u]));

  const rows = top.map(([uid, v], i) => ({
    userId: uid,
    fullName: umap.get(uid)?.fullName || null,
    avatarUrl: umap.get(uid)?.avatarUrl || null,
    points: v.points,
    mcqCorrect: v.mcqCorrect,
    dsaSolved: v.dsaSolved,
    rank: i + 1
  }));

  let me = rows.find((r) => r.userId === String(req.user.id));
  if (!me) {
    const mine = agg.get(String(req.user.id)) || { points: 0, mcqCorrect: 0, dsaSolved: 0 };
    const meUser = await User.findById(req.user.id).lean();
    me = { userId: req.user.id, fullName: meUser?.fullName || null, avatarUrl: meUser?.avatarUrl || null, points: mine.points, mcqCorrect: mine.mcqCorrect, dsaSolved: mine.dsaSolved, rank: 0 };
  }

  res.json({ rows, me });
});

export default router;
