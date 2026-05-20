import { ReactNode } from "react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { TopBar } from "./TopBar";
import { RequireAuth } from "./RequireAuth";

export function AppShell({ children, immersive = false }: { children: ReactNode; immersive?: boolean }) {
  return (
    <RequireAuth>
      {immersive ? (
        <main className="min-h-screen w-full">{children}</main>
      ) : (
        <SidebarProvider>
          <div className="flex min-h-screen w-full">
            <AppSidebar />
            <div className="flex min-h-screen flex-1 flex-col">
              <TopBar />
              <main className="flex-1 animate-fade-in">{children}</main>
            </div>
          </div>
        </SidebarProvider>
      )}
    </RequireAuth>
  );
}
