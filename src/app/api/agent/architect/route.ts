import { NextResponse } from "next/server";
import { createDashboardActionSchema } from "@/lib/contracts/actions";
import { createDraftFromProposal, proposeDashboard } from "@/lib/agents/dashboard-architect";

export async function POST(request: Request) {
  const payload = await request.json();
  const parsed = createDashboardActionSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const proposal = proposeDashboard(parsed.data);
  const draft = createDraftFromProposal({
    tenantId: parsed.data.tenantId,
    prompt: parsed.data.prompt,
    proposal,
    requestedTitle: parsed.data.requestedTitle,
  });

  return NextResponse.json({ proposal, draft });
}
