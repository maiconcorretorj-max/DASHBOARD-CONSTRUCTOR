import { Badge } from "@/components/ui/badge";
import { DashboardCreationStudio } from "@/components/home/dashboard-creation-studio";

export default function Home() {
  return (
    <main className="min-h-screen pb-10">
      <section className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 pt-10 lg:px-8">
        <Badge className="w-fit border-[var(--brand-500)] bg-[var(--surface-200)] text-[var(--brand-700)]">
          Dashboard AI SaaS · MVP funcional
        </Badge>
        <h1 className="font-display text-3xl leading-tight text-[var(--ink-950)] md:text-5xl">
          Crie dashboards por conversa e alimente seus dados com seguranca multi-tenant.
        </h1>
        <p className="max-w-3xl text-sm text-[var(--ink-700)] md:text-base">
          Fluxo chat-first com proposta do agente, previa antes de gravar, rascunho/publicacao e runtime com widgets estilo BI.
        </p>
      </section>
      <DashboardCreationStudio />
    </main>
  );
}
