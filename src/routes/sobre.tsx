import { createFileRoute } from "@tanstack/react-router";
import { WA_DEFAULT, waLink } from "@/lib/products";

export const Route = createFileRoute("/sobre")({
  head: () => ({
    meta: [
      { title: "Sobre nós — Superior Criativo" },
      { name: "description", content: "Conheça a Superior Criativo: produção própria de peças em impressão 3D para gamers, geeks e criadores." },
      { property: "og:title", content: "Sobre nós — Superior Criativo" },
      { property: "og:description", content: "Ideias que saem da tela e viram realidade." },
    ],
  }),
  component: () => (
    <section className="mx-auto max-w-3xl px-4 py-16">
      <p className="eyebrow mb-2">Sobre nós</p>
      <h1 className="text-4xl font-bold md:text-5xl">Ideias que saem da tela e viram realidade.</h1>
      <p className="mt-6 text-lg text-muted-foreground">
        A Superior Criativo cria peças decorativas e funcionais em impressão 3D para gamers, fãs de cultura pop e quem quer um espaço com personalidade. Cada produto é modelado, impresso, finalizado e revisado por nós.
      </p>
      <h2 className="mt-12 text-2xl font-bold">Trocas e devoluções</h2>
      <p className="mt-2 text-muted-foreground">Você tem 7 dias após o recebimento para solicitar troca ou devolução de produtos de pronta-entrega. Personalizados só são trocados em caso de defeito.</p>
      <h2 className="mt-10 text-2xl font-bold">Contato</h2>
      <a href={waLink(WA_DEFAULT)} target="_blank" rel="noreferrer" className="btn btn-primary mt-4">Falar pelo WhatsApp</a>
    </section>
  ),
});
