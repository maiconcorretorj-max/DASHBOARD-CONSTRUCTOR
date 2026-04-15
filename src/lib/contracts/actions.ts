import { z } from "zod";

const widgetLayoutSchema = z.object({
  x: z.number().int().min(0),
  y: z.number().int().min(0),
  w: z.number().int().min(1),
  h: z.number().int().min(1),
});

const widgetSchema = z.object({
  id: z.string().min(2),
  type: z.enum([
    "kpi",
    "bar",
    "line",
    "area",
    "donut",
    "table",
    "ranking",
    "funnel",
    "progress",
    "percentage",
    "timeline",
  ]),
  title: z.string().min(2),
  description: z.string().optional(),
  metric: z.string().optional(),
  dimension: z.string().optional(),
  dataKey: z.string().optional(),
  layout: widgetLayoutSchema,
});

export const createDashboardActionSchema = z.object({
  action: z.literal("create_dashboard"),
  tenantId: z.string().uuid().or(z.literal("demo-tenant")),
  prompt: z.string().min(10),
  requestedTitle: z.string().optional(),
});

export const updateDashboardLayoutActionSchema = z.object({
  action: z.literal("update_dashboard_layout"),
  dashboardId: z.string().min(1),
  widgets: z.array(widgetSchema),
});

export const importDatasetActionSchema = z.object({
  action: z.literal("import_dataset"),
  dashboardId: z.string(),
  inputType: z.enum(["text", "form", "pasted_table", "csv", "excel"]),
  payload: z.string().min(1),
});

export const mapColumnsActionSchema = z.object({
  action: z.literal("map_columns"),
  dashboardId: z.string().min(1),
  mapping: z.array(
    z.object({
      source: z.string(),
      target: z.string(),
    }),
  ),
});

export const insertRecordsActionSchema = z.object({
  action: z.literal("insert_records"),
  dashboardId: z.string().min(1),
  rows: z.array(z.record(z.string(), z.unknown())).min(1),
  confirmed: z.boolean().refine((value) => value, {
    message: "insert_records requires explicit confirmation",
  }),
});

export const publishDraftActionSchema = z.object({
  action: z.literal("publish_draft"),
  dashboardId: z.string().min(1),
  version: z.number().int().min(1),
  confirmed: z.boolean().refine((value) => value, {
    message: "publish_draft requires explicit confirmation",
  }),
});

export const anyActionSchema = z.discriminatedUnion("action", [
  createDashboardActionSchema,
  updateDashboardLayoutActionSchema,
  importDatasetActionSchema,
  mapColumnsActionSchema,
  insertRecordsActionSchema,
  publishDraftActionSchema,
]);

export type AnyAction = z.infer<typeof anyActionSchema>;
