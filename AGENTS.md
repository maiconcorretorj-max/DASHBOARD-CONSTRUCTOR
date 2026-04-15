# AGENTS.md

## Project
This repository contains a production-minded MVP for a multi-tenant SaaS that creates and feeds dashboards through conversational AI.

## Next.js note
This project runs on Next.js 16. Before framework-level changes, review the relevant docs in `node_modules/next/dist/docs/`.

## Product principles
- premium, modern, intuitive, polished
- clarity over cleverness
- AI always proposes before important changes
- draft and published states are core concepts
- tenant isolation and security are non-negotiable

## AI architecture
There are two separate agents:
1. Dashboard Architect Agent
2. Data Operator Agent

AI outputs must always be structured and validated.
Do not let raw model text directly control application state.

## UX rules
- app is chat-first
- home starts with dashboard creation chat
- dashboard page includes contextual chat for data feeding
- favor previews, confirmations and guided flows
- desktop first, good mobile behavior

## Code quality rules
- TypeScript everywhere
- modular domain-oriented structure
- separate UI, domain logic and data access
- validate inputs with Zod
- prefer reusable components and clear names

## Safety rails
- no CRM/ERP connectors in MVP
- no advanced BI formula builder yet
- no proactive AI suggestions in MVP
- no public embed complexity in MVP
- do not bypass confirmation for important mutations
