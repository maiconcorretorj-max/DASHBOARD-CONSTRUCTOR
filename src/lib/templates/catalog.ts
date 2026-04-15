import type { DashboardDomain, WidgetSpec } from "@/types/dashboard";
import { uid } from "@/lib/utils";

export interface DashboardTemplate {
  id: string;
  name: string;
  domain: DashboardDomain;
  tags: string[];
  requiredFields: string[];
  widgets: Omit<WidgetSpec, "id">[];
}

const baseLayout: Omit<WidgetSpec, "id">[] = [
  {
    type: "kpi",
    title: "Receita do periodo",
    metric: "valor_total",
    layout: { x: 0, y: 0, w: 3, h: 2 },
  },
  {
    type: "kpi",
    title: "Conversao",
    metric: "taxa_conversao",
    layout: { x: 3, y: 0, w: 3, h: 2 },
  },
  {
    type: "bar",
    title: "Performance mensal",
    metric: "valor_total",
    dimension: "mes",
    layout: { x: 0, y: 2, w: 6, h: 4 },
  },
  {
    type: "table",
    title: "Detalhamento",
    layout: { x: 6, y: 0, w: 6, h: 6 },
  },
];

const makeTemplate = (
  id: string,
  name: string,
  domain: DashboardDomain,
  tags: string[],
  requiredFields: string[],
): DashboardTemplate => ({
  id,
  name,
  domain,
  tags,
  requiredFields,
  widgets: baseLayout,
});

export const templateCatalog: DashboardTemplate[] = [
  makeTemplate("sales-funnel", "Funil de vendas", "sales", ["vendas", "funil"], ["lead_id", "etapa", "valor", "data"]),
  makeTemplate("sales-broker-performance", "Performance por corretor", "sales", ["corretor", "meta"], ["corretor", "vendas", "meta", "data"]),
  makeTemplate("sales-lead-origin", "Origem de leads", "sales", ["lead", "origem"], ["origem", "quantidade", "data"]),
  makeTemplate("sales-stage-conversion", "Conversao por etapa", "sales", ["conversao", "pipeline"], ["etapa", "entrada", "saida"]),
  makeTemplate("sales-monthly-comparison", "Comparativo mensal de vendas", "sales", ["mensal", "comparativo"], ["mes", "valor_total", "quantidade"]),
  makeTemplate("sales-team-goals", "Metas por equipe", "sales", ["meta", "equipe"], ["equipe", "meta", "realizado"]),
  makeTemplate("sales-ranking", "Ranking de desempenho", "sales", ["ranking", "desempenho"], ["nome", "pontuacao", "periodo"]),
  makeTemplate("real-estate-shift", "Dashboard de plantao", "real-estate", ["plantao", "imobiliario"], ["corretor", "leads", "visitas", "data"]),
  makeTemplate("real-estate-development", "Dashboard de empreendimento", "real-estate", ["empreendimento"], ["empreendimento", "unidades", "vendidas", "estoque"]),
  makeTemplate("real-estate-visits", "Dashboard de visitas", "real-estate", ["visitas", "tour"], ["cliente", "imovel", "status", "data"]),
  makeTemplate("real-estate-proposals", "Dashboard de propostas", "real-estate", ["propostas"], ["proposta", "valor", "status", "data"]),
  makeTemplate("real-estate-closures", "Dashboard de fechamento", "real-estate", ["fechamento", "venda"], ["fechamento", "valor", "corretor", "data"]),
  makeTemplate("real-estate-broker-portfolio", "Carteira de corretores", "real-estate", ["carteira", "corretores"], ["corretor", "clientes", "propostas", "conversao"]),
  makeTemplate("real-estate-executive", "Executivo imobiliario", "real-estate", ["executivo", "c-level"], ["receita", "propostas", "visitas", "periodo"]),
  makeTemplate("finance-in-out", "Entradas e saidas", "finance", ["financeiro", "caixa"], ["tipo", "valor", "categoria", "data"]),
  makeTemplate("finance-cashflow", "Fluxo de caixa mensal", "finance", ["fluxo", "mensal"], ["mes", "entradas", "saidas", "saldo"]),
  makeTemplate("finance-result-period", "Resultado por periodo", "finance", ["resultado"], ["periodo", "receita", "despesa", "lucro"]),
  makeTemplate("finance-receivables", "Recebimentos e inadimplencia", "finance", ["recebimentos", "inadimplencia"], ["cliente", "valor", "vencimento", "status"]),
  makeTemplate("finance-executive", "Executivo financeiro", "finance", ["executivo", "financeiro"], ["receita", "despesa", "margem", "periodo"]),
  makeTemplate("management-executive", "Executivo geral", "management", ["gestao", "executivo"], ["kpi", "meta", "realizado", "periodo"]),
  makeTemplate("management-operations", "Operacional resumido", "management", ["operacional"], ["processo", "volume", "sla", "periodo"]),
];

export function cloneTemplateWidgets(templateId: string): WidgetSpec[] {
  const template = templateCatalog.find((item) => item.id === templateId) ?? templateCatalog[0];
  return template.widgets.map((widget) => ({ ...widget, id: uid("widget") }));
}

export function pickTemplateByPrompt(prompt: string): DashboardTemplate {
  const low = prompt.toLowerCase();
  const scored = templateCatalog
    .map((template) => {
      const score = template.tags.reduce((total, tag) => (low.includes(tag) ? total + 2 : total), 0);
      const nameScore = low.includes(template.name.toLowerCase()) ? 3 : 0;
      return { template, score: score + nameScore };
    })
    .sort((a, b) => b.score - a.score);

  return scored[0].template;
}
