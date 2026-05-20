import { Router } from "express";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { Notification } from "../models/Notification.js";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  const [notifications, unreadCount] = await Promise.all([
    Notification.find({ userId: req.user.id, isRead: false }).sort({ createdAt: -1 }).limit(10).lean(),
    Notification.countDocuments({ userId: req.user.id, isRead: false }),
  ]);

  res.json({
    unreadCount,
    notifications: notifications.map((item) => ({
      id: item._id,
      kind: item.kind,
      title: item.title,
      message: item.message,
      points: item.points,
      targetType: item.targetType,
      targetId: item.targetId,
      createdAt: item.createdAt,
    })),
  });
});

router.post("/:id/read", requireAuth, async (req, res) => {
  const row = await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    { $set: { isRead: true, readAt: new Date() } },
    { new: true }
  ).lean();

  if (!row) return res.status(404).json({ message: "Notification not found" });
  res.json({ ok: true });
});

router.post("/read-all", requireAuth, async (req, res) => {
  await Notification.updateMany(
    { userId: req.user.id, isRead: false },
    { $set: { isRead: true, readAt: new Date() } }
  );
  res.json({ ok: true });
});

export default router;