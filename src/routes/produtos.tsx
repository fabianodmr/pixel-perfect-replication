import { createFileRoute } from "@tanstack/react-router";
import { products } from "@/lib/products";
import { ProductCard } from "@/components/shop";

export const Route = createFileRoute("/produtos")({
  head: () => ({
    meta: [
      { title: "Todos os produtos — Superior Criativo" },
      { name: "description", content: "Suportes gamer, colecionáveis geek, decoração e presentes em impressão 3D." },
      { property: "og:title", content: "Todos os produtos — Superior Criativo" },
      { property: "og:description", content: "Explore peças gamer, geek e de decoração feitas em impressão 3D." },
    ],
  }),
  component: () => (
    <section className="mx-auto max-w-7xl px-4 py-12">
      <p className="eyebrow mb-2">Loja</p>
      <h1 className="mb-8 text-4xl font-bold md:text-5xl">Todos os produtos</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
        {products.map((p) => <ProductCard key={p.slug} p={p} />)}
      </div>
    </section>
  ),
});
