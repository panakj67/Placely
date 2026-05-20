import { User } from "../models/User.js";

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
