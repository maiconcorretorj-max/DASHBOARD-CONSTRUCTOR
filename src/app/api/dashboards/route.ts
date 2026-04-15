import { NextResponse } from "next/server";
import { z } from "zod";
import { createDashboardDraft, listDashboards } from "@/lib/server/dashboard-repository";

const widgetSchema = z.object({
  id: z.string().min(2),
  type: z.enum(["kpi", "bar", "line", "area", "donut", "table", "ranking", "funnel", "progress", "percentage", "timeline"]),
  title: z.string().min(2),
  description: z.string().optional(),
  metric: z.string().optional(),
  dimension: z.string().optional(),
  dataKey: z.string().optional(),
  layout: z.object({
    x: z.number().int().min(0),
    y: z.number().int().min(0),
    w: z.number().int().min(1),
    h: z.number().int().min(1),
  }),
});

const draftSchema = z.object({
  id: z.string(),
  tenantId: z.string(),
  templateId: z.string(),
  title: z.string().min(2),
  description: z.string().min(2),
  domain: z.enum(["sales", "real-estate", "finance", "management"]),
  version: z.number().int().min(1),
  status: z.enum(["draft", "published"]),
  widgets: z.array(widgetSchema),
  filters: z.array(z.object({ id: z.string(), label: z.string(), field: z.string() })),
  requiredFields: z.array(z.string()),
  datasetRows: z.array(z.record(z.string(), z.unknown())),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const confirmDraftSchema = z.object({
  confirmed: z.literal(true),
  draft: draftSchema,
});

export async function GET() {
  try {
    const dashboards = await listDashboards();
    return NextResponse.json({ dashboards });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const payload = await request.json();
  const parsed = confirmDraftSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const draft = await createDashboardDraft({
      title: parsed.data.draft.title,
      description: parsed.data.draft.description,
      templateId: parsed.data.draft.templateId,
      domain: parsed.data.draft.domain,
      widgets: parsed.data.draft.widgets,
      filters: parsed.data.draft.filters,
      requiredFields: parsed.data.draft.requiredFields,
    });

    return NextResponse.json({ dashboard: draft });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
