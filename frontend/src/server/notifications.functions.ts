import { createServerFn } from "@/lib/reactStartShim";
import { notificationsApi } from "@/api/notificationsApi";

export type NotificationItem = {
  id: string;
  kind: string;
  title: string;
  message: string;
  points: number;
  targetType: string | null;
  targetId: string | null;
  createdAt: string;
};

export const getUnreadNotifications = createServerFn({ method: "GET" }).handler(async () => {
  const { data } = await notificationsApi.listUnread();
  const notifications = Array.isArray(data?.notifications) ? data.notifications : [];

  return {
    unreadCount: Number(data?.unreadCount ?? notifications.length ?? 0),
    notifications: notifications.map((item: any) => ({
      id: String(item?.id ?? item?._id ?? ""),
      kind: String(item?.kind ?? "info"),
      title: String(item?.title ?? "Notification"),
      message: String(item?.message ?? ""),
      points: Number(item?.points ?? 0),
      targetType: item?.targetType ?? null,
      targetId: item?.targetId ?? null,
      createdAt: String(item?.createdAt ?? new Date().toISOString()),
    })) as NotificationItem[],
  };
});

export const markNotificationRead = createServerFn({ method: "POST" })
  .handler(async ({ data }: { data: { id: string } }) => {
    if (!data?.id) return { ok: true };
    const { data: res } = await notificationsApi.markRead(data.id);
    return res ?? { ok: true };
  });

export const markAllNotificationsRead = createServerFn({ method: "POST" }).handler(async () => {
  const { data } = await notificationsApi.markAllRead();
  return data ?? { ok: true };
});