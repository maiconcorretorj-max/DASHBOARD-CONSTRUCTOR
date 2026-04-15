import { NextResponse } from "next/server";
import { publishDraftActionSchema } from "@/lib/contracts/actions";
import { publishDashboard } from "@/lib/server/dashboard-repository";

export async function POST(
  request: Request,
  context: { params: Promise<{ dashboardId: string }> },
) {
  const { dashboardId } = await context.params;
  const payload = await request.json();
  const parsed = publishDraftActionSchema.safeParse({ ...payload, dashboardId });

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const dashboard = await publishDashboard(dashboardId);
    return NextResponse.json({ dashboard });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
