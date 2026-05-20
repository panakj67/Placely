import { verifyAccessToken } from "../config/tokens.js";
import { User } from "../models/User.js";
import { UserRole } from "../models/UserRole.js";

export async function requireAuth(req, res, next) {
  try {
    const auth = req.headers.authorization || "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;
    if (!token) return res.status(401).json({ message: "Unauthorized" });

    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub).lean();
    if (!user) return res.status(401).json({ message: "Unauthorized" });

    const roleRows = await UserRole.find({ userId: user._id }).lean();
    const roles = roleRows.length ? roleRows.map((r) => r.role) : ["user"];

    req.user = {
      id: user._id.toString(),
      email: user.email,
      roles,
      fullName: user.fullName || null
    };
    next();
  } catch {
    return res.status(401).json({ message: "Unauthorized" });
  }
}

export function requireAdmin(req, res, next) {
  if (!req.user?.roles?.includes("admin")) {
    return res.status(403).json({ message: "Forbidden" });
  }
  next();
}
