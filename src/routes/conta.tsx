import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/conta")({
  head: () => ({
    meta: [
      { title: "Minha conta — Superior Criativo" },
      { name: "description", content: "Acompanhe seus pedidos e rastreie sua entrega." },
      { property: "og:title", content: "Minha conta — Superior Criativo" },
      { property: "og:description", content: "Acompanhe seus pedidos Superior Criativo." },
    ],
  }),
  component: () => (
    <section className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-bold">Minha conta</h1>
      <p className="mt-2 text-muted-foreground">Rastreie seu pedido com o código recebido por e-mail.</p>
      <form className="mt-8 space-y-3" onSubmit={(e) => e.preventDefault()}>
        <input className="field" placeholder="E-mail" type="email" />
        <input className="field" placeholder="Número do pedido" />
        <button className="btn btn-primary w-full">Rastrear pedido</button>
      </form>
      <Link to="/produtos" className="mt-6 block text-center text-sm text-primary">Continuar comprando</Link>
    </section>
  ),
});
