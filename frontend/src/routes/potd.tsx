import { createFileRoute, redirect } from "@tanstack/react-router";
import { requireAuthUser } from "@/lib/backendAuth";

export const Route = createFileRoute("/potd")({
  beforeLoad: async () => {
    const user = await requireAuthUser();
    if (!user) throw redirect({ to: "/auth", search: { redirect: "/dsa" } });
    throw redirect({ to: "/dsa" });
  },
  component: () => null,
});
