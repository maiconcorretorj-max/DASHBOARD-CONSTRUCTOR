"use client";

import type { DashboardDraft } from "@/types/dashboard";
import { WidgetRenderer } from "@/components/dashboard/widget-renderer";

export function DashboardCanvas({ dashboard }: { dashboard: DashboardDraft }) {
  return (
    <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
      {dashboard.widgets.map((widget) => (
        <div
          key={widget.id}
          className="xl:col-span-6"
          style={{
            gridColumn: `span ${Math.min(widget.layout.w, 12)} / span ${Math.min(widget.layout.w, 12)}`,
          }}
        >
          <WidgetRenderer widget={widget} rowCount={dashboard.datasetRows.length} />
        </div>
      ))}
    </section>
  );
}
