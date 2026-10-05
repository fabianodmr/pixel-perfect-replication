import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Package, ShoppingBag, Users, Wallet } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { AdminLink } from "@/components/admin/admin-link";
import { EmptyState, PageHeader, Panel, SkeletonRows, StatusBadge } from "@/components/admin/ui";
import { ORDER_STATUS, brl, fmtDate } from "@/lib/admin";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: DashboardPage,
});

function DashboardPage() {
  const dashboard = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: async () => {
      const [orders, products, customers] = await Promise.all([
        supabase
          .from("orders")
          .select("id,number,customer_name,total,status,created_at")
          .order("created_at", { ascending: false })
          .limit(8),
        supabase
          .from("products")
          .select("id,name,stock,status")
          .is("deleted_at", null)
          .order("stock", { ascending: true })
          .limit(5),
        supabase
          .from("orders")
          .select("email")
          .not("email", "is", null),
      ]);

      if (orders.error) throw orders.error;
      if (products.error) throw products.error;
      if (customers.error) throw customers.error;

      const revenue = (orders.data ?? [])
        .filter((order) => !["cancelled", "refunded"].includes(order.status))
        .reduce((sum, order) => sum + Number(order.total), 0);

      return {
        orders: orders.data ?? [],
        products: products.data ?? [],
        revenue,
        customers: new Set((customers.data ?? []).map((customer) => customer.email)).size,
      };
    },
  });

  if (dashboard.isLoading) {
    return (
      <>
        <PageHeader title="Início" subtitle="Visão geral da sua operação." />
        <SkeletonRows rows={4} />
      </>
    );
  }

  if (dashboard.isError) {
    return <EmptyState title="Não foi possível carregar o painel" text="Tente novamente em alguns instantes." />;
  }

  const data = dashboard.data;
  if (!data) return null;
  const stats = [
    { label: "Vendas recentes", value: brl(data.revenue), icon: Wallet },
    { label: "Pedidos recentes", value: data.orders.length, icon: Package },
    { label: "Clientes identificados", value: data.customers, icon: Users },
    { label: "Produtos cadastrados", value: data.products.length, icon: ShoppingBag },
  ];

  return (
    <>
      <PageHeader
        title="Início"
        subtitle="Acompanhe pedidos, produtos e os pontos que precisam da sua atenção."
        actions={<AdminLink href="/admin/pedidos" className="btn btn-primary">Ver pedidos</AdminLink>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <Panel key={label} className="flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="mt-1 text-xl font-bold">{value}</p>
            </div>
          </Panel>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Panel
          title="Pedidos recentes"
          action={<AdminLink href="/admin/pedidos" className="text-sm font-semibold text-primary">Ver todos</AdminLink>}
        >
          {data.orders.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Nenhum pedido registrado ainda.</p>
          ) : (
            <div className="divide-y">
              {data.orders.map((order) => (
                <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-semibold">#{order.number} · {order.customer_name}</p>
                    <p className="text-xs text-muted-foreground">{fmtDate(order.created_at)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge map={ORDER_STATUS} value={order.status} />
                    <span className="text-sm font-semibold">{brl(order.total)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel
          title="Estoque baixo"
          action={<AdminLink href="/admin/produtos" className="text-sm font-semibold text-primary">Produtos</AdminLink>}
        >
          {data.products.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Nenhum produto cadastrado.</p>
          ) : (
            <div className="divide-y">
              {data.products.map((product) => (
                <div key={product.id} className="flex items-center justify-between gap-3 py-3">
                  <p className="truncate text-sm font-medium">{product.name}</p>
                  <span className={product.stock <= 3 ? "text-sm font-semibold text-destructive" : "text-sm text-muted-foreground"}>
                    {product.stock} un.
                  </span>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </>
  );
}