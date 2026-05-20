import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAuthUser } from "@/lib/backendAuth";

export const Route = createFileRoute("/admin")({
  beforeLoad: async () => {
    const user = await requireAuthUser();
    if (!user) throw redirect({ to: "/auth", search: { redirect: "/admin" } });
    const isAdmin = (user.roles ?? []).includes("admin");
    if (!isAdmin) throw redirect({ to: "/" });
  },
  component: () => (
    <AdminShell>
      <div className="mx-auto w-full max-w-7xl px-6 py-6">
        <Outlet />
      </div>
    </AdminShell>
  ),
});

