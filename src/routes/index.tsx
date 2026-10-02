import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, Factory, Sparkles, Palette, Truck, ChevronDown } from "lucide-react";
import hero from "@/assets/hero.jpg";
import processImg from "@/assets/process.jpg";
import { categories, products, reviews } from "@/lib/products";
import { ProductCard, SectionHead, Stars } from "@/components/shop";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Superior Criativo — Seu setup merece algo fora do comum" },
      { name: "description", content: "Produtos gamer, geek, decoração e presentes personalizados em impressão 3D. Produção própria e envio para todo o Brasil." },
      { property: "og:title", content: "Superior Criativo — Seu setup merece algo fora do comum" },
      { property: "og:description", content: "Peças gamer, geek e personalizadas feitas em impressão 3D com produção própria." },
    ],
  }),
  component: Home,
});

export const faqs = [
  ["Quanto tempo demora para produzir?", "Produtos de pronta-entrega saem em até 3 dias úteis. Personalizados levam de 5 a 10 dias úteis, dependendo da complexidade."],
  ["Vocês enviam para todo o Brasil?", "Sim! Enviamos para todos os estados com embalagem protegida e código de rastreio."],
  ["Posso escolher outra cor?", "Sim. A maioria dos produtos tem opções de cor, e para cores especiais é só falar com a gente."],
  ["Os produtos são feitos por impressão 3D?", "Sim. Todas as peças são modeladas, impressas e finalizadas por nós, com controle de qualidade antes do envio."],
  ["Como funcionam os produtos personalizados?", "Você conta sua ideia, nós avaliamos e enviamos valor e prazo. A produção só começa depois da sua aprovação."],
  ["Posso enviar uma imagem como referência?", "Pode e deve! Aceitamos fotos, desenhos, links e PDFs no formulário de personalizados."],
  ["Vocês fazem produtos para empresas?", "Sim, produzimos brindes, placas, displays e peças com logo para empresas, eventos e criadores."],
  ["Posso pedir várias unidades?", "Claro. Para pedidos em quantidade, enviamos um orçamento especial."],
];

const diffs = [
  { icon: Factory, t: "Produção própria", d: "Cada peça é produzida e revisada por nós." },
  { icon: Sparkles, t: "Feito com cuidado", d: "Acabamento e controle de qualidade antes do envio." },
  { icon: Palette, t: "Personalização", d: "Transformamos ideias em peças exclusivas." },
  { icon: Truck, t: "Envio para todo o Brasil", d: "Embalagem segura e acompanhamento do pedido." },
];

const steps = ["Modelagem", "Impressão 3D", "Acabamento", "Revisão", "Embalagem", "Envio"];

