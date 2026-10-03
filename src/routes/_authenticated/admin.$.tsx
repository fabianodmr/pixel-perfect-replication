import { createFileRoute, Link } from "@tanstack/react-router";
import { ALL_NAV } from "@/components/admin/nav";
import { EmptyState, PageHeader } from "@/components/admin/ui";

export const Route = createFileRoute("/_authenticated/admin/$")({
  component: ComingSoon,
});

const EXTRA: Record<string, string> = { conta: "Minha conta", ajuda: "Ajuda" };

function ComingSoon() {
  const { _splat } = Route.useParams();
  const key = (_splat ?? "").split("/")[0] ?? "";
  const item = ALL_NAV.find((n) => n.path === `/admin/${key}`);
  const title = item?.label ?? EXTRA[key] ?? "Página";
  return (
    <>
      <PageHeader title={title} />
      <EmptyState
        title="Este módulo está nas próximas etapas"
        text="Pedidos, Produtos, Produção, QR Codes e Atividades já estão funcionando. Este módulo será liberado em seguida, ligado aos dados que você já está registrando."
        action={<Link to="/admin" className="btn btn-primary">Voltar ao início</Link>}
      />
    </>
  );
}
