import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Lock, QrCode, CreditCard, CheckCircle2 } from "lucide-react";
import { useCart } from "@/lib/cart";
import { brl, FREE_SHIPPING, pix } from "@/lib/products";
import { Logo } from "@/components/layout";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Finalizar compra — Superior Criativo" },
      { name: "description", content: "Checkout seguro com Pix ou cartão em até 3x sem juros." },
      { property: "og:title", content: "Finalizar compra — Superior Criativo" },
      { property: "og:description", content: "Checkout seguro Superior Criativo." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Checkout,
});

function Checkout() {
  const cart = useCart();
  const [method, setMethod] = useState<"pix" | "card">("pix");
  const [done, setDone] = useState(false);
  const shipping = cart.subtotal >= FREE_SHIPPING || cart.subtotal === 0 ? 0 : 24.9;
  const total = (method === "pix" ? pix(cart.subtotal) : cart.subtotal) + shipping;

  return (
    <div className="min-h-screen">
      <header className="border-b">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <Logo />
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><Lock className="h-3.5 w-3.5 text-success" /> Compra segura</span>
        </div>
      </header>
      {done ? (
        <div className="mx-auto max-w-md px-4 py-20 text-center">
          <CheckCircle2 className="mx-auto h-14 w-14 text-success" />
          <h1 className="mt-4 text-3xl font-bold">Pedido recebido!</h1>
          <p className="mt-2 text-muted-foreground">Enviamos os detalhes para seu e-mail. Obrigado por comprar com a gente.</p>
          <Link to="/" className="btn btn-primary mt-8">Voltar à loja</Link>
        </div>
      ) : cart.lines.length === 0 ? (
        <div className="mx-auto max-w-md px-4 py-20 text-center">
          <h1 className="text-2xl font-bold">Seu carrinho está vazio</h1>
          <Link to="/produtos" className="btn btn-primary mt-6">Ver produtos</Link>
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); cart.clear(); setDone(true); }} className="mx-auto grid max-w-5xl gap-8 px-4 py-8 md:grid-cols-[1fr_380px]">
          <div className="space-y-8">
            <ol className="flex gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <li className="text-primary">1. Dados</li><li>›</li><li className="text-primary">2. Entrega</li><li>›</li><li className="text-primary">3. Pagamento</li>
            </ol>
            <fieldset className="space-y-3">
              <legend className="mb-3 text-xl font-bold">Seus dados</legend>
              <input required className="field" placeholder="Nome completo" maxLength={100} />
              <div className="grid gap-3 sm:grid-cols-2">
                <input required type="email" className="field" placeholder="E-mail" maxLength={255} />
                <input required type="tel" className="field" placeholder="WhatsApp" maxLength={20} />
              </div>
            </fieldset>
            <fieldset className="space-y-3">
              <legend className="mb-3 text-xl font-bold">Entrega</legend>
              <div className="grid gap-3 sm:grid-cols-[160px_1fr]">
                <input required className="field" placeholder="CEP" inputMode="numeric" maxLength={9} />
                <input required className="field" placeholder="Endereço" maxLength={200} />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <input required className="field" placeholder="Número" maxLength={10} />
                <input className="field sm:col-span-2" placeholder="Complemento" maxLength={100} />
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-3 text-xl font-bold">Pagamento</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                <button type="button" onClick={() => setMethod("pix")} className={`relative rounded-2xl border p-4 text-left ${method === "pix" ? "border-primary bg-primary/10" : ""}`}>
                  <span className="absolute right-3 top-3 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">5% OFF</span>
                  <QrCode className="h-6 w-6 text-primary" /><p className="mt-2 font-bold">Pix</p><p className="text-xs text-muted-foreground">Aprovação imediata</p>
                </button>
                <button type="button" onClick={() => setMethod("card")} className={`rounded-2xl border p-4 text-left ${method === "card" ? "border-primary bg-primary/10" : ""}`}>
                  <CreditCard className="h-6 w-6 text-primary" /><p className="mt-2 font-bold">Cartão de crédito</p><p className="text-xs text-muted-foreground">Até 3x sem juros</p>
                </button>
              </div>
              {method === "card" && (
                <div className="mt-4 space-y-3">
                  <input required className="field" placeholder="Número do cartão" inputMode="numeric" maxLength={19} />
                  <div className="grid grid-cols-2 gap-3"><input required className="field" placeholder="Validade" maxLength={5} /><input required className="field" placeholder="CVV" maxLength={4} /></div>
                  <select className="field">{[1, 2, 3].map((n) => <option key={n}>{n}x de {brl(cart.subtotal / n)} sem juros</option>)}</select>
                </div>
              )}
            </fieldset>
          </div>
          <aside className="h-fit rounded-2xl border bg-card p-5 md:sticky md:top-6">
            <h2 className="mb-4 font-bold">Resumo</h2>
            <ul className="space-y-3">
              {cart.lines.map((l) => (
                <li key={l.slug + l.color} className="flex items-center gap-3 text-sm">
                  <img src={l.product.images[0]} alt="" className="h-12 w-12 rounded-lg object-cover" />
                  <div className="flex-1"><p className="font-medium">{l.product.name}</p><p className="text-xs text-muted-foreground">{l.color} • {l.qty}x</p></div>
                  <span>{brl(l.product.price * l.qty)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-5 space-y-2 border-t pt-4 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{brl(cart.subtotal)}</dd></div>
              {method === "pix" && <div className="flex justify-between text-primary"><dt>Desconto Pix</dt><dd>-{brl(cart.subtotal * 0.05)}</dd></div>}
              <div className="flex justify-between"><dt>Frete</dt><dd>{shipping === 0 ? "Grátis" : brl(shipping)}</dd></div>
              <div className="flex justify-between border-t pt-3 text-lg font-bold"><dt>Total</dt><dd>{brl(total)}</dd></div>
            </dl>
            <button className="btn btn-primary mt-5 w-full"><Lock className="h-4 w-4" /> Finalizar pedido</button>
          </aside>
        </form>
      )}
    </div>
  );
}
