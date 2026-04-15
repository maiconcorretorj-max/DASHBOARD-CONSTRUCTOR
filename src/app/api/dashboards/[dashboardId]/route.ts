import { NextResponse } from "next/server";
import { getDashboardById } from "@/lib/server/dashboard-repository";

export async function GET(
  _request: Request,
  context: { params: Promise<{ dashboardId: string }> },
) {
  const { dashboardId } = await context.params;

  try {
    const dashboard = await getDashboardById(dashboardId);
    if (!dashboard) {
      return NextResponse.json({ error: "Dashboard nao encontrado" }, { status: 404 });
    }
    return NextResponse.json({ dashboard });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
