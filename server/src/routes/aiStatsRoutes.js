import express from "express";
import { getAIStats } from "../../openai.js";

const router = express.Router();

// Admin-only route guard placeholder: replace with real admin middleware if available
function requireAdmin(req, res, next) {
  // If you have existing admin checks, use them. For now, assume authenticated admin.
  if (req.user && req.user.roles && req.user.roles.includes("admin")) return next();
  return res.status(403).json({ error: "forbidden" });
}

router.get("/ai-stats", requireAdmin, (req, res) => {
  try {
    const stats = getAIStats();
    const provider = (process.env.AI_PROVIDER || "owl").toLowerCase();
    res.json({ provider, stats });
  } catch (err) {
    console.error("/admin/ai-stats error", err);
    res.status(500).json({ error: "failed to fetch ai stats" });
  }
});

export default router;
