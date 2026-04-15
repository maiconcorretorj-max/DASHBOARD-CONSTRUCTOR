import { describe, expect, it } from "vitest";
import { proposeDashboard } from "@/lib/agents/dashboard-architect";

describe("dashboard architect", () => {
  it("picks a sales template for sales prompts", () => {
    const proposal = proposeDashboard({
      tenantId: "demo-tenant",
      prompt: "Quero um funil de vendas com metas por equipe e comparativo mensal",
    });

    expect(proposal.templateId.startsWith("sales")).toBe(true);
    expect(proposal.widgets.length).toBeGreaterThan(0);
  });
});