function Home() {
  const best = products.slice(0, 4);
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <img src={hero} alt="Suporte de controle Superior Criativo em setup gamer escuro" width={1600} height={1008}
          className="absolute inset-0 h-full w-full object-cover object-[70%_center]" />
        <div className="hero-fade absolute inset-0" />
        <div className="bottom-fade absolute inset-0" />
        <div className="relative mx-auto flex min-h-[78vh] max-w-7xl flex-col justify-end px-4 pb-14 pt-32 md:justify-center md:pb-0">
          <p className="eyebrow mb-4">Impressão 3D • Gamer • Geek • Decoração</p>
          <h1 className="max-w-2xl text-5xl font-bold leading-[1.02] md:text-7xl">
            Seu setup merece algo <span className="text-primary">fora do comum.</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg text-muted-foreground">
            Produtos criativos, peças gamer e itens personalizados feitos para transformar seu espaço.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/produtos" className="btn btn-primary">Ver produtos <ArrowRight className="h-4 w-4" /></Link>
            <Link to="/personalizados" className="btn btn-ghost">Pedir personalizado</Link>
          </div>
          <p className="mt-6 text-sm text-muted-foreground">Produção própria • Envio para todo o Brasil • Personalização disponível</p>
        </div>
      </section>

      {/* CATEGORIAS */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <SectionHead eyebrow="Categorias" title="Encontre sua próxima peça" />
        <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-5 md:overflow-visible md:px-0">
          {categories.map((c) => (
            <Link key={c.slug} to={c.slug === "personalizados" ? "/personalizados" : "/categoria/$slug"} params={{ slug: c.slug }}
              className="group relative aspect-[3/4] w-[62vw] shrink-0 snap-start overflow-hidden rounded-2xl border md:w-auto">
              <img src={c.image} alt={c.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              <div className="bottom-fade absolute inset-0" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <h3 className="text-lg font-bold">{c.name}</h3>
                <p className="text-xs text-muted-foreground">{c.blurb}</p>
                <ArrowRight className="mt-2 h-4 w-4 text-primary transition group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* MAIS VENDIDOS */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <SectionHead eyebrow="Mais vendidos" title="Os favoritos da comunidade"
          action={<Link to="/produtos" className="hidden items-center gap-1 text-sm text-primary sm:flex">Ver todos <ArrowRight className="h-4 w-4" /></Link>} />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
          {best.map((p) => <ProductCard key={p.slug} p={p} />)}
        </div>
      </section>

      {/* PERSONALIZADOS CTA */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="relative overflow-hidden rounded-3xl border bg-card p-8 md:p-14">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
          <div className="relative grid gap-10 md:grid-cols-2 md:items-center">
            <div>
              <p className="eyebrow mb-3">Personalizados</p>
              <h2 className="text-4xl font-bold md:text-5xl">Tem uma ideia? A gente transforma em peça.</h2>
              <p className="mt-4 text-muted-foreground">Quer um produto exclusivo, uma peça para sua empresa, presente, setup ou projeto pessoal? Conte sua ideia para a gente.</p>
              <Link to="/personalizados" className="btn btn-primary mt-8">Solicitar personalizado <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <div className="flex flex-wrap gap-2">
              {["Suporte personalizado", "Nome / nickname", "Logo", "Decoração", "Peça gamer", "Para empresas", "Presente", "Projeto exclusivo"].map((t) => (
                <span key={t} className="rounded-full border bg-surface px-4 py-2.5 text-sm">{t}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PROVA SOCIAL */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <SectionHead eyebrow="Avaliações" title="Quem compra, recomenda." />
        <div className="grid gap-4 md:grid-cols-3">
          {reviews.map((r) => (
            <figure key={r.name} className="flex flex-col rounded-2xl border bg-card p-6">
              <Stars rating={r.rating} />
              <blockquote className="mt-4 flex-1 text-lg leading-snug">“{r.text}”</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <img src={r.image} alt={r.product} loading="lazy" className="h-12 w-12 rounded-lg object-cover" />
                <div className="text-sm">
                  <p className="font-semibold">{r.name}</p>
                  <p className="flex items-center gap-1 text-xs text-success"><BadgeCheck className="h-3.5 w-3.5" /> Compra verificada</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* DIFERENCIAIS */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border md:grid-cols-4">
          {diffs.map((d) => (
            <div key={d.t} className="bg-background p-6">
              <d.icon className="h-7 w-7 text-primary" />
              <h3 className="mt-4 font-bold">{d.t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{d.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* COMO É FEITO */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-10 md:grid-cols-2 md:items-center">
          <img src={processImg} alt="Impressora 3D produzindo peça" loading="lazy" className="aspect-[4/3] w-full rounded-3xl object-cover" />
          <div>
            <p className="eyebrow mb-3">Como é feito</p>
            <h2 className="text-4xl font-bold">Trabalho e cuidado em cada camada.</h2>
            <ol className="mt-8 grid grid-cols-2 gap-3">
              {steps.map((s, i) => (
                <li key={s} className="flex items-center gap-3 rounded-xl border bg-card p-4">
                  <span className="font-display text-2xl font-bold text-primary">0{i + 1}</span>
                  <span className="font-medium">{s}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 py-12">
        <SectionHead eyebrow="Dúvidas" title="Perguntas frequentes" />
        <div className="divide-y rounded-2xl border">
          {faqs.map(([q, a]) => (
            <details key={q} className="group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                {q}<ChevronDown className="h-5 w-5 shrink-0 text-primary transition group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-muted-foreground">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
