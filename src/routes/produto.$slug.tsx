import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Lock, Truck, Package, Factory, Minus, Plus, Check } from "lucide-react";
import { toast } from "sonner";
import { brl, getProduct, installments, pix, products } from "@/lib/products";
import { useCart } from "@/lib/cart";
import { ProductCard, SectionHead, Stars } from "@/components/shop";

export const Route = createFileRoute("/produto/$slug")({
  loader: ({ params }) => {
    const product = getProduct(params.slug);
    if (!product) throw notFound();
    return { slug: product.slug };
  },
  head: ({ loaderData }) => {
    const p = loaderData && getProduct(loaderData.slug);
    if (!p) return { meta: [{ title: "Produto não encontrado" }, { name: "robots", content: "noindex" }] };
    const schema = {
      "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.description,
      offers: { "@type": "Offer", priceCurrency: "BRL", price: p.price, availability: "https://schema.org/InStock" },
      aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating, reviewCount: p.reviews },
    };
    return {
      meta: [
        { title: `${p.name} — Superior Criativo` },
        { name: "description", content: p.tagline },
        { property: "og:title", content: p.name },
        { property: "og:description", content: p.tagline },
        { property: "og:type", content: "product" },
      ],
      scripts: [{ type: "application/ld+json", children: JSON.stringify(schema) }],
    };
  },
  component: ProductPage,
});

function ProductPage() {
  const { slug } = Route.useLoaderData();
  const p = getProduct(slug)!;
  const cart = useCart();
  const navigate = useNavigate();
  const [img, setImg] = useState(0);
  const [color, setColor] = useState<string>(p.colors[0]!);
  const [qty, setQty] = useState(1);
  const related = products.filter((x) => x.slug !== p.slug).slice(0, 4);

  const add = () => { cart.add(p.slug, color, qty); toast.success("Adicionado ao carrinho"); };

  return (
    <>
      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-6 md:grid-cols-2 md:gap-12 md:py-12">
        <div>
          <div className="overflow-hidden rounded-3xl border bg-surface">
            <img src={p.images[img]!} alt={p.name} width={800} height={1000} className="aspect-[4/5] w-full object-cover" />
          </div>
          <div className="mt-3 flex gap-3">
            {p.images.map((src, i) => (
              <button key={i} onClick={() => setImg(i)} aria-label={`Imagem ${i + 1}`}
                className={`h-20 w-20 overflow-hidden rounded-xl border-2 ${i === img ? "border-primary" : "border-transparent"}`}>
                <img src={src} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div className="md:sticky md:top-24 md:self-start">
          {p.badge && <span className="eyebrow">{p.badge}</span>}
          <h1 className="mt-2 text-3xl font-bold md:text-5xl">{p.name}</h1>
          <div className="mt-3 flex items-center gap-2 text-sm"><Stars rating={p.rating} /> <span>{p.rating.toFixed(1)}</span><span className="text-muted-foreground">({p.reviews} avaliações)</span></div>
          <div className="mt-6">
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-bold">{brl(p.price)}</span>
              {p.compareAt && <span className="text-lg text-muted-foreground line-through">{brl(p.compareAt)}</span>}
            </div>
            <p className="text-sm text-muted-foreground">{installments(p.price)}</p>
            <p className="mt-1 text-sm font-semibold text-primary">{brl(pix(p.price))} no Pix (5% off)</p>
          </div>

          <div className="mt-6">
            <p className="mb-2 text-sm font-semibold">Cor: <span className="text-muted-foreground">{color}</span></p>
            <div className="flex flex-wrap gap-2">
              {p.colors.map((c) => (
                <button key={c} onClick={() => setColor(c)}
                  className={`min-h-11 rounded-full border px-4 text-sm transition ${c === color ? "border-primary bg-primary/10 text-primary" : "hover:border-foreground/40"}`}>{c}</button>
              ))}
            </div>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <div className="flex items-center rounded-full border">
              <button aria-label="Diminuir" onClick={() => setQty(Math.max(1, qty - 1))} className="grid h-12 w-12 place-items-center"><Minus className="h-4 w-4" /></button>
              <span className="w-8 text-center font-semibold">{qty}</span>
              <button aria-label="Aumentar" onClick={() => setQty(qty + 1)} className="grid h-12 w-12 place-items-center"><Plus className="h-4 w-4" /></button>
            </div>
            <button onClick={() => { add(); cart.setOpen(true); }} className="btn btn-ghost flex-1">Adicionar ao carrinho</button>
          </div>
          <button onClick={() => { cart.add(p.slug, color, qty); navigate({ to: "/checkout" }); }} className="btn btn-primary mt-3 w-full">Comprar agora</button>

          <ul className="mt-6 grid grid-cols-2 gap-3 text-sm">
            {[[Lock, "Compra segura"], [Truck, "Envio para todo Brasil"], [Package, "Embalagem protegida"], [Factory, "Produção própria"]].map(([I, t]) => {
              const Icon = I as typeof Lock;
              return <li key={t as string} className="flex items-center gap-2 text-muted-foreground"><Icon className="h-4 w-4 text-primary" />{t as string}</li>;
            })}
          </ul>
          {p.categories.includes("personalizados") && <p className="mt-4 rounded-xl bg-surface p-3 text-sm">✦ Produzido especialmente para você.</p>}

          <div className="mt-10 border-t pt-8">
            <h2 className="text-xl font-bold">{p.tagline}</h2>
            <p className="mt-3 text-muted-foreground">{p.description}</p>
            <h3 className="mt-8 font-bold">Por que você vai gostar</h3>
            <ul className="mt-3 space-y-2">
              {p.benefits.map((b) => <li key={b} className="flex gap-2"><Check className="mt-0.5 h-5 w-5 shrink-0 text-primary" />{b}</li>)}
            </ul>
            <h3 className="mt-8 font-bold">Detalhes</h3>
            <dl className="mt-3 divide-y rounded-xl border text-sm">
              {[["Material", p.details.material], ["Dimensões", p.details.dimensions], ["Peso", p.details.weight], ["Cores", p.colors.join(", ")], ["Produção", p.details.production], ["Prazo", p.details.leadTime]].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 p-3"><dt className="text-muted-foreground">{k}</dt><dd className="text-right">{v}</dd></div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12">
        <SectionHead eyebrow="Recomendados" title="Combina com seu setup" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
          {related.map((r) => <ProductCard key={r.slug} p={r} />)}
        </div>
      </section>

      {/* Sticky mobile CTA */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t bg-background/95 p-3 backdrop-blur md:hidden">
        <div className="flex-1"><p className="text-xs text-muted-foreground">{p.name}</p><p className="font-bold">{brl(p.price)}</p></div>
        <button onClick={() => { cart.add(p.slug, color, qty); navigate({ to: "/checkout" }); }} className="btn btn-primary">Comprar agora</button>
      </div>
    </>
  );
}
