import { User } from "../models/User.js";
import { Submission } from "../models/Submission.js";
import { McqAttempt } from "../models/McqAttempt.js";
import { MockTestAttempt } from "../models/MockTestAttempt.js";

function profileDto(user) {
  return {
    id: user._id.toString(),
    email: user.email,
    fullName: user.fullName || null,
    avatarUrl: user.avatarUrl || null,
    college: user.college || null,
    branch: user.branch || null,
    graduationYear: user.graduationYear || null,
    targetCompanies: user.targetCompanies || []
  };
}

export async function getMyProfile(req, res) {
  const user = await User.findById(req.user.id).lean();
  if (!user) return res.status(404).json({ message: "Profile not found" });
  return res.json(profileDto(user));
}

export async function updateMyProfile(req, res) {
  const allowed = ["fullName", "avatarUrl", "college", "branch", "graduationYear", "targetCompanies"];
  const updates = {};
  for (const key of allowed) {
    if (key in (req.body || {})) updates[key] = req.body[key];
  }

  const user = await User.findByIdAndUpdate(req.user.id, { $set: updates }, { new: true }).lean();
  if (!user) return res.status(404).json({ message: "Profile not found" });
  return res.json(profileDto(user));
}

export async function getProfileById(req, res) {
  const user = await User.findById(req.params.userId).lean();
  if (!user) return res.status(404).json({ message: "Profile not found" });
  return res.json(profileDto(user));
}

export async function updateProfileById(req, res) {
  const allowed = ["fullName", "avatarUrl", "college", "branch", "graduationYear", "targetCompanies", "roles"];
  const updates = {};
  for (const key of allowed) {
    if (key in (req.body || {})) updates[key] = req.body[key];
  }

  const user = await User.findByIdAndUpdate(req.params.userId, { $set: updates }, { new: true }).lean();
  if (!user) return res.status(404).json({ message: "Profile not found" });
  return res.json(profileDto(user));
}

export async function getMyDailyGoals(req, res) {
  const now = new Date();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);

  const [dsaSolvedToday, mcqAttemptsToday, mockTakenToday] = await Promise.all([
    Submission.countDocuments({
      userId: req.user.id,
      status: "accepted",
      createdAt: { $gte: start, $lte: end },
    }),
    McqAttempt.countDocuments({
      userId: req.user.id,
      createdAt: { $gte: start, $lte: end },
    }),
    MockTestAttempt.countDocuments({
      userId: req.user.id,
      completed: true,
      completedAt: { $gte: start, $lte: end },
    }),
  ]);

  const goals = [
    {
      id: "dsa_3",
      title: "Solve 3 DSA problems",
      current: dsaSolvedToday,
      target: 3,
      done: dsaSolvedToday >= 3,
    },
    {
      id: "mcq_5",
      title: "Attempt 5 MCQs",
      current: mcqAttemptsToday,
      target: 5,
      done: mcqAttemptsToday >= 5,
    },
    {
      id: "mock_1",
      title: "Take 1 mock test",
      current: mockTakenToday,
      target: 1,
      done: mockTakenToday >= 1,
    },
  ];

  return res.json({
    dateKey: start.toISOString().slice(0, 10),
    completedCount: goals.filter((g) => g.done).length,
    totalCount: goals.length,
    allCompleted: goals.every((g) => g.done),
    goals,
  });
}
