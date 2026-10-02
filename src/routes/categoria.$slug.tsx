import { createFileRoute, notFound } from "@tanstack/react-router";
import { byCategory, categories } from "@/lib/products";
import { ProductCard } from "@/components/shop";

export const Route = createFileRoute("/categoria/$slug")({
  loader: ({ params }) => {
    const cat = categories.find((c) => c.slug === params.slug);
    if (!cat) throw notFound();
    return { cat };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Categoria não encontrada" }, { name: "robots", content: "noindex" }] };
    const t = `${loaderData.cat.name} — Superior Criativo`;
    return {
      meta: [
        { title: t },
        { name: "description", content: `${loaderData.cat.blurb}. Produtos em impressão 3D com envio para todo o Brasil.` },
        { property: "og:title", content: t },
        { property: "og:description", content: loaderData.cat.blurb },
      ],
    };
  },
  component: CategoryPage,
});

function CategoryPage() {
  const { cat } = Route.useLoaderData();
  const list = byCategory(cat.slug);
  return (
    <section className="mx-auto max-w-7xl px-4 py-12">
      <p className="eyebrow mb-2">Categoria</p>
      <h1 className="mb-2 text-4xl font-bold md:text-5xl">{cat.name}</h1>
      <p className="mb-8 text-muted-foreground">{cat.blurb}</p>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
        {list.map((p) => <ProductCard key={p.slug} p={p} />)}
      </div>
    </section>
  );
}
