"use client";

import { useMemo, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import type { ImportPreview } from "@/types/dashboard";
import { Badge } from "@/components/ui/badge";

const schema = z.object({
  inputType: z.enum(["text", "pasted_table", "csv"]),
  payload: z.string().min(2, "Envie ao menos uma linha de dados."),
});

type FormValues = z.infer<typeof schema>;

export function DataIngestionPanel({
  dashboardId,
  onRowsInserted,
}: {
  dashboardId: string;
  onRowsInserted: (newTotal: number) => void;
}) {
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [sampleRows, setSampleRows] = useState<Record<string, unknown>[]>([]);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      inputType: "csv",
      payload: "canal,status,valor\nInstagram,Em andamento,12000",
    },
  });

  const previewMutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const response = await fetch("/api/agent/data-operator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "import_dataset", dashboardId, ...values }),
      });

      if (!response.ok) throw new Error("Falha ao gerar previa");
      return (await response.json()) as { preview: ImportPreview };
    },
    onSuccess: ({ preview: result }) => {
      setPreview(result);
      setSampleRows(result.sampleRows);
    },
  });

  const insertMutation = useMutation({
    mutationFn: async (values: { rows: Record<string, unknown>[]; payload: string; inputType: FormValues["inputType"] }) => {
      const response = await fetch(`/api/dashboards/${dashboardId}/records`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "insert_records",
          inputType: values.inputType,
          payload: values.payload,
          rows: values.rows,
          confirmed: true,
        }),
      });

      if (!response.ok) throw new Error("Falha ao inserir registros");
      return (await response.json()) as { result: { totalRows: number } };
    },
    onSuccess: ({ result }) => {
      onRowsInserted(result.totalRows);
      setPreview(null);
      setSampleRows([]);
    },
  });

  const columns = useMemo(() => preview?.detectedColumns ?? [], [preview]);

  const confirmInsert = () => {
    if (!sampleRows.length) return;
    insertMutation.mutate({
      rows: sampleRows,
      payload: form.getValues("payload"),
      inputType: form.getValues("inputType"),
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Chat interno de dados</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form className="space-y-3" onSubmit={form.handleSubmit((values) => previewMutation.mutate(values))}>
          <select
            className="h-10 w-full rounded-xl border border-[var(--line-strong)] bg-white px-3 text-sm"
            {...form.register("inputType")}
          >
            <option value="csv">CSV</option>
            <option value="pasted_table">Tabela colada (tab)</option>
            <option value="text">Texto natural</option>
          </select>
          <Textarea rows={6} {...form.register("payload")} />
          {form.formState.errors.payload && (
            <p className="text-xs text-[var(--error-600)]">{form.formState.errors.payload.message}</p>
          )}
          <Button type="submit" className="w-full" disabled={previewMutation.isPending}>
            {previewMutation.isPending ? "Gerando previa..." : "Gerar previa antes de gravar"}
          </Button>
        </form>

        {preview && (
          <div className="space-y-3 rounded-2xl border border-[var(--line-soft)] bg-[var(--surface-100)] p-4">
            <div className="flex flex-wrap gap-2">
              {columns.map((column) => (
                <Badge key={column}>{column}</Badge>
              ))}
            </div>
            <p className="text-xs text-[var(--ink-700)]">Registros detectados: {preview.totalRows}</p>
            {preview.warnings.map((warning) => (
              <p key={warning} className="text-xs text-[var(--warning-700)]">
                {warning}
              </p>
            ))}
            <Button onClick={confirmInsert} className="w-full" disabled={insertMutation.isPending}>
              {insertMutation.isPending ? "Gravando..." : "Confirmar gravacao"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
