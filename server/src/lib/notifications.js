import { Notification } from "../models/Notification.js";

export async function createRewardNotification({ userId, kind, title, message, points = 0, targetType = null, targetId = null }) {
  return Notification.create({
    userId,
    kind,
    title,
    message,
    points,
    targetType,
    targetId,
    isRead: false,
    readAt: null,
  });
}