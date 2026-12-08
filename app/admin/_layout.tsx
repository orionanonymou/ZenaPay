import { Redirect, Slot, usePathname } from "expo-router";

import { AdminLoading, AdminShell } from "@/components/admin/admin-shell";
import { trpc } from "@/lib/trpc";

export default function AdminLayout() {
  const pathname = usePathname();
  const isPublicRoute = pathname.endsWith("/admin/login") || pathname.endsWith("/admin/2fa");
  const session = trpc.adminAuth.me.useQuery(undefined, { enabled: !isPublicRoute, staleTime: 30_000 });

  if (isPublicRoute) {
    return <Slot />;
  }

  if (session.isLoading) {
    return <AdminLoading />;
  }

  const user = session.data;
  const isAdmin = user?.role === "admin";

  if (!isAdmin) {
    return <Redirect href={"/admin/login" as never} />;
  }

  return <AdminShell><Slot /></AdminShell>;
}
