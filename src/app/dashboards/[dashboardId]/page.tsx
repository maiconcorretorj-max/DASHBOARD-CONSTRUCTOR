import { DashboardRuntimeShell } from "@/components/dashboard/dashboard-runtime-shell";

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ dashboardId: string }>;
}) {
  const { dashboardId } = await params;
  return <DashboardRuntimeShell dashboardId={dashboardId} />;
}
