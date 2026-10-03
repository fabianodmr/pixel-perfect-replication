/**
 * Shared admin helpers: status vocabulary, colors, formatting and CSV export.
 * Status keys mirror the CHECK constraints in the orders table.
 */
import type { Database } from "@/integrations/supabase/types";

export type OrderRow = Database["public"]["Tables"]["orders"]["Row"];
export type OrderItemRow = Database["public"]["Tables"]["order_items"]["Row"];
export type ProductRow = Database["public"]["Tables"]["products"]["Row"];
export type VariantRow = Database["public"]["Tables"]["product_variants"]["Row"];

export type Tone = "green" | "yellow" | "blue" | "gray" | "red" | "orange";

export const TONE_CLASS: Record<Tone, string> = {
  green: "bg-success/15 text-success",
  yellow: "bg-warning/20 text-warning",
  blue: "bg-info/15 text-info",
  gray: "bg-muted text-muted-foreground",
  red: "bg-destructive/15 text-destructive",
  orange: "bg-primary/15 text-primary",
};

export const ORDER_STATUS: Record<string, { label: string; tone: Tone }> = {
  new: { label: "Novo", tone: "orange" },
  pending_payment: { label: "Pagamento pendente", tone: "yellow" },
  paid: { label: "Pago", tone: "green" },
  in_production: { label: "Em produção", tone: "yellow" },
  ready: { label: "Pronto para envio", tone: "blue" },
  shipped: { label: "Enviado", tone: "blue" },
  delivered: { label: "Entregue", tone: "green" },
  cancelled: { label: "Cancelado", tone: "red" },
  refunded: { label: "Reembolsado", tone: "gray" },
};

export const PAYMENT_STATUS: Record<string, { label: string; tone: Tone }> = {
  pending: { label: "Pendente", tone: "yellow" },
  paid: { label: "Pago", tone: "green" },
  refunded: { label: "Reembolsado", tone: "gray" },
};

export const PRODUCTION_STATUS: Record<string, { label: string; tone: Tone }> = {
  waiting: { label: "Aguardando", tone: "gray" },
  queue: { label: "Fila", tone: "yellow" },
  printing: { label: "Imprimindo", tone: "yellow" },
  finishing: { label: "Acabamento", tone: "yellow" },
  review: { label: "Revisão", tone: "blue" },
  ready: { label: "Pronto", tone: "green" },
};

export const PRODUCT_STATUS: Record<string, { label: string; tone: Tone }> = {
  active: { label: "Ativo", tone: "green" },
  draft: { label: "Rascunho", tone: "gray" },
  archived: { label: "Arquivado", tone: "gray" },
};

/** Orders that count as revenue (money actually received and kept). */
export const REVENUE_STATUSES = new Set(["paid", "in_production", "ready", "shipped", "delivered"]);

export const brl = (n: number | null | undefined): string =>
  (n ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const fmtDate = (iso: string): string =>
  new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" });

export const pctChange = (cur: number, prev: number): number | null =>
  prev === 0 ? null : ((cur - prev) / prev) * 100;

export type PeriodKey = "today" | "yesterday" | "7d" | "30d" | "month" | "custom";

export const PERIODS: { key: PeriodKey; label: string }[] = [
  { key: "today", label: "Hoje" },
  { key: "yesterday", label: "Ontem" },
  { key: "7d", label: "Últimos 7 dias" },
  { key: "30d", label: "Últimos 30 dias" },
  { key: "month", label: "Este mês" },
  { key: "custom", label: "Personalizado" },
];

/** Returns [start, end) for the period plus the equally long previous window. */
export function periodRange(key: PeriodKey, custom?: { from: string; to: string }) {
  const now = new Date();
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  let start: Date;
  let end: Date = new Date(startOfDay(now).getTime() + 86400000);
  switch (key) {
    case "today": start = startOfDay(now); break;
    case "yesterday": end = startOfDay(now); start = new Date(end.getTime() - 86400000); break;
    case "7d": start = new Date(end.getTime() - 7 * 86400000); break;
    case "30d": start = new Date(end.getTime() - 30 * 86400000); break;
    case "month": start = new Date(now.getFullYear(), now.getMonth(), 1); break;
    case "custom": {
      start = custom?.from ? new Date(custom.from + "T00:00:00") : new Date(end.getTime() - 7 * 86400000);
      end = custom?.to ? new Date(new Date(custom.to + "T00:00:00").getTime() + 86400000) : end;
      break;
    }
  }
  const len = end.getTime() - start.getTime();
  return { start, end, prevStart: new Date(start.getTime() - len), prevEnd: start };
}

/** Builds and downloads a CSV (semicolon separated, Excel-friendly in pt-BR). */
export function downloadCsv(filename: string, rows: Record<string, unknown>[]): void {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]!);
  const esc = (v: unknown) => {
    const s = v == null ? "" : Array.isArray(v) ? v.join(", ") : String(v);
    return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [headers.join(";"), ...rows.map((r) => headers.map((h) => esc(r[h])).join(";"))].join("\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

/** Minimal CSV parser (handles quotes, ; or , separators). */
export function parseCsv(text: string): Record<string, string>[] {
  const clean = text.replace(/^\ufeff/, "");
  const sep = (clean.split("\n")[0] ?? "").includes(";") ? ";" : ",";
  const rows: string[][] = [];
  let row: string[] = [], cell = "", q = false;
  for (let i = 0; i < clean.length; i++) {
    const c = clean[i]!;
    if (q) {
      if (c === '"' && clean[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === sep) { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell.replace(/\r$/, "")); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows;
  if (!head) return [];
  return body.filter((r) => r.some((c) => c.trim())).map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? "").trim()])));
}

export const slugify = (s: string): string =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
