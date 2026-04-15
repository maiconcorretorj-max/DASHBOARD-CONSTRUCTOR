"use client";

import type { DashboardDraft } from "@/types/dashboard";

const DASHBOARD_STORAGE_KEY = "dashboard-ai-saas::dashboards";

function readAll() {
  if (typeof window === "undefined") return [] as DashboardDraft[];
  const raw = window.localStorage.getItem(DASHBOARD_STORAGE_KEY);
  if (!raw) return [];

  try {
    return JSON.parse(raw) as DashboardDraft[];
  } catch {
    return [];
  }
}

function writeAll(dashboards: DashboardDraft[]) {
  window.localStorage.setItem(DASHBOARD_STORAGE_KEY, JSON.stringify(dashboards));
}

export function listDashboards() {
  return readAll().sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
}

export function saveDashboard(dashboard: DashboardDraft) {
  const current = readAll();
  const existingIndex = current.findIndex((item) => item.id === dashboard.id);
  if (existingIndex >= 0) {
    current[existingIndex] = dashboard;
  } else {
    current.push(dashboard);
  }
  writeAll(current);
  return dashboard;
}

export function getDashboardById(dashboardId: string) {
  return readAll().find((dashboard) => dashboard.id === dashboardId) ?? null;
}

export function publishDashboard(dashboardId: string) {
  const dashboards = readAll();
  const index = dashboards.findIndex((item) => item.id === dashboardId);
  if (index < 0) return null;
  dashboards[index] = {
    ...dashboards[index],
    status: "published",
    updatedAt: new Date().toISOString(),
  };
  writeAll(dashboards);
  return dashboards[index];
}

export function appendRows(dashboardId: string, rows: Record<string, unknown>[]) {
  const dashboards = readAll();
  const index = dashboards.findIndex((item) => item.id === dashboardId);
  if (index < 0) return null;
  dashboards[index] = {
    ...dashboards[index],
    datasetRows: [...dashboards[index].datasetRows, ...rows],
    updatedAt: new Date().toISOString(),
    version: dashboards[index].version + 1,
  };
  writeAll(dashboards);
  return dashboards[index];
}
