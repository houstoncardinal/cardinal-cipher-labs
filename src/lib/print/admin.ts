// /admin data layer for the print shop: orders (read from Supabase, admin RLS), settings, and the
// admin actions in print-api (send to Gelato, refresh, cancel/refund, mark paid).
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { printApi } from "./api";

export type PrintOrderItem = {
  ref: string;
  slug: string;
  name: string;
  options: Record<string, string>;
  summary: string;
  uid: string;
  quantity: number;
  files: { type: string; url: string }[];
  previews: string[];
  price: number;
  cost: number;
  unitPrice: number | null;
};
export type PrintOrder = {
  id: string;
  number: number;
  access_token: string;
  status: string;
  email: string;
  name: string;
  phone: string | null;
  company: string | null;
  shipping_address: Record<string, string>;
  items: PrintOrderItem[];
  shipping_method: string;
  shipping_label: string | null;
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  cost_items: number | null;
  cost_shipping: number | null;
  customer_notes: string | null;
  stripe_session_id: string | null;
  stripe_payment_intent: string | null;
  paid_at: string | null;
  gelato_order_id: string | null;
  gelato_status: string | null;
  submitted_at: string | null;
  tracking: { code?: string; url?: string; carrier?: string }[];
  events: { at: string; type: string; note?: string }[];
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
};
export type PrintSettings = {
  markup_pct: number;
  product_markup: Record<string, number>;
  disabled_products: string[];
  shipping_markup_pct: number;
  auto_submit: boolean;
};
export type AdminStatus = {
  gelato: { configured: boolean; ok: boolean; error: string | null };
  stripe: { configured: boolean; mode: "live" | "test" | null; webhook: boolean; fromEnv: boolean };
  webhooks: { stripe: string; gelato: string | null };
};

const num = (v: unknown) => Number(v ?? 0);

export async function adminPrintApi<T>(action: string, body: Record<string, unknown> = {}) {
  const { data } = await supabase.auth.getSession();
  return printApi<T>(action, body, data.session?.access_token ?? "");
}

export function usePrintOrders() {
  return useQuery({
    queryKey: ["admin", "print-orders"],
    queryFn: async () => {
      const { data, error } = await supabase.from("print_orders").select("*").order("created_at", { ascending: false }).limit(500);
      if (error) throw error;
      return (data ?? []).map((r) => ({ ...r, subtotal: num(r.subtotal), shipping: num(r.shipping), tax: num(r.tax), total: num(r.total), cost_items: r.cost_items == null ? null : num(r.cost_items), cost_shipping: r.cost_shipping == null ? null : num(r.cost_shipping) })) as unknown as PrintOrder[];
    },
    refetchInterval: 60_000,
  });
}

export function useNewPrintOrders() {
  return useQuery({
    queryKey: ["admin", "print-orders", "review-count"],
    queryFn: async () => {
      const { count, error } = await supabase.from("print_orders").select("id", { count: "exact", head: true }).in("status", ["paid", "awaiting_invoice", "failed"]);
      if (error) return 0;
      return count ?? 0;
    },
    refetchInterval: 60_000,
  });
}

export function useOrderAction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ action, id, ...rest }: { action: "submit" | "draft" | "refresh" | "cancel" | "mark-paid"; id: string; refund?: boolean }) => adminPrintApi<{ order: PrintOrder }>(action, { id, ...rest }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "print-orders"] }),
  });
}

export function useSaveNotes() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, notes }: { id: string; notes: string }) => {
      const { error } = await supabase.from("print_orders").update({ admin_notes: notes }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "print-orders"] }),
  });
}

export function usePrintSettings() {
  return useQuery({
    queryKey: ["admin", "print-settings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("print_settings").select("markup_pct,product_markup,disabled_products,shipping_markup_pct,auto_submit").eq("id", 1).single();
      if (error) throw error;
      return { ...data, markup_pct: num(data.markup_pct), shipping_markup_pct: num(data.shipping_markup_pct), product_markup: (data.product_markup ?? {}) as Record<string, number> } as PrintSettings;
    },
  });
}

export function useSavePrintSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (patch: Partial<PrintSettings>) => {
      const { error } = await supabase.from("print_settings").update(patch).eq("id", 1);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "print-settings"] });
      qc.invalidateQueries({ queryKey: ["print"] });
    },
  });
}

export function useGelatoPreviews(id: string, gelatoId: string | null) {
  return useQuery({
    queryKey: ["admin", "print-previews", id, gelatoId],
    queryFn: () => adminPrintApi<{ items: Record<string, { type: string; url: string }[]> }>("gelato-previews", { id }),
    enabled: !!gelatoId,
    staleTime: 30 * 60_000,
    retry: 1,
  });
}

export function usePrintAdminStatus() {
  return useQuery({ queryKey: ["admin", "print-status"], queryFn: () => adminPrintApi<AdminStatus>("admin-status"), staleTime: 60_000 });
}

export const STATUS: Record<string, { label: string; tone: string }> = {
  pending_payment: { label: "Awaiting payment", tone: "bg-muted text-muted-foreground" },
  awaiting_invoice: { label: "Invoice needed", tone: "bg-amber-100 text-amber-900" },
  paid: { label: "Paid · review", tone: "bg-blue-100 text-blue-900" },
  submitted: { label: "Sent to Gelato", tone: "bg-indigo-100 text-indigo-900" },
  in_production: { label: "Printing", tone: "bg-violet-100 text-violet-900" },
  shipped: { label: "Shipped", tone: "bg-emerald-100 text-emerald-900" },
  delivered: { label: "Delivered", tone: "bg-emerald-200 text-emerald-950" },
  canceled: { label: "Canceled", tone: "bg-zinc-200 text-zinc-700" },
  refunded: { label: "Refunded", tone: "bg-zinc-200 text-zinc-700" },
  failed: { label: "Problem", tone: "bg-red-100 text-red-900" },
};
