import { z } from "zod";
import { cloneTemplateWidgets, pickTemplateByPrompt } from "@/lib/templates/catalog";
import type { AgentProposal, DashboardDraft } from "@/types/dashboard";
import { toSlug, uid } from "@/lib/utils";

const architectRequestSchema = z.object({
  tenantId: z.string().min(1),
  prompt: z.string().min(10),
  requestedTitle: z.string().optional(),
});

export function proposeDashboard(input: unknown): AgentProposal {
  const parsed = architectRequestSchema.parse(input);
  const template = pickTemplateByPrompt(parsed.prompt);
  const widgets = cloneTemplateWidgets(template.id);

  return {
    summary: `Proposta baseada no template ${template.name}, com foco em leitura executiva e alimentacao por chat.`,
    templateId: template.id,
    confidence: 0.84,
    assumptions: [
      "O dashboard sera consumido por decisores nao tecnicos.",
      "Dados serao atualizados semanalmente ou diariamente.",
      "Versao inicial deve priorizar KPIs e comparativos temporais.",
    ],
    requiredFields: template.requiredFields,
    widgets,
  };
}

export function createDraftFromProposal(params: {
  tenantId: string;
  prompt: string;
  proposal: AgentProposal;
  requestedTitle?: string;
}): DashboardDraft {
  const title = params.requestedTitle?.trim() || `Dashboard ${toSlug(params.prompt).slice(0, 24)}`;
  const now = new Date().toISOString();
  return {
    id: uid("dash"),
    tenantId: params.tenantId,
    templateId: params.proposal.templateId,
    title,
    description: params.prompt,
    domain: detectDomain(params.proposal.templateId),
    version: 1,
    status: "draft",
    widgets: params.proposal.widgets,
    filters: [
      { id: uid("filter"), label: "Periodo", field: "periodo" },
      { id: uid("filter"), label: "Equipe", field: "equipe" },
    ],
    requiredFields: params.proposal.requiredFields,
    datasetRows: [],
    createdAt: now,
    updatedAt: now,
  };
}

function detectDomain(templateId: string): DashboardDraft["domain"] {
  if (templateId.startsWith("sales")) return "sales";
  if (templateId.startsWith("real-estate")) return "real-estate";
  if (templateId.startsWith("finance")) return "finance";
  return "management";
}
