import { z } from "zod";
import * as XLSX from "xlsx";
import type { ImportPreview } from "@/types/dashboard";

const requestSchema = z.object({
  inputType: z.enum(["text", "form", "pasted_table", "csv", "excel"]),
  payload: z.string().min(1),
  requiredFields: z.array(z.string()).default([]),
});

function parseCsvRows(raw: string): Record<string, unknown>[] {
  const lines = raw.split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const values = line.split(",").map((value) => value.trim());
    return headers.reduce<Record<string, unknown>>((record, header, index) => {
      record[header] = values[index] ?? "";
      return record;
    }, {});
  });
}

function parsePastedTable(raw: string): Record<string, unknown>[] {
  const lines = raw.split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];
  const headers = lines[0].split("\t");
  return lines.slice(1).map((line) => {
    const cols = line.split("\t");
    return headers.reduce<Record<string, unknown>>((record, header, index) => {
      record[header] = cols[index] ?? "";
      return record;
    }, {});
  });
}

function parseNaturalLanguage(raw: string): Record<string, unknown>[] {
  const chunks = raw
    .split(/\n|;/)
    .map((line) => line.trim())
    .filter(Boolean);

  return chunks.map((chunk) => {
    const pairs = chunk.split(",").map((item) => item.trim());
    return pairs.reduce<Record<string, unknown>>((record, pair) => {
      const [key, value] = pair.split(":").map((token) => token.trim());
      if (key && value) record[key] = value;
      return record;
    }, {});
  });
}

function parseExcelBase64(raw: string): Record<string, unknown>[] {
  const workbook = XLSX.read(raw, { type: "base64" });
  const firstSheet = workbook.SheetNames[0];
  if (!firstSheet) return [];
  return XLSX.utils.sheet_to_json(workbook.Sheets[firstSheet], { defval: "" }) as Record<string, unknown>[];
}

function mapColumns(headers: string[], requiredFields: string[]) {
  return headers.map((source) => {
    const target = requiredFields.find((field) => source.toLowerCase().includes(field.toLowerCase())) ?? source;
    return { source, target };
  });
}

export function generateImportPreview(input: unknown): ImportPreview {
  const parsed = requestSchema.parse(input);

  const rows =
    parsed.inputType === "csv"
      ? parseCsvRows(parsed.payload)
      : parsed.inputType === "pasted_table"
        ? parsePastedTable(parsed.payload)
        : parsed.inputType === "excel"
          ? parseExcelBase64(parsed.payload)
          : parseNaturalLanguage(parsed.payload);

  const columns = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  const mapped = mapColumns(columns, parsed.requiredFields);
  const warnings = parsed.requiredFields
    .filter((field) => !mapped.some((item) => item.target === field))
    .map((field) => `Campo obrigatorio nao identificado automaticamente: ${field}`);

  return {
    detectedColumns: columns,
    mappedColumns: mapped,
    sampleRows: rows.slice(0, 5),
    warnings,
    totalRows: rows.length,
  };
}
