import { ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Shield,
  ListChecks,
  Code2,
  FileCheck2,
  FolderTree,
  Users,
  LogOut,
  ArrowLeftRight,
  Sparkles,
  Radio,
  Brain,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { RequireAuth } from "@/components/RequireAuth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const NAV = [
  { url: "/admin", label: "Dashboard", icon: Shield, exact: true },
  { url: "/admin/mcqs", label: "MCQs", icon: ListChecks },
  { url: "/admin/dsa", label: "DSA Problems", icon: Code2 },
  { url: "/admin/mocks", label: "Mock Tests", icon: FileCheck2 },
  { url: "/admin/categories", label: "Categories", icon: FolderTree },
  { url: "/admin/users", label: "Users", icon: Users },
  { url: "/admin/live-arena", label: "LIVE Arena", icon: Radio },
  { url: "/admin/ai", label: "AI Usage", icon: Brain },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (r) => r.location.pathname });
  const { user, profile, signOut, isAdmin } = useAuth();
  const navigate = useNavigate();

  const displayName = profile?.full_name || user?.email?.split("@")[0] || "Admin";
  const initials = displayName.split(" ").map((p) => p[0]).filter(Boolean).slice(0, 2).join("").toUpperCase() || "A";

  return (
    <RequireAuth>
      <div className="flex min-h-screen w-full bg-[radial-gradient(ellipse_at_top,_color-mix(in_oklab,var(--primary)_8%,transparent)_0%,transparent_60%)]">
        {/* Sidebar */}
        <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-border/60 bg-card/40 backdrop-blur-xl">
          <div className="flex items-center gap-2.5 border-b border-border/60 px-4 py-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-primary-glow shadow-glow">
              <Shield className="h-4 w-4 text-primary-foreground" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-semibold tracking-tight">Placely</span>
              <span className="text-[10px] uppercase tracking-[0.14em] text-primary">Admin Console</span>
            </div>
          </div>

          <nav className="flex-1 space-y-1 px-2 py-4">
            {NAV.map((n) => {
              const active = n.exact ? path === n.url : path.startsWith(n.url);
              return (
                <Link
                  key={n.url}
                  to={n.url}
                  className={`group flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-all ${
                    active
                      ? "bg-gradient-to-r from-primary/20 to-primary-glow/10 text-foreground shadow-glow border border-primary/20"
                      : "text-muted-foreground hover:bg-surface hover:text-foreground"
                  }`}
                >
                  <n.icon className={`h-4 w-4 ${active ? "text-primary" : ""}`} />
                  <span>{n.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-border/60 p-3">
            <div className="mb-3 rounded-xl border border-primary/20 bg-gradient-to-br from-primary/15 to-primary-glow/5 p-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                <span className="text-xs font-semibold">Admin Mode</span>
              </div>
              <p className="mt-1 text-[11px] leading-snug text-muted-foreground">
                You're managing the platform. Switch any time to see what users see.
              </p>
            </div>
            {isAdmin && (
              <button
                onClick={() => navigate({ to: "/" })}
                className="mb-2 flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-medium hover:border-primary/40 hover:bg-surface-elevated"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                Switch to User View
              </button>
            )}
            <button
              onClick={async () => { await signOut(); navigate({ to: "/auth", search: { redirect: "/" } as never }); }}
              className="flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs text-muted-foreground hover:text-destructive"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          </div>
        </aside>

        {/* Main */}
        <div className="flex min-h-screen flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border/60 bg-background/70 px-6 backdrop-blur-xl">
            <div className="flex items-center gap-2 text-xs">
              <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 font-semibold uppercase tracking-wider text-primary">
                Admin
              </span>
              <span className="text-muted-foreground">/</span>
              <span className="text-foreground">{NAV.find((n) => (n.exact ? path === n.url : path.startsWith(n.url)))?.label ?? "Dashboard"}</span>
            </div>
            <div className="ml-auto flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8 border border-border">
                  {profile?.avatar_url && <AvatarImage src={profile.avatar_url} alt={displayName} />}
                  <AvatarFallback className="bg-gradient-primary text-[10px] font-semibold text-primary-foreground">{initials}</AvatarFallback>
                </Avatar>
                <div className="hidden flex-col leading-tight md:flex">
                  <span className="text-xs font-medium">{displayName}</span>
                  <span className="text-[10px] text-muted-foreground">{user?.email}</span>
                </div>
              </div>
            </div>
          </header>
          <main className="flex-1 animate-fade-in">{children}</main>
        </div>
      </div>
    </RequireAuth>
  );
}
