import { describe, expect, it } from "vitest";
import { createDashboardActionSchema, insertRecordsActionSchema } from "@/lib/contracts/actions";

describe("action contracts", () => {
  it("accepts create_dashboard action", () => {
    const result = createDashboardActionSchema.safeParse({
      action: "create_dashboard",
      tenantId: "demo-tenant",
      prompt: "Quero um dashboard de conversao por etapa com metas por corretor",
    });

    expect(result.success).toBe(true);
  });

  it("rejects insert without explicit confirmation", () => {
    const result = insertRecordsActionSchema.safeParse({
      action: "insert_records",
      dashboardId: "dash-1",
      rows: [{ valor: 10 }],
      confirmed: false,
    });

    expect(result.success).toBe(false);
  });
});
