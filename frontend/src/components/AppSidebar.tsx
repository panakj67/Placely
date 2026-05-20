import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  ListChecks,
  Brain,
  FileCheck2,
  Radio,
  Bot,
  User,
  Sparkles,
  Trophy,
  Shield,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useAuth } from "@/contexts/AuthContext";

const items = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "DSA Sheet", url: "/dsa", icon: ListChecks },
  { title: "Aptitude", url: "/aptitude", icon: Brain },
  { title: "Mock Tests", url: "/mock", icon: FileCheck2 },
  { title: "LIVE Arena", url: "/live-arena", icon: Radio },
  { title: "Leaderboard", url: "/leaderboard", icon: Trophy },
  { title: "AI Mentor", url: "/mentor", icon: Bot },
  { title: "Profile", url: "/profile", icon: User },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const currentPath = useRouterState({ select: (r) => r.location.pathname });
  const { isAdmin, profile } = useAuth();
  const isActive = (path: string) =>
    path === "/" ? currentPath === "/" : currentPath.startsWith(path);
  const navItems = isAdmin ? [...items, { title: "Admin", url: "/admin", icon: Shield }] : items;

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="px-3 py-4">
        <Link to="/" className="flex items-center gap-2.5 px-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-primary shadow-glow">
            <Sparkles className="h-4 w-4 text-primary-foreground" />
          </div>
          {!collapsed && (
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-semibold tracking-tight">Placely</span>
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Placement OS
              </span>
            </div>
          )}
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] uppercase tracking-wider">
            Workspace
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const active = isActive(item.url);
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      className="group h-9 rounded-md transition-colors data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground"
                    >
                      <Link to={item.url} className="flex items-center gap-2.5">
                        <item.icon
                          className={`h-4 w-4 shrink-0 transition-colors ${
                            active ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                          }`}
                        />
                        {!collapsed && <span className="text-sm">{item.title}</span>}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {!collapsed && !profile?.is_premium && (
        <SidebarFooter className="p-3">
          <div className="rounded-xl border border-sidebar-border bg-gradient-to-br from-primary/15 to-primary-glow/10 p-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs font-medium">Upgrade to Pro</span>
            </div>
            <p className="mt-1 text-[11px] leading-snug text-muted-foreground">
              Unlock AI mentor, full mock tests & analytics.
            </p>
            <button className="mt-2 w-full rounded-md bg-gradient-primary px-2.5 py-1.5 text-xs font-medium text-primary-foreground shadow-glow transition-transform hover:scale-[1.02]">
              Upgrade
            </button>
          </div>
        </SidebarFooter>
      )}
    </Sidebar>
  );
}
