export type UserRole = "owner" | "admin" | "editor" | "viewer";

export type WidgetType =
  | "kpi"
  | "bar"
  | "line"
  | "area"
  | "donut"
  | "table"
  | "ranking"
  | "funnel"
  | "progress"
  | "percentage"
  | "timeline";

export type DashboardStatus = "draft" | "published";

export type DashboardDomain = "sales" | "real-estate" | "finance" | "management";

export interface WidgetSpec {
  id: string;
  type: WidgetType;
  title: string;
  description?: string;
  metric?: string;
  dimension?: string;
  dataKey?: string;
  layout: {
    x: number;
    y: number;
    w: number;
    h: number;
  };
}

export interface DashboardDraft {
  id: string;
  tenantId: string;
  templateId: string;
  title: string;
  description: string;
  domain: DashboardDomain;
  version: number;
  status: DashboardStatus;
  widgets: WidgetSpec[];
  filters: Array<{ id: string; label: string; field: string }>;
  requiredFields: string[];
  datasetRows: Record<string, unknown>[];
  createdAt: string;
  updatedAt: string;
}

export interface AgentProposal {
  summary: string;
  templateId: string;
  confidence: number;
  assumptions: string[];
  requiredFields: string[];
  widgets: WidgetSpec[];
}

export interface ImportPreview {
  detectedColumns: string[];
  mappedColumns: Array<{ source: string; target: string }>;
  sampleRows: Record<string, unknown>[];
  warnings: string[];
  totalRows: number;
}
