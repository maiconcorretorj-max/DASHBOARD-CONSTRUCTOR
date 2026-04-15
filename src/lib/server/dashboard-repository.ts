import type { DashboardDraft } from "@/types/dashboard";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const DEMO_TENANT_SLUG = "demo-tenant";
const DEMO_TENANT_NAME = "Demo Tenant";

type StoredDashboardSpec = Pick<DashboardDraft, "widgets" | "filters" | "requiredFields">;

export async function ensureDemoTenant() {
  const client = createSupabaseAdminClient();
  if (!client) throw new Error("Supabase nao configurado.");

  const existing = await client.from("tenants").select("id").eq("slug", DEMO_TENANT_SLUG).maybeSingle();
  if (existing.error) throw existing.error;
  if (existing.data?.id) return existing.data.id;

  const created = await client
    .from("tenants")
    .insert({ slug: DEMO_TENANT_SLUG, name: DEMO_TENANT_NAME })
    .select("id")
    .single();

  if (created.error) throw created.error;
  return created.data.id;
}

export async function createDashboardDraft(input: {
  title: string;
  description: string;
  templateId: string;
  domain: DashboardDraft["domain"];
  widgets: DashboardDraft["widgets"];
  filters: DashboardDraft["filters"];
  requiredFields: string[];
}) {
  const client = createSupabaseAdminClient();
  if (!client) throw new Error("Supabase nao configurado.");

  const tenantId = await ensureDemoTenant();

  const dashboardInsert = await client
    .from("dashboards")
    .insert({
      tenant_id: tenantId,
      title: input.title,
      description: input.description,
      status: "draft",
      current_version: 1,
    })
    .select("id, title, description, status, current_version, created_at, updated_at")
    .single();

  if (dashboardInsert.error) throw dashboardInsert.error;

  const spec: StoredDashboardSpec = {
    widgets: input.widgets,
    filters: input.filters,
    requiredFields: input.requiredFields,
  };

  const versionInsert = await client
    .from("dashboard_versions")
    .insert({
      tenant_id: tenantId,
      dashboard_id: dashboardInsert.data.id,
      version_number: 1,
      spec,
      is_published: false,
    })
    .select("id")
    .single();

  if (versionInsert.error) throw versionInsert.error;

  const datasetInsert = await client
    .from("datasets")
    .insert({
      tenant_id: tenantId,
      dashboard_id: dashboardInsert.data.id,
      name: `${input.title} - principal`,
    })
    .select("id")
    .single();

  if (datasetInsert.error) throw datasetInsert.error;

  return {
    id: dashboardInsert.data.id,
    tenantId,
    templateId: input.templateId,
    title: dashboardInsert.data.title,
    description: dashboardInsert.data.description ?? "",
    domain: input.domain,
    version: dashboardInsert.data.current_version,
    status: dashboardInsert.data.status as DashboardDraft["status"],
    widgets: input.widgets,
    filters: input.filters,
    requiredFields: input.requiredFields,
    datasetRows: [] as Record<string, unknown>[],
    createdAt: dashboardInsert.data.created_at,
    updatedAt: dashboardInsert.data.updated_at,
  } satisfies DashboardDraft;
}

export async function listDashboards() {
  const client = createSupabaseAdminClient();
  if (!client) throw new Error("Supabase nao configurado.");

  const tenantId = await ensureDemoTenant();
  const result = await client
    .from("dashboards")
    .select("id, title, status, current_version, description, created_at, updated_at")
    .eq("tenant_id", tenantId)
    .order("updated_at", { ascending: false });

  if (result.error) throw result.error;

  return result.data.map((item) => ({
    id: item.id,
    tenantId,
    templateId: "unknown",
    title: item.title,
    description: item.description ?? "",
    domain: "management" as const,
    version: item.current_version,
    status: item.status as DashboardDraft["status"],
    widgets: [],
    filters: [],
    requiredFields: [],
    datasetRows: [],
    createdAt: item.created_at,
    updatedAt: item.updated_at,
  }));
}

export async function getDashboardById(dashboardId: string) {
  const client = createSupabaseAdminClient();
  if (!client) throw new Error("Supabase nao configurado.");

  const tenantId = await ensureDemoTenant();
  const dashboardResult = await client
    .from("dashboards")
    .select("id, title, description, status, current_version, created_at, updated_at")
    .eq("tenant_id", tenantId)
    .eq("id", dashboardId)
    .maybeSingle();

  if (dashboardResult.error) throw dashboardResult.error;
  if (!dashboardResult.data) return null;

  const versionResult = await client
    .from("dashboard_versions")
    .select("spec")
    .eq("dashboard_id", dashboardId)
    .eq("version_number", dashboardResult.data.current_version)
    .maybeSingle();

  if (versionResult.error) throw versionResult.error;

  const datasetResult = await client
    .from("datasets")
    .select("id")
    .eq("dashboard_id", dashboardId)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (datasetResult.error) throw datasetResult.error;

  let rows: Record<string, unknown>[] = [];
  if (datasetResult.data?.id) {
    const rowResult = await client
      .from("dataset_rows")
      .select("normalized_data")
      .eq("dataset_id", datasetResult.data.id)
      .order("inserted_at", { ascending: false })
      .limit(200);

    if (rowResult.error) throw rowResult.error;
    rows = rowResult.data.map((row) => (row.normalized_data ?? {}) as Record<string, unknown>);
  }

  const spec = (versionResult.data?.spec ?? {}) as Partial<StoredDashboardSpec>;

  return {
    id: dashboardResult.data.id,
    tenantId,
    templateId: "stored-template",
    title: dashboardResult.data.title,
    description: dashboardResult.data.description ?? "",
    domain: "management" as const,
    version: dashboardResult.data.current_version,
    status: dashboardResult.data.status as DashboardDraft["status"],
    widgets: spec.widgets ?? [],
    filters: spec.filters ?? [],
    requiredFields: spec.requiredFields ?? [],
    datasetRows: rows,
    createdAt: dashboardResult.data.created_at,
    updatedAt: dashboardResult.data.updated_at,
  } satisfies DashboardDraft;
}

