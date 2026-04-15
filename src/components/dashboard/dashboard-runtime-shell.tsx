"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Rocket } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DashboardCanvas } from "@/components/dashboard/dashboard-canvas";
import { DataIngestionPanel } from "@/components/dashboard/data-ingestion-panel";
import type { DashboardDraft } from "@/types/dashboard";

export function DashboardRuntimeShell({ dashboardId }: { dashboardId: string }) {
  const queryClient = useQueryClient();
  const dashboardQuery = useQuery({
    queryKey: ["dashboard", dashboardId],
    queryFn: async () => {
      const response = await fetch(`/api/dashboards/${dashboardId}`, { cache: "no-store" });
      if (!response.ok) throw new Error("Dashboard nao encontrado");
      return (await response.json()) as { dashboard: DashboardDraft };
    },
  });

  const publishMutation = useMutation({
    mutationFn: async (values: { dashboardId: string; version: number }) => {
      const response = await fetch(`/api/dashboards/${values.dashboardId}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "publish_draft", version: values.version, confirmed: true }),
      });

      if (!response.ok) throw new Error("Falha ao publicar dashboard");
      return (await response.json()) as { dashboard: DashboardDraft };
    },
    onSuccess: ({ dashboard }) => {
      queryClient.setQueryData(["dashboard", dashboardId], { dashboard });
      queryClient.invalidateQueries({ queryKey: ["dashboards", "history"] });
    },
  });

  const dashboard = useMemo(() => dashboardQuery.data?.dashboard ?? null, [dashboardQuery.data]);
  const rowCount = dashboard?.datasetRows.length ?? 0;

  const onPublish = () => {
    if (!dashboard) return;
    publishMutation.mutate({ dashboardId, version: dashboard.version });
  };

  if (dashboardQuery.isPending) {
    return (
      <div className="mx-auto flex min-h-[70vh] w-full max-w-3xl items-center justify-center px-6">
        <p className="text-sm text-[var(--ink-700)]">Carregando dashboard...</p>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="mx-auto flex min-h-[70vh] w-full max-w-3xl flex-col items-center justify-center gap-4 px-6">
        <p className="text-sm text-[var(--ink-700)]">Dashboard nao encontrado. Crie um rascunho primeiro.</p>
        <Link href="/">
          <Button>Voltar para criacao</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 pb-10 pt-8 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/" className="mb-3 inline-flex items-center text-sm text-[var(--ink-700)]">
            <ArrowLeft className="mr-1 h-4 w-4" /> Voltar
          </Link>
          <h1 className="font-display text-2xl text-[var(--ink-950)]">{dashboard.title}</h1>
          <p className="text-sm text-[var(--ink-700)]">Versao {dashboard.version} · {rowCount} linhas no dataset</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge>{dashboard.status === "draft" ? "Rascunho" : "Publicado"}</Badge>
          <Button onClick={onPublish} disabled={dashboard.status === "published" || publishMutation.isPending}>
            <Rocket className="mr-2 h-4 w-4" />
            {publishMutation.isPending ? "Publicando..." : "Publicar versao"}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <DashboardCanvas dashboard={dashboard} />
        <DataIngestionPanel
          dashboardId={dashboard.id}
          onRowsInserted={() => {
            queryClient.invalidateQueries({ queryKey: ["dashboard", dashboardId] });
          }}
        />
      </div>
    </div>
  );
}
