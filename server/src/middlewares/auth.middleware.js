import { verifyAccessToken } from "../config/tokens.js";
import { User } from "../models/User.js";
import { UserRole } from "../models/UserRole.js";

export const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
    if (!token) return res.status(401).json({ message: "Unauthorized" });

    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub).lean();
    if (!user) return res.status(401).json({ message: "Unauthorized" });

    const roleRows = await UserRole.find({ userId: user._id }).lean();
    const roles = roleRows.length ? roleRows.map((row) => row.role) : ["user"];

    req.user = {
      id: String(user._id),
      email: user.email,
      fullName: user.fullName || null,
      roles,
    };

    return next();
  } catch {
    return res.status(401).json({ message: "Unauthorized" });
  }
};

export const requireAdmin = (req, res, next) => {
  if (!req.user?.roles?.includes("admin")) {
    return res.status(403).json({ message: "Forbidden" });
  }
  return next();
};
