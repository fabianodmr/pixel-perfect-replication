/** Ctrl/Cmd+K palette: admin pages + live search in orders, products and QR Codes. */
import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { supabase } from "@/integrations/supabase/client";
import { ALL_NAV } from "./nav";
import { brl } from "@/lib/admin";

export function AdminCommand({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const navigate = useNavigate();
  const [term, setTerm] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); onOpenChange(!open); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  const q = term.trim().replace(/[%,()]/g, "");
  const results = useQuery({
    queryKey: ["admin-search", q],
    enabled: open && q.length >= 2,
    staleTime: 15_000,
    queryFn: async () => {
      const num = /^#?\d+$/.test(q) ? Number(q.replace("#", "")) : null;
      const like = `%${q}%`;
      const [orders, products, qrs] = await Promise.all([
        num !== null
          ? supabase.from("orders").select("id, number, customer_name, total").eq("number", num).limit(5)
          : supabase.from("orders").select("id, number, customer_name, total").or(`customer_name.ilike.${like},email.ilike.${like},phone.ilike.${like}`).limit(5),
        supabase.from("products").select("id, name, sku, price").is("deleted_at", null).or(`name.ilike.${like},sku.ilike.${like}`).limit(5),
        supabase.from("dynamic_qrs").select("id, label, slug").or(`label.ilike.${like},slug.ilike.${like}`).limit(5),
      ]);
      return { orders: orders.data ?? [], products: products.data ?? [], qrs: qrs.data ?? [] };
    },
  });

  const go = (to: string) => { onOpenChange(false); setTerm(""); void navigate({ to }); };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Buscar pedidos, produtos, clientes, funções..." value={term} onValueChange={setTerm} />
      <CommandList>
        <CommandEmpty>Nada encontrado.</CommandEmpty>
        <CommandGroup heading="Páginas e funções">
          {ALL_NAV.map((n) => (
            <CommandItem key={n.path} value={`${n.label} ${n.keywords ?? ""}`} onSelect={() => go(n.path)}>
              <n.icon className="mr-2 h-4 w-4" />{n.label}
            </CommandItem>
          ))}
        </CommandGroup>
        {results.data && results.data.orders.length > 0 && (
          <CommandGroup heading="Pedidos">
            {results.data.orders.map((o) => (
              <CommandItem key={o.id} value={`pedido ${o.number} ${o.customer_name} ${q}`} onSelect={() => go(`/admin/pedidos/${o.id}`)}>
                #{o.number} · {o.customer_name} · {brl(o.total)}
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {results.data && results.data.products.length > 0 && (
          <CommandGroup heading="Produtos">
            {results.data.products.map((p) => (
              <CommandItem key={p.id} value={`produto ${p.name} ${p.sku ?? ""} ${q}`} onSelect={() => go(`/admin/produtos/${p.id}`)}>
                {p.name}{p.sku ? ` · ${p.sku}` : ""}
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {results.data && results.data.qrs.length > 0 && (
          <CommandGroup heading="QR Codes">
            {results.data.qrs.map((r) => (
              <CommandItem key={r.id} value={`qr ${r.label} ${r.slug} ${q}`} onSelect={() => go("/admin/qrcodes")}>
                {r.label} · /q/{r.slug}
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </CommandDialog>
  );
}
