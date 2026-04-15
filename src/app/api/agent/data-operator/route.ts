import { NextResponse } from "next/server";
import { importDatasetActionSchema } from "@/lib/contracts/actions";
import { generateImportPreview } from "@/lib/agents/data-operator";
import { getDashboardById } from "@/lib/server/dashboard-repository";

export async function POST(request: Request) {
  const payload = await request.json();
  const parsed = importDatasetActionSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const dashboard = await getDashboardById(parsed.data.dashboardId);
  const preview = generateImportPreview({
    inputType: parsed.data.inputType,
    payload: parsed.data.payload,
    requiredFields: dashboard?.requiredFields ?? [],
  });

  return NextResponse.json({ preview });
}
