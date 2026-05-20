import { Bell, Search, Check, Clock3, Sparkles, Loader2, Crown } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "@tanstack/react-router";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useServerFn } from "@/lib/reactStartShim";
import { getUserStats } from "@/server/stats.functions";
import { getUnreadNotifications, markAllNotificationsRead, markNotificationRead } from "@/server/notifications.functions";

type LiveNotification = {
  id: string;
  kind: string;
  title: string;
  message: string;
  points: number;
  targetType: string | null;
  targetId: string | null;
  createdAt: string;
};

export function TopBar() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const fetchStats = useServerFn(getUserStats);
  const fetchNotifications = useServerFn(getUnreadNotifications);
  const markOneRead = useServerFn(markNotificationRead);
  const markAllRead = useServerFn(markAllNotificationsRead);
  const [query, setQuery] = useState("");
  const [stats, setStats] = useState<{ currentStreak: number; points: number } | null>(null);
  const [notifications, setNotifications] = useState<LiveNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loadingFeed, setLoadingFeed] = useState(true);
  const displayName = profile?.full_name || user?.email?.split("@")[0] || "User";
  const email = user?.email || "";
  const initials = displayName
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase() || "U";

  const handleSignOut = async () => {
    await signOut();
    navigate({ to: "/auth", search: { redirect: "/" } as never });
  };

  const loadLiveData = async () => {
    const [statsRes, notificationsRes] = await Promise.allSettled([fetchStats(), fetchNotifications()]);

    if (statsRes.status === "fulfilled") {
      setStats({
        currentStreak: Number(statsRes.value?.currentStreak ?? 0),
        points: Number(statsRes.value?.points ?? 0),
      });
    }

    if (notificationsRes.status === "fulfilled") {
      setUnreadCount(Number(notificationsRes.value?.unreadCount ?? 0));
      setNotifications((notificationsRes.value?.notifications ?? []) as LiveNotification[]);
    }
    setLoadingFeed(false);
  };

  useEffect(() => {
    let alive = true;
    const refresh = async () => {
      if (!alive) return;
      await loadLiveData();
    };

    refresh();
    const interval = window.setInterval(refresh, 30000);
    const onFocus = () => refresh();
    window.addEventListener("focus", onFocus);

    return () => {
      alive = false;
      window.clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [fetchNotifications, fetchStats]);

  const topNotifications = useMemo(() => notifications.slice(0, 5), [notifications]);

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    navigate({ to: "/dsa", search: { q: trimmed } as never });
  };

  const handleMarkAllRead = async () => {
    await markAllRead();
    setUnreadCount(0);
    setNotifications([]);
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border/60 bg-background/70 px-4 backdrop-blur-xl">
      <SidebarTrigger className="text-muted-foreground hover:text-foreground" />
      <div className="hidden h-5 w-px bg-border md:block" />

      <form onSubmit={handleSearchSubmit} className="relative hidden max-w-xl flex-1 md:flex">
        <div className="absolute inset-0 rounded-xl bg-linear-to-r from-primary/10 via-transparent to-warning/10 blur-xl" />
        <div className="relative flex h-10 w-full items-center overflow-hidden rounded-xl border border-border/70 bg-surface/90 shadow-card">
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search the DSA question bank…"
            className="h-full w-full bg-transparent pl-9 pr-24 text-sm placeholder:text-muted-foreground focus:outline-none"
          />
          <button
            type="submit"
            className="absolute right-1.5 rounded-lg bg-gradient-primary px-3 py-1.5 text-[11px] font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-[1.01]"
          >
            Search
          </button>
        </div>
      </form>

      <div className="ml-auto flex items-center gap-2">
        <div className="hidden items-center gap-2 rounded-full border border-warning/20 bg-linear-to-r from-warning/15 via-warning/10 to-transparent px-3 py-1.5 text-xs sm:flex">
          <span className="font-semibold text-foreground">{stats?.currentStreak ?? 0}d</span>
          <span className="text-muted-foreground">day streak</span>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-muted-foreground shadow-card transition-colors hover:border-primary/40 hover:text-foreground">
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full border-2 border-background bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-88 border-border/70 bg-background/95 p-0 shadow-2xl backdrop-blur-xl">
            <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
              <div>
                <div className="text-sm font-semibold">Notifications</div>
                <div className="text-xs text-muted-foreground">Unread rewards and activity</div>
              </div>
              <button
                onClick={handleMarkAllRead}
                className="rounded-md border border-border bg-surface px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                Mark all read
              </button>
            </div>

            <div className="max-h-88 overflow-y-auto p-2">
              {loadingFeed && <div className="flex items-center gap-2 px-3 py-6 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Loading alerts…</div>}
              {!loadingFeed && topNotifications.length === 0 && (
                <div className="rounded-2xl border border-dashed border-border/80 bg-surface/40 px-4 py-8 text-center">
                  <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <p className="text-sm font-medium">All caught up</p>
                  <p className="mt-1 text-xs text-muted-foreground">New rewards will show here when you solve problems.</p>
                </div>
              )}

              {topNotifications.map((item) => (
                <div key={item.id} className="group mb-2 rounded-2xl border border-border/70 bg-surface/70 p-3 shadow-sm transition-transform hover:-translate-y-0.5 hover:border-primary/30">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-primary/20 to-warning/10 text-primary">
                      {item.kind === "dsa_solved" ? <Check className="h-4 w-4" /> : <Clock3 className="h-4 w-4" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-3">
                        <p className="truncate text-sm font-semibold text-foreground">{item.title}</p>
                        <span className="rounded-full border border-success/20 bg-success/10 px-2 py-0.5 text-[10px] font-semibold text-success">
                          +{item.points} pts
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-5 text-muted-foreground">{item.message}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <button
                          onClick={async () => {
                            await markOneRead({ data: { id: item.id } });
                            setNotifications((current) => current.filter((n) => n.id !== item.id));
                            setUnreadCount((current) => Math.max(0, current - 1));
                          }}
                          className="text-[11px] font-medium text-primary transition-colors hover:text-primary/80"
                        >
                          Mark read
                        </button>
                        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                          {new Date(item.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger className="outline-none">
            <Avatar className="h-9 w-9 border border-border">
              {profile?.avatar_url && <AvatarImage src={profile.avatar_url} alt={displayName} />}
              <AvatarFallback className="bg-gradient-primary text-xs font-semibold text-primary-foreground">
                {initials}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="flex flex-col">
                <span className="text-sm font-medium">{displayName}</span>
                <span className="text-xs font-normal text-muted-foreground">{email}</span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => navigate({ to: "/profile" })}>Profile</DropdownMenuItem>
            {!profile?.is_premium && (
              <DropdownMenuItem onClick={() => navigate({ to: "/upgrade" })} className="text-orange-600 font-medium">
                <Crown className="mr-2 h-4 w-4" />
                Upgrade to Premium
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleSignOut}>Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
