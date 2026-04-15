"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import type { AgentProposal, DashboardDraft } from "@/types/dashboard";

const schema = z.object({
  prompt: z.string().min(12, "Descreva seu dashboard com mais detalhes."),
});

type Values = z.infer<typeof schema>;

export function DashboardCreationStudio() {
  const queryClient = useQueryClient();
  const [proposal, setProposal] = useState<AgentProposal | null>(null);
  const [draft, setDraft] = useState<DashboardDraft | null>(null);
  const [savedDashboardId, setSavedDashboardId] = useState<string | null>(null);

  const historyQuery = useQuery({
    queryKey: ["dashboards", "history"],
    queryFn: async () => {
      const response = await fetch("/api/dashboards", { cache: "no-store" });
      if (!response.ok) throw new Error("Falha ao carregar dashboards");
      return (await response.json()) as { dashboards: DashboardDraft[] };
    },
  });

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      prompt:
        "Quero um dashboard de funil de vendas imobiliarias com desempenho por corretor, comparativo mensal e foco nas metas da equipe.",
    },
  });

  const mutation = useMutation({
    mutationFn: async (values: Values) => {
      const response = await fetch("/api/agent/architect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_dashboard",
          tenantId: "demo-tenant",
          prompt: values.prompt,
        }),
      });

      if (!response.ok) throw new Error("Falha ao criar proposta");
      return (await response.json()) as { proposal: AgentProposal; draft: DashboardDraft };
    },
    onSuccess: ({ proposal: p, draft: d }) => {
      setProposal(p);
      setDraft(d);
      setSavedDashboardId(null);
    },
  });

  const confirmMutation = useMutation({
    mutationFn: async (draftToSave: DashboardDraft) => {
      const response = await fetch("/api/dashboards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmed: true, draft: draftToSave }),
      });
      if (!response.ok) throw new Error("Falha ao salvar rascunho");
      return (await response.json()) as { dashboard: DashboardDraft };
    },
    onSuccess: ({ dashboard }) => {
      setSavedDashboardId(dashboard.id);
      queryClient.invalidateQueries({ queryKey: ["dashboards", "history"] });
    },
  });

  const confirmDraft = () => {
    if (!draft) return;
    confirmMutation.mutate(draft);
  };

  const history = historyQuery.data?.dashboards ?? [];

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 pb-12 pt-10 lg:grid-cols-[1.2fr_0.8fr] lg:px-8">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[var(--brand-600)]" />
            Chat de criacao de dashboard
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form className="space-y-3" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
            <Textarea rows={7} {...form.register("prompt")} />
            {form.formState.errors.prompt && (
              <p className="text-xs text-[var(--error-600)]">{form.formState.errors.prompt.message}</p>
            )}
            <Button type="submit" className="w-full" disabled={mutation.isPending}>
              {mutation.isPending ? "Gerando proposta..." : "Gerar proposta de rascunho"}
            </Button>
          </form>

          {proposal && draft && (
            <div className="space-y-4 rounded-2xl border border-[var(--line-soft)] bg-[var(--surface-100)] p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-[var(--ink-900)]">Proposta do Dashboard Architect Agent</h3>
                <Badge>{Math.round(proposal.confidence * 100)}% de confianca</Badge>
              </div>
              <p className="text-sm text-[var(--ink-700)]">{proposal.summary}</p>
              <div className="flex flex-wrap gap-2">
                {proposal.requiredFields.map((field) => (
                  <Badge key={field}>{field}</Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Button onClick={confirmDraft}>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Confirmar e salvar rascunho
                </Button>
                {savedDashboardId && (
                  <Link href={`/dashboards/${savedDashboardId}`} className="inline-flex">
                    <Button variant="outline">
                      Abrir visualizacao
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Dashboards recentes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {history.length === 0 && <p className="text-sm text-[var(--ink-600)]">Nenhum rascunho criado ainda.</p>}
          {history.map((item) => (
            <Link
              key={item.id}
              href={`/dashboards/${item.id}`}
              className="block rounded-xl border border-[var(--line-soft)] bg-white p-3 transition hover:border-[var(--brand-400)]"
            >
              <p className="text-sm font-semibold text-[var(--ink-900)]">{item.title}</p>
              <p className="text-xs text-[var(--ink-600)]">{item.status === "draft" ? "Rascunho" : "Publicado"}</p>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
