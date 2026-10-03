import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AdminShell } from "@/components/admin/shell";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Painel administrativo | Superior Criativo" },
      { name: "description", content: "Gestão de pedidos, produtos, produção 3D e QR Codes da Superior Criativo." },
      { property: "og:title", content: "Painel administrativo | Superior Criativo" },
      { property: "og:description", content: "Gestão interna da Superior Criativo." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminLayout,
});

function AdminLayout() {
  const { user } = Route.useRouteContext();
  // UI gate only — every table is protected by admin-only RLS on the server.
  const isAdmin = useQuery({
    queryKey: ["is-admin", user.id],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
      if (error) throw error;
      return Boolean(data);
    },
  });

  if (isAdmin.isLoading) {
    return <div className="admin-root admin-light grid min-h-screen place-items-center text-sm text-muted-foreground">Carregando painel...</div>;
  }
  if (!isAdmin.data) {
    return (
      <div className="admin-root admin-light grid min-h-screen place-items-center px-4 text-center">
        <div>
          <h1 className="text-xl font-bold">Sem acesso ao painel</h1>
          <p className="mt-2 text-sm text-muted-foreground">Sua conta ({user.email}) ainda não tem permissão de administrador. Peça a um administrador para liberar.</p>
          <Link to="/" className="btn btn-ghost mt-6">Voltar à loja</Link>
        </div>
      </div>
    );
  }
  return (
    <AdminShell email={user.email ?? ""}>
      <Outlet />
    </AdminShell>
  );
}
