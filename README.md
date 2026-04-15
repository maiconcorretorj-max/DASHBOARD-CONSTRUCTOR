# Dashboard AI SaaS (MVP)

MVP funcional para criacao e alimentacao de dashboards por conversa, com arquitetura preparada para multi-tenant em Supabase e fluxo seguro de **proposta -> previa -> confirmacao -> publicacao**.

## Stack
- Next.js 16 (App Router)
- React + TypeScript
- Tailwind CSS
- shadcn/ui style components (base custom)
- ECharts
- React Hook Form + Zod
- TanStack Query
- Supabase (Auth, Postgres, Storage, Realtime e Edge-ready)

## O que esta implementado
- Home chat-first com Dashboard Architect Agent simulando proposta estruturada.
- Fluxo de criacao com rascunho e confirmacao explicita antes de salvar.
- Runtime de dashboard com widgets e status draft/published.
- Chat interno de dados (Data Operator Agent) com previa antes de gravar.
- Ingestao por texto, tabela colada e CSV no MVP web.
- Contratos de acao IA com validacao Zod.
- Migrations SQL com base multi-tenant, dominio e RLS por tenant.
- Seeds com 21 templates iniciais.
- Testes criticos de contrato e selecao de template.

## Como rodar
1. Instale dependencias:
```bash
npm install
```
2. Configure ambiente:
```bash
cp .env.example .env.local
```
3. Rode o app:
```bash
npm run dev
```
4. Acesse `http://localhost:3000`.

## Scripts
- `npm run dev`: ambiente local
- `npm run lint`: lint
- `npm run typecheck`: checagem de tipos
- `npm run test`: testes e coverage
- `npm run build`: build de producao

## Banco (Supabase)
- Migration principal: `supabase/migrations/202604140001_init.sql`
- Seed de templates: `supabase/seed.sql`

Esse schema contem:
- nucleo multi-tenant (`tenants`, `profiles`, `tenant_members`)
- dominio de dashboards, versoes e publicacao
- chat/agentes/auditoria
- datasets com separacao de payload bruto e normalizado
- tabelas semanticas de vendas, imobiliario e financeiro

## Contratos de acao IA
Implementados em `src/lib/contracts/actions.ts`:
- `create_dashboard`
- `update_dashboard_layout`
- `import_dataset`
- `map_columns`
- `insert_records`
- `publish_draft`

Todos os contratos exigem validacao e `insert_records` / `publish_draft` exigem confirmacao explicita.

## Estrutura de pastas (resumo)
- `src/app`: rotas e API handlers
- `src/components`: UI, home chat-first, runtime dashboard
- `src/lib/agents`: orquestracao estruturada dos 2 agentes
- `src/lib/contracts`: schemas Zod para acoes IA
- `src/lib/templates`: catalogo de 21 templates
- `src/lib/supabase`: clients e env
- `supabase/`: migrations e seed

## Status de MVP
Este repositrio esta pronto para evolucao por fases:
1. Fundacao e UX premium
2. Auth + tenant real via Supabase
3. CRUD de dashboards e versoes persistidas
4. Agent orchestration com provider de LLM
5. Runtime/editor avancado com drag-and-drop real
6. Ingestao completa CSV/Excel/upload com storage
7. Polimento final e cobertura de testes ampliada
