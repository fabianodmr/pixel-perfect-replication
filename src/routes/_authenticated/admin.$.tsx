import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AdminLink } from "@/components/admin/admin-link";
import { ALL_NAV } from "@/components/admin/nav";
import { EmptyState, PageHeader, Panel, SkeletonRows } from "@/components/admin/ui";
import { supabase } from "@/integrations/supabase/client";
import { brl, fmtDate } from "@/lib/admin";

export const Route = createFileRoute("/_authenticated/admin/$")({
  component: AdminModulePage,
});

const EXTRA: Record<string, string> = {
  conta: "Minha conta",
  ajuda: "Ajuda",
};

const DESCRIPTIONS: Record<string, string> = {
  estoque: "Acompanhe os produtos com menor disponibilidade e priorize a reposição.",
  clientes: "Consulte os clientes identificados nos pedidos e os clientes das plaquinhas.",
  personalizados: "Organize os pedidos que precisam de orçamento, aprovação e produção personalizada.",
  descontos: "Central de campanhas e cupons para as vendas da loja.",
  marketing: "Acompanhe os canais e ações que trazem clientes para a Superior Criativo.",
  conteudo: "Gerencie os principais pontos de conteúdo da loja.",
  relatorios: "Tenha uma visão rápida do desempenho recente da operação.",
  financeiro: "Consulte o faturamento recente e os pedidos que ainda aguardam pagamento.",
  configuracoes: "Preferências e configurações administrativas do painel.",
  conta: "Dados e preferências da sua conta de administrador.",
  ajuda: "Encontre atalhos para as áreas mais importantes do painel.",
};

function AdminModulePage() {
  const { _splat } = Route.useParams();
  const key = (_splat ?? "").split("/")[0] ?? "";
  const item = ALL_NAV.find((navItem) => navItem.path === `/admin/${key}`);
  const title = item?.label ?? EXTRA[key] ?? "Módulo administrativo";
  const description = DESCRIPTIONS[key] ?? "Área administrativa da Superior Criativo.";

  const moduleData = useQuery({
    queryKey: ["admin-module", key],
    queryFn: async () => {
      if (key === "estoque") {
        const { data, error } = await supabase
          .from("products")
          .select("id,name,sku,stock,status")
          .is("deleted_at", null)
          .order("stock", { ascending: true })
          .limit(20);

        if (error) throw error;

        return {
          heading: "Estoque atual",
          rows: (data ?? []).map((product) => ({
            title: product.name,
            detail: `${product.stock} unidade(s)${product.sku ? ` · SKU ${product.sku}` : ""}`,
            value: product.stock <= 3 ? "Reposição necessária" : "Disponível",
            href: `/admin/produtos/${product.id}`,
          })),
        };
      }

      if (key === "clientes") {
        const { data, error } = await supabase
          .from("clients")
          .select("id,name,contact,created_at")
          .order("name")
          .limit(50);

        if (error) throw error;

        return {
          heading: "Clientes das plaquinhas",
          rows: (data ?? []).map((client) => ({
            title: client.name,
            detail: client.contact || "Sem contato cadastrado",
            value: fmtDate(client.created_at),
            href: "/admin/qrcodes",
          })),
        };
      }

      if (key === "relatorios" || key === "financeiro") {
        const { data, error } = await supabase
          .from("orders")
          .select("id,number,customer_name,total,status,created_at,payment_status")
          .order("created_at", { ascending: false })
          .limit(50);

        if (error) throw error;

        return {
          heading: "Pedidos recentes",
          rows: (data ?? []).map((order) => ({
            title: `#${order.number} · ${order.customer_name}`,
            detail: `${fmtDate(order.created_at)} · ${order.status}`,
            value: brl(order.total),
            href: `/admin/pedidos/${order.id}`,
          })),
        };
      }

      return {
        heading: "Atalhos do painel",
        rows: [],
      };
    },
    enabled: ["estoque", "clientes", "relatorios", "financeiro"].includes(key),
  });

  const shortcuts = [
    { label: "Pedidos", href: "/admin/pedidos" },
    { label: "Produtos", href: "/admin/produtos" },
    { label: "QR Codes", href: "/admin/qrcodes" },
    { label: "Atividades", href: "/admin/atividades" },
  ];

  return (
    <>
      <PageHeader title={title} subtitle={description} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {shortcuts.map((shortcut) => (
          <Panel key={shortcut.href}>
            <AdminLink href={shortcut.href} className="font-semibold text-primary hover:underline">
              {shortcut.label}
            </AdminLink>
            <p className="mt-1 text-xs text-muted-foreground">Abrir módulo</p>
          </Panel>
        ))}
      </div>

      {moduleData.isLoading ? (
        <div className="mt-6">
          <SkeletonRows rows={6} />
        </div>
      ) : moduleData.isError ? (
        <div className="mt-6">
          <EmptyState title="Não foi possível carregar os dados" text="Confira sua conexão e tente novamente." />
        </div>
      ) : moduleData.data?.rows.length ? (
        <Panel title={moduleData.data.heading} className="mt-6 overflow-hidden p-0">
          <div className="divide-y">
            {moduleData.data.rows.map((row) => (
              <AdminLink
                key={`${row.title}-${row.detail}`}
                href={row.href}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-muted/30"
              >
                <div>
                  <p className="font-semibold">{row.title}</p>
                  <p className="text-xs text-muted-foreground">{row.detail}</p>
                </div>
                <span className="text-sm font-semibold text-primary">{row.value}</span>
              </AdminLink>
            ))}
          </div>
        </Panel>
      ) : (
        <div className="mt-6">
          <EmptyState
            title={`${title} está configurado`}
            text="Use os atalhos acima para continuar a operação. Os dados deste módulo serão centralizados aqui conforme forem registrados no painel."
            action={
              <AdminLink href="/admin" className="btn btn-primary">
                Voltar ao início
              </AdminLink>
            }
          />
        </div>
      )}
    </>
  );
}
