import { NextResponse } from "next/server";
import { z } from "zod";
import { insertRecordsActionSchema } from "@/lib/contracts/actions";
import { insertRecords } from "@/lib/server/dashboard-repository";

const schema = z.object({
  action: z.literal("insert_records"),
  inputType: z.enum(["text", "form", "pasted_table", "csv", "excel"]),
  payload: z.string().min(1),
  rows: z.array(z.record(z.string(), z.unknown())).min(1),
  confirmed: z.literal(true),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ dashboardId: string }> },
) {
  const { dashboardId } = await context.params;
  const payload = await request.json();

  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const actionValidation = insertRecordsActionSchema.safeParse({
    action: "insert_records",
    dashboardId,
    rows: parsed.data.rows,
    confirmed: parsed.data.confirmed,
  });

  if (!actionValidation.success) {
    return NextResponse.json({ error: actionValidation.error.flatten() }, { status: 400 });
  }

  try {
    const result = await insertRecords({
      dashboardId,
      sourceType: parsed.data.inputType,
      rawPayload: parsed.data.payload,
      rows: parsed.data.rows,
    });
    return NextResponse.json({ result });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
