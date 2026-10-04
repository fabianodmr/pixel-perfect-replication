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
  estoque: "Acompanhe produtos, materiais e itens que precisam de reposição.",
  clientes: "Consulte clientes, contatos e histórico da operação.",
  personalizados: "Organize solicitações de orçamento e produção personalizada.",
  descontos: "Gerencie campanhas, cupons e condições especiais de venda.",
  marketing: "Acompanhe campanhas e canais de aquisição da loja.",
  conteudo: "Gerencie banners, perguntas frequentes e conteúdos da loja.",
  relatorios: "Analise vendas, pedidos e desempenho recente da operação.",
  financeiro: "Consulte faturamento, pagamentos pendentes e pedidos recebidos.",
  configuracoes: "Consulte as configurações administrativas da loja.",
  conta: "Dados e preferências da sua conta de administrador.",
  ajuda: "Encontre atalhos e orientações para operar o painel.",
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
          .select("id,name,sku,stock,min_stock,status")
          .is("deleted_at", null)
          .order("stock", { ascending: true })
          .limit(50);
        if (error) throw error;

        return {
          heading: "Estoque de produtos",
          rows: (data ?? []).map((product) => ({
            title: product.name,
            detail: `${product.stock} unidade(s)${product.sku ? ` · SKU ${product.sku}` : ""}`,
            value: product.stock <= product.min_stock ? "Reposição necessária" : "Disponível",
            href: `/admin/produtos/${product.id}`,
          })),
        };
      }

      if (key === "clientes") {
        const { data, error } = await supabase
          .from("clients")
          .select("id,name,contact,created_at")
          .order("name")
          .limit(100);
        if (error) throw error;

        return {
          heading: "Clientes cadastrados",
          rows: (data ?? []).map((client) => ({
            title: client.name,
            detail: client.contact || "Sem contato cadastrado",
            value: fmtDate(client.created_at),
            href: "/admin/qrcodes",
          })),
        };
      }

      if (key === "personalizados") {
        const { data, error } = await supabase
          .from("custom_requests")
          .select("id,name,description,status,quote_status,created_at")
          .order("created_at", { ascending: false })
          .limit(50);
        if (error) throw error;

        return {
          heading: "Solicitações personalizadas",
          rows: (data ?? []).map((request) => ({
            title: request.name,
            detail: `${request.status} · ${request.quote_status} · ${request.description.slice(0, 70)}`,
            value: fmtDate(request.created_at),
            href: "/admin/personalizados",
          })),
        };
      }

      if (key === "descontos") {
        const { data, error } = await supabase
          .from("discounts")
          .select("id,name,code,type,value,active,uses")
          .order("created_at", { ascending: false });
        if (error) throw error;

        return {
          heading: "Descontos e cupons",
          rows: (data ?? []).map((discount) => ({
            title: discount.name,
            detail: `${discount.code || "Automático"} · ${discount.type} · ${discount.uses} uso(s)`,
            value: discount.active ? "Ativo" : "Inativo",
            href: "/admin/descontos",
          })),
        };
      }

      if (key === "marketing") {
        const { data, error } = await supabase
          .from("campaigns")
          .select("id,name,channel,spend,starts_at,ends_at")
          .order("created_at", { ascending: false });
        if (error) throw error;

        return {
          heading: "Campanhas",
          rows: (data ?? []).map((campaign) => ({
            title: campaign.name,
            detail: `${campaign.channel} · Investimento ${brl(campaign.spend)}`,
            value: campaign.starts_at ? fmtDate(campaign.starts_at) : "Sem início",
            href: "/admin/marketing",
          })),
        };
      }

      if (key === "conteudo") {
        const [banners, faqs] = await Promise.all([
          supabase.from("banners").select("id,title,active,created_at").order("created_at", { ascending: false }),
          supabase.from("faqs").select("id,question,active,created_at").order("position"),
        ]);
        if (banners.error) throw banners.error;
        if (faqs.error) throw faqs.error;

        return {
          heading: "Conteúdo publicado",
          rows: [
            ...(banners.data ?? []).map((banner) => ({
              title: `Banner: ${banner.title}`,
              detail: banner.active ? "Publicado na loja" : "Desativado",
              value: fmtDate(banner.created_at),
              href: "/admin/conteudo",
            })),
            ...(faqs.data ?? []).map((faq) => ({
              title: `FAQ: ${faq.question}`,
              detail: faq.active ? "Publicado na loja" : "Desativado",
              value: fmtDate(faq.created_at),
              href: "/admin/conteudo",
            })),
          ],
        };
      }

      if (key === "configuracoes") {
        const { data, error } = await supabase
          .from("settings")
          .select("key,updated_at")
          .order("key");
        if (error) throw error;

        return {
          heading: "Configurações salvas",
          rows: (data ?? []).map((setting) => ({
            title: setting.key,
            detail: "Configuração disponível para edição",
            value: fmtDate(setting.updated_at),
            href: "/admin/configuracoes",
          })),
        };
      }

      if (key === "relatorios" || key === "financeiro") {
        const { data, error } = await supabase
          .from("orders")
          .select("id,number,customer_name,total,status,created_at,payment_status")
          .order("created_at", { ascending: false })
          .limit(100);
        if (error) throw error;

        return {
          heading: key === "financeiro" ? "Pedidos e recebimentos" : "Relatório de pedidos",
          rows: (data ?? []).map((order) => ({
            title: `#${order.number} · ${order.customer_name}`,
            detail: `${fmtDate(order.created_at)} · ${order.status} · Pagamento ${order.payment_status}`,
            value: brl(order.total),
            href: `/admin/pedidos/${order.id}`,
          })),
        };
      }

      if (key === "conta") {
        return {
          heading: "Minha conta",
          rows: [
            {
              title: "Perfil administrativo",
              detail: "Gerencie sua conta pelo menu do perfil no topo do painel.",
              value: "Ativo",
              href: "/admin",
            },
          ],
        };
      }

      if (key === "ajuda") {
        return {
          heading: "Atalhos úteis",
          rows: [
            { title: "Buscar no painel", detail: "Use Ctrl+K ou Cmd+K para abrir a busca rápida.", value: "Ctrl K", href: "/admin" },
            { title: "Gerenciar pedidos", detail: "Atualize pagamentos, produção e envio.", value: "Abrir", href: "/admin/pedidos" },
            { title: "Gerenciar produtos", detail: "Consulte catálogo e estoque.", value: "Abrir", href: "/admin/produtos" },
            { title: "Gerenciar QR Codes", detail: "Atualize destinos e acompanhe leituras.", value: "Abrir", href: "/admin/qrcodes" },
          ],
        };
      }

      return {
        heading: "Atalhos do painel",
        rows: [
          { title: "Pedidos", detail: "Acompanhe vendas e produção.", value: "Abrir", href: "/admin/pedidos" },
          { title: "Produtos", detail: "Gerencie o catálogo da loja.", value: "Abrir", href: "/admin/produtos" },
          { title: "QR Codes", detail: "Gerencie QR Codes fixos.", value: "Abrir", href: "/admin/qrcodes" },
          { title: "Atividades", detail: "Consulte o histórico administrativo.", value: "Abrir", href: "/admin/atividades" },
        ],
      };
    },
    enabled: true,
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
            title={`Nenhum registro em ${title.toLowerCase()}`}
            text="Quando houver dados cadastrados, eles aparecerão nesta área do painel."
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
