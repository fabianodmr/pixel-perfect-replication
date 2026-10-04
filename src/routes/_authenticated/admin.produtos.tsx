import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { AdminLink } from "@/components/admin/admin-link";
import { EmptyState, PageHeader, Panel, SkeletonRows, StatusBadge } from "@/components/admin/ui";
import { PRODUCT_STATUS, brl } from "@/lib/admin";

export const Route = createFileRoute("/_authenticated/admin/produtos")({
  component: ProductsPage,
});

function ProductsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const products = useQuery({
    queryKey: ["admin-products"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("id,name,sku,category,price,stock,status,updated_at")
        .is("deleted_at", null)
        .order("updated_at", { ascending: false });

      if (error) throw error;
      return data ?? [];
    },
  });

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return (products.data ?? []).filter((product) => {
      const matchesStatus = !status || product.status === status;
      const matchesSearch =
        !term ||
        product.name.toLowerCase().includes(term) ||
        product.sku?.toLowerCase().includes(term) ||
        product.category?.toLowerCase().includes(term);

      return matchesStatus && matchesSearch;
    });
  }, [products.data, search, status]);

  return (
    <>
      <PageHeader
        title="Produtos"
        subtitle="Gerencie o catálogo que aparece na loja."
        actions={
          <AdminLink href="/admin/produtos/novo" className="btn btn-primary">
            <Plus className="h-4 w-4" /> Adicionar produto
          </AdminLink>
        }
      />

      <Panel className="mb-4">
        <div className="grid gap-3 md:grid-cols-[1fr_220px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Buscar por nome, SKU ou categoria"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <select
            className="h-9 rounded-md border bg-card px-3 text-sm"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            aria-label="Filtrar por status"
          >
            <option value="">Todos os status</option>
            {Object.entries(PRODUCT_STATUS).map(([value, item]) => (
              <option key={value} value={value}>{item.label}</option>
            ))}
          </select>
        </div>
      </Panel>

      {products.isLoading ? (
        <SkeletonRows />
      ) : products.isError ? (
        <EmptyState title="Erro ao carregar produtos" text="Tente novamente em alguns instantes." />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Nenhum produto encontrado"
          text="Cadastre o primeiro produto para começar a montar seu catálogo."
          action={<AdminLink href="/admin/produtos/novo" className="btn btn-primary">Adicionar produto</AdminLink>}
        />
      ) : (
        <Panel className="overflow-x-auto p-0">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Produto</th>
                <th className="px-4 py-3">Categoria</th>
                <th className="px-4 py-3">Preço</th>
                <th className="px-4 py-3">Estoque</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.map((product) => (
                <tr key={product.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <AdminLink href={`/admin/produtos/${product.id}`} className="font-semibold text-primary hover:underline">
                      {product.name}
                    </AdminLink>
                    {product.sku && <p className="text-xs text-muted-foreground">SKU: {product.sku}</p>}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{product.category || "Sem categoria"}</td>
                  <td className="px-4 py-3 font-semibold">{brl(product.price)}</td>
                  <td className={`px-4 py-3 ${product.stock <= 3 ? "font-semibold text-destructive" : ""}`}>{product.stock}</td>
                  <td className="px-4 py-3"><StatusBadge map={PRODUCT_STATUS} value={product.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      )}
    </>
  );
}