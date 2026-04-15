create extension if not exists "pgcrypto";

create type user_role as enum ('owner', 'admin', 'editor', 'viewer');
create type dashboard_state as enum ('draft', 'published');

create table if not exists tenants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now()
);

create table if not exists tenant_members (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role user_role not null default 'viewer',
  created_at timestamptz not null default now(),
  unique (tenant_id, user_id)
);

create table if not exists dashboards (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  title text not null,
  description text,
  status dashboard_state not null default 'draft',
  current_version int not null default 1,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists dashboard_versions (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  dashboard_id uuid not null references dashboards (id) on delete cascade,
  version_number int not null,
  spec jsonb not null,
  is_published boolean not null default false,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  unique (dashboard_id, version_number)
);

create table if not exists dashboard_widgets (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  dashboard_version_id uuid not null references dashboard_versions (id) on delete cascade,
  widget_type text not null,
  title text not null,
  metric text,
  dimension text,
  config jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists dashboard_filters (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  dashboard_version_id uuid not null references dashboard_versions (id) on delete cascade,
  field_name text not null,
  label text not null,
  config jsonb not null default '{}'::jsonb
);

create table if not exists dashboard_layouts (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  dashboard_version_id uuid not null references dashboard_versions (id) on delete cascade,
  layout jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists dashboard_publications (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  dashboard_id uuid not null references dashboards (id) on delete cascade,
  dashboard_version_id uuid not null references dashboard_versions (id) on delete cascade,
  published_by uuid references auth.users (id),
  published_at timestamptz not null default now()
);

create table if not exists dashboard_templates (
  id text primary key,
  domain text not null,
  name text not null,
  tags text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists template_widgets (
  id uuid primary key default gen_random_uuid(),
  template_id text not null references dashboard_templates (id) on delete cascade,
  widget_type text not null,
  title text not null,
  config jsonb not null default '{}'::jsonb
);

create table if not exists template_rules (
  id uuid primary key default gen_random_uuid(),
  template_id text not null references dashboard_templates (id) on delete cascade,
  rule text not null
);

create table if not exists template_required_fields (
  id uuid primary key default gen_random_uuid(),
  template_id text not null references dashboard_templates (id) on delete cascade,
  field_name text not null
);

create table if not exists chat_threads (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  dashboard_id uuid references dashboards (id) on delete cascade,
  thread_type text not null,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);

create table if not exists chat_messages (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  thread_id uuid not null references chat_threads (id) on delete cascade,
  role text not null,
  content text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists agent_runs (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  thread_id uuid references chat_threads (id) on delete set null,
  agent_name text not null,
  status text not null,
  input jsonb not null,
  output jsonb,
  created_at timestamptz not null default now()
);

create table if not exists agent_actions (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  agent_run_id uuid not null references agent_runs (id) on delete cascade,
  action_type text not null,
  payload jsonb not null,
  validated boolean not null default false,
  confirmed_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);

create table if not exists datasets (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  dashboard_id uuid references dashboards (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists dataset_fields (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  dataset_id uuid not null references datasets (id) on delete cascade,
  field_name text not null,
  field_type text not null,
  is_required boolean not null default false
);

create table if not exists dataset_rows (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  dataset_id uuid not null references datasets (id) on delete cascade,
  normalized_data jsonb not null,
  inserted_at timestamptz not null default now()
);

create table if not exists dataset_imports (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  dataset_id uuid references datasets (id) on delete set null,
  source_type text not null,
  raw_payload text not null,
  preview_payload jsonb,
  confirmed_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);

create table if not exists dataset_import_batches (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  dataset_import_id uuid not null references dataset_imports (id) on delete cascade,
  batch_number int not null,
  raw_rows jsonb not null,
  normalized_rows jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists brokers (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  name text not null,
  team text,
  active boolean not null default true
);

create table if not exists developments (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  name text not null,
  city text,
  units_total int not null default 0
);

create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  broker_id uuid references brokers (id) on delete set null,
  source text,
  stage text,
  value numeric,
  created_at timestamptz not null default now()
);

create table if not exists lead_events (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  lead_id uuid not null references leads (id) on delete cascade,
  event_name text not null,
  event_at timestamptz not null default now()
);

create table if not exists visits (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  lead_id uuid references leads (id) on delete set null,
  development_id uuid references developments (id) on delete set null,
  status text,
  visit_at timestamptz
);

create table if not exists proposals (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  lead_id uuid references leads (id) on delete set null,
  amount numeric,
  status text,
  proposal_at timestamptz not null default now()
);

create table if not exists sales (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  proposal_id uuid references proposals (id) on delete set null,
  amount numeric,
  sold_at timestamptz not null default now()
);

create table if not exists financial_entries (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  entry_type text not null,
  category text,
  amount numeric not null,
  due_date date,
  paid_at timestamptz
);

create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  actor_id uuid references auth.users (id),
  action text not null,
  resource_type text not null,
  resource_id text,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists change_requests (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  dashboard_id uuid references dashboards (id) on delete cascade,
  proposed_by uuid references auth.users (id),
  proposal jsonb not null,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists publish_events (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants (id) on delete cascade,
  dashboard_id uuid not null references dashboards (id) on delete cascade,
  version_number int not null,
  published_by uuid references auth.users (id),
  published_at timestamptz not null default now()
);

create or replace function current_tenant_ids()
returns setof uuid
language sql
stable
as $$
  select tenant_id
  from tenant_members
  where user_id = auth.uid();
$$;

alter table tenants enable row level security;
alter table tenant_members enable row level security;
alter table dashboards enable row level security;
alter table dashboard_versions enable row level security;
alter table dashboard_widgets enable row level security;
alter table dashboard_filters enable row level security;
alter table dashboard_layouts enable row level security;
alter table dashboard_publications enable row level security;
alter table chat_threads enable row level security;
alter table chat_messages enable row level security;
alter table agent_runs enable row level security;
alter table agent_actions enable row level security;
alter table datasets enable row level security;
alter table dataset_fields enable row level security;
alter table dataset_rows enable row level security;
alter table dataset_imports enable row level security;
alter table dataset_import_batches enable row level security;
alter table brokers enable row level security;
alter table developments enable row level security;
alter table leads enable row level security;
alter table lead_events enable row level security;
alter table visits enable row level security;
alter table proposals enable row level security;
alter table sales enable row level security;
alter table financial_entries enable row level security;
alter table audit_logs enable row level security;
alter table change_requests enable row level security;
alter table publish_events enable row level security;

create policy "tenant members can view tenants"
  on tenants for select
  using (id in (select current_tenant_ids()));

create policy "members can view memberships"
  on tenant_members for select
  using (tenant_id in (select current_tenant_ids()));

create policy "members can manage memberships if owner"
  on tenant_members for all
  using (
    exists (
      select 1 from tenant_members tm
      where tm.tenant_id = tenant_members.tenant_id
        and tm.user_id = auth.uid()
        and tm.role in ('owner', 'admin')
    )
  )
  with check (
    exists (
      select 1 from tenant_members tm
      where tm.tenant_id = tenant_members.tenant_id
        and tm.user_id = auth.uid()
        and tm.role in ('owner', 'admin')
    )
  );

create or replace function apply_tenant_policy(table_name text)
returns void
language plpgsql
as $$
begin
  execute format('create policy "tenant_select_%1$s" on %1$s for select using (tenant_id in (select current_tenant_ids()));', table_name);
  execute format('create policy "tenant_modify_%1$s" on %1$s for all using (tenant_id in (select current_tenant_ids())) with check (tenant_id in (select current_tenant_ids()));', table_name);
exception when duplicate_object then
  null;
end;
$$;

select apply_tenant_policy('dashboards');
select apply_tenant_policy('dashboard_versions');
select apply_tenant_policy('dashboard_widgets');
select apply_tenant_policy('dashboard_filters');
select apply_tenant_policy('dashboard_layouts');
select apply_tenant_policy('dashboard_publications');
select apply_tenant_policy('chat_threads');
select apply_tenant_policy('chat_messages');
select apply_tenant_policy('agent_runs');
select apply_tenant_policy('agent_actions');
select apply_tenant_policy('datasets');
select apply_tenant_policy('dataset_fields');
select apply_tenant_policy('dataset_rows');
select apply_tenant_policy('dataset_imports');
select apply_tenant_policy('dataset_import_batches');
select apply_tenant_policy('brokers');
select apply_tenant_policy('developments');
select apply_tenant_policy('leads');
select apply_tenant_policy('lead_events');
select apply_tenant_policy('visits');
select apply_tenant_policy('proposals');
select apply_tenant_policy('sales');
select apply_tenant_policy('financial_entries');
select apply_tenant_policy('audit_logs');
select apply_tenant_policy('change_requests');
select apply_tenant_policy('publish_events');
