import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { AdminLink } from "@/components/admin/admin-link";
import { EmptyState, PageHeader, Panel, Pager, SkeletonRows, StatusBadge } from "@/components/admin/ui";
import { ORDER_STATUS, brl, fmtDate } from "@/lib/admin";

export const Route = createFileRoute("/_authenticated/admin/pedidos")({
  component: OrdersPage,
});

function OrdersPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);

  const orders = useQuery({
    queryKey: ["admin-orders"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("id,number,customer_name,email,total,status,payment_status,created_at")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data ?? [];
    },
  });

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return (orders.data ?? []).filter((order) => {
      const matchesStatus = !status || order.status === status;
      const matchesSearch =
        !term ||
        order.customer_name.toLowerCase().includes(term) ||
        order.email?.toLowerCase().includes(term) ||
        String(order.number).includes(term);

      return matchesStatus && matchesSearch;
    });
  }, [orders.data, search, status]);

  const visible = filtered.slice(page * pageSize, (page + 1) * pageSize);

  return (
    <>
      <PageHeader title="Pedidos" subtitle="Acompanhe vendas, pagamentos e produção." />

      <Panel className="mb-4">
        <div className="grid gap-3 md:grid-cols-[1fr_220px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Buscar por número, cliente ou e-mail"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(0);
              }}
            />
          </div>
          <select
            className="h-9 rounded-md border bg-card px-3 text-sm"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(0);
            }}
            aria-label="Filtrar por status"
          >
            <option value="">Todos os status</option>
            {Object.entries(ORDER_STATUS).map(([value, item]) => (
              <option key={value} value={value}>{item.label}</option>
            ))}
          </select>
        </div>
      </Panel>

      {orders.isLoading ? (
        <SkeletonRows />
      ) : orders.isError ? (
        <EmptyState title="Erro ao carregar pedidos" text="Tente novamente em alguns instantes." />
      ) : filtered.length === 0 ? (
        <EmptyState title="Nenhum pedido encontrado" text="Os pedidos criados pela loja aparecerão aqui." />
      ) : (
        <>
          <Panel className="overflow-x-auto p-0">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="border-b bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Pedido</th>
                  <th className="px-4 py-3">Cliente</th>
                  <th className="px-4 py-3">Data</th>
                  <th className="px-4 py-3">Pagamento</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {visible.map((order) => (
                  <tr key={order.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <AdminLink href={`/admin/pedidos/${order.id}`} className="font-semibold text-primary hover:underline">
                        #{order.number}
                      </AdminLink>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{order.customer_name}</p>
                      {order.email && <p className="text-xs text-muted-foreground">{order.email}</p>}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{fmtDate(order.created_at)}</td>
                    <td className="px-4 py-3 capitalize text-muted-foreground">{order.payment_status === "paid" ? "Pago" : "Pendente"}</td>
                    <td className="px-4 py-3"><StatusBadge map={ORDER_STATUS} value={order.status} /></td>
                    <td className="px-4 py-3 text-right font-semibold">{brl(order.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>
          <Pager
            page={page}
            pageSize={pageSize}
            total={filtered.length}
            onPage={setPage}
            onSize={(size) => {
              setPageSize(size);
              setPage(0);
            }}
          />
        </>
      )}
    </>
  );
}