"use client";

import dynamic from "next/dynamic";
import type { EChartsOption } from "echarts";
import type { WidgetSpec } from "@/types/dashboard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const ReactECharts = dynamic(() => import("echarts-for-react"), { ssr: false });

const sampleSeries = [18, 23, 31, 26, 39, 44];

function buildOption(type: WidgetSpec["type"]): EChartsOption {
  if (type === "line" || type === "area") {
    return {
      grid: { left: 24, right: 18, top: 24, bottom: 24 },
      xAxis: { type: "category", data: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"] },
      yAxis: { type: "value" },
      series: [
        {
          data: sampleSeries,
          type: "line",
          areaStyle: type === "area" ? {} : undefined,
          smooth: true,
          lineStyle: { color: "#0f5da8", width: 3 },
          itemStyle: { color: "#1f9ef4" },
        },
      ],
      tooltip: { trigger: "axis" },
    };
  }

  if (type === "donut") {
    return {
      tooltip: { trigger: "item" },
      series: [
        {
          type: "pie",
          radius: ["55%", "78%"],
          data: [
            { value: 54, name: "Novo" },
            { value: 21, name: "Negociacao" },
            { value: 11, name: "Ganho" },
            { value: 14, name: "Perdido" },
          ],
        },
      ],
    };
  }

  return {
    grid: { left: 24, right: 18, top: 24, bottom: 24 },
    xAxis: { type: "category", data: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"] },
    yAxis: { type: "value" },
    series: [{ data: sampleSeries, type: "bar", itemStyle: { color: "#2f7ec9", borderRadius: [8, 8, 0, 0] } }],
    tooltip: { trigger: "axis" },
  };
}

export function WidgetRenderer({ widget, rowCount }: { widget: WidgetSpec; rowCount: number }) {
  if (widget.type === "kpi") {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="text-sm font-medium text-[var(--ink-700)]">{widget.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="font-display text-3xl text-[var(--ink-900)]">R$ {(rowCount * 2350 + 12450).toLocaleString("pt-BR")}</p>
        </CardContent>
      </Card>
    );
  }

  if (widget.type === "table") {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle>{widget.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl border border-[var(--line-soft)]">
            <div className="grid grid-cols-3 gap-3 border-b border-[var(--line-soft)] bg-[var(--surface-100)] p-3 text-xs font-semibold text-[var(--ink-700)]">
              <span>Canal</span>
              <span>Status</span>
              <span>Valor</span>
            </div>
            {[1, 2, 3].map((line) => (
              <div key={line} className="grid grid-cols-3 gap-3 p-3 text-xs text-[var(--ink-700)]">
                <span>Lead {line}</span>
                <span>Em andamento</span>
                <span>R$ {(line * 4550).toLocaleString("pt-BR")}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>{widget.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ReactECharts option={buildOption(widget.type)} style={{ height: "220px", width: "100%" }} />
      </CardContent>
    </Card>
  );
}
