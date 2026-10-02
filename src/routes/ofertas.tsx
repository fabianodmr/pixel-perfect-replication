import { createFileRoute } from "@tanstack/react-router";
import { products } from "@/lib/products";
import { ProductCard } from "@/components/shop";

export const Route = createFileRoute("/ofertas")({
  head: () => ({
    meta: [
      { title: "Ofertas — Superior Criativo" },
      { name: "description", content: "Produtos gamer e de decoração em impressão 3D com preço especial." },
      { property: "og:title", content: "Ofertas — Superior Criativo" },
      { property: "og:description", content: "Descontos reais em peças selecionadas." },
    ],
  }),
  component: () => {
    const list = products.filter((p) => p.compareAt);
    return (
      <section className="mx-auto max-w-7xl px-4 py-12">
        <p className="eyebrow mb-2">Preço especial</p>
        <h1 className="mb-2 text-4xl font-bold md:text-5xl">Ofertas</h1>
        <p className="mb-8 text-muted-foreground">Pague no Pix e ganhe mais 5% de desconto.</p>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
          {list.map((p) => <ProductCard key={p.slug} p={p} />)}
        </div>
      </section>
    );
  },
});