export async function publishDashboard(dashboardId: string) {
  const client = createSupabaseAdminClient();
  if (!client) throw new Error("Supabase nao configurado.");

  const tenantId = await ensureDemoTenant();

  const dashboardResult = await client
    .from("dashboards")
    .select("id, current_version")
    .eq("tenant_id", tenantId)
    .eq("id", dashboardId)
    .single();

  if (dashboardResult.error) throw dashboardResult.error;

  const versionResult = await client
    .from("dashboard_versions")
    .select("id")
    .eq("dashboard_id", dashboardId)
    .eq("version_number", dashboardResult.data.current_version)
    .single();

  if (versionResult.error) throw versionResult.error;

  const dashboardUpdate = await client
    .from("dashboards")
    .update({ status: "published", updated_at: new Date().toISOString() })
    .eq("id", dashboardId);

  if (dashboardUpdate.error) throw dashboardUpdate.error;

  const publicationInsert = await client.from("dashboard_publications").insert({
    tenant_id: tenantId,
    dashboard_id: dashboardId,
    dashboard_version_id: versionResult.data.id,
  });

  if (publicationInsert.error) throw publicationInsert.error;

  const publishEventInsert = await client.from("publish_events").insert({
    tenant_id: tenantId,
    dashboard_id: dashboardId,
    version_number: dashboardResult.data.current_version,
  });

  if (publishEventInsert.error) throw publishEventInsert.error;

  return getDashboardById(dashboardId);
}

export async function insertRecords(input: {
  dashboardId: string;
  sourceType: "text" | "form" | "pasted_table" | "csv" | "excel";
  rawPayload: string;
  rows: Record<string, unknown>[];
}) {
  const client = createSupabaseAdminClient();
  if (!client) throw new Error("Supabase nao configurado.");

  const dashboardResult = await client
    .from("dashboards")
    .select("tenant_id")
    .eq("id", input.dashboardId)
    .single();
  if (dashboardResult.error) throw dashboardResult.error;

  let datasetId: string;
  const existingDataset = await client
    .from("datasets")
    .select("id")
    .eq("dashboard_id", input.dashboardId)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (existingDataset.error) throw existingDataset.error;
  if (existingDataset.data?.id) {
    datasetId = existingDataset.data.id;
  } else {
    const createdDataset = await client
      .from("datasets")
      .insert({
        tenant_id: dashboardResult.data.tenant_id,
        dashboard_id: input.dashboardId,
        name: "Dataset principal",
      })
      .select("id")
      .single();
    if (createdDataset.error) throw createdDataset.error;
    datasetId = createdDataset.data.id;
  }

  const importInsert = await client
    .from("dataset_imports")
    .insert({
      tenant_id: dashboardResult.data.tenant_id,
      dataset_id: datasetId,
      source_type: input.sourceType,
      raw_payload: input.rawPayload,
      preview_payload: {
        totalRows: input.rows.length,
        sampleRows: input.rows.slice(0, 5),
      },
    })
    .select("id")
    .single();

  if (importInsert.error) throw importInsert.error;

  const batchInsert = await client.from("dataset_import_batches").insert({
    tenant_id: dashboardResult.data.tenant_id,
    dataset_import_id: importInsert.data.id,
    batch_number: 1,
    raw_rows: input.rows,
    normalized_rows: input.rows,
  });

  if (batchInsert.error) throw batchInsert.error;

  if (input.rows.length > 0) {
    const rowInsert = await client.from("dataset_rows").insert(
      input.rows.map((row) => ({
        tenant_id: dashboardResult.data.tenant_id,
        dataset_id: datasetId,
        normalized_data: row,
      })),
    );
    if (rowInsert.error) throw rowInsert.error;
  }

  const totalRowsResult = await client
    .from("dataset_rows")
    .select("id", { count: "exact", head: true })
    .eq("dataset_id", datasetId);

  if (totalRowsResult.error) throw totalRowsResult.error;

  await client.from("dashboards").update({ updated_at: new Date().toISOString() }).eq("id", input.dashboardId);

  return {
    totalRows: totalRowsResult.count ?? 0,
  };
}
