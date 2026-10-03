import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Search, User, ShoppingBag, Menu, X, Minus, Plus, MessageCircle, Lock, Truck, Palette, Instagram, Youtube } from "lucide-react";
import { useCart } from "@/lib/cart";
import { brl, FREE_SHIPPING, products, WA_CUSTOM, WA_DEFAULT, waLink } from "@/lib/products";

const nav = [
  { to: "/", label: "Início" },
  { to: "/produtos", label: "Produtos" },
  { to: "/categoria/$slug", params: { slug: "gamer" }, label: "Gamer" },
  { to: "/categoria/$slug", params: { slug: "geek" }, label: "Geek & Cultura Pop" },
  { to: "/categoria/$slug", params: { slug: "decoracao" }, label: "Decoração" },
  { to: "/personalizados", label: "Personalizados" },
  { to: "/ofertas", label: "Ofertas" },
] as const;

export function Logo() {
  return (
    <Link to="/" className="font-display text-lg font-bold tracking-tight">
      SUPERIOR<span className="text-primary">.</span>CRIATIVO
    </Link>
  );
}

const msgs = [
  { icon: Truck, t: "Enviamos para todo o Brasil" },
  { icon: Lock, t: "Compra 100% segura" },
  { icon: Palette, t: "Fazemos personalizados" },
];

function TopBar() {
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((x) => (x + 1) % msgs.length), 3500); return () => clearInterval(t); }, []);
  const M = msgs[i]!;
  return (
    <div className="border-b bg-card text-xs text-muted-foreground">
      <div className="mx-auto flex h-9 max-w-7xl items-center justify-center gap-8 px-4">
        <span className="flex items-center gap-2 md:hidden"><M.icon className="h-3.5 w-3.5 text-primary" />{M.t}</span>
        {msgs.map((m) => (
          <span key={m.t} className="hidden items-center gap-2 md:flex"><m.icon className="h-3.5 w-3.5 text-primary" />{m.t}</span>
        ))}
      </div>
    </div>
  );
}

const suggestions = ["controle", "GTA", "PlayStation", "Xbox", "Pokémon", "setup", "suporte", "personalizado"];

function SearchPanel({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return products.filter((p) => (p.name + " " + p.tags.join(" ")).toLowerCase().includes(s));
  }, [q]);
  return (
    <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur" role="dialog" aria-label="Buscar">
      <div className="mx-auto max-w-2xl px-4 pt-6">
        <div className="flex items-center gap-3">
          <Search className="h-5 w-5 text-primary" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="O que você procura?"
            className="field flex-1 border-0 bg-transparent text-xl" />
          <button onClick={onClose} aria-label="Fechar busca" className="grid h-11 w-11 place-items-center rounded-full hover:bg-surface"><X /></button>
        </div>
        {!q && (
          <div className="mt-6">
            <p className="eyebrow mb-3">Buscas populares</p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((s) => (
                <button key={s} onClick={() => setQ(s)} className="rounded-full border px-4 py-2 text-sm hover:border-primary hover:text-primary">{s}</button>
              ))}
            </div>
          </div>
        )}
        <ul className="mt-6 divide-y">
          {results.map((p) => (
            <li key={p.slug}>
              <Link to="/produto/$slug" params={{ slug: p.slug }} onClick={onClose} className="flex items-center gap-4 py-3 hover:text-primary">
                <img src={p.images[0]} alt="" className="h-14 w-14 rounded-lg object-cover" />
                <span className="flex-1 font-medium">{p.name}</span>
                <span className="font-bold">{brl(p.price)}</span>
              </Link>
            </li>
          ))}
          {q && results.length === 0 && (
            <li className="py-6 text-muted-foreground">
              Nada encontrado. <Link to="/personalizados" onClick={onClose} className="text-primary underline">Que tal pedir um personalizado?</Link>
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}

function Header() {
  const cart = useCart();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4">
        <button className="grid h-11 w-11 place-items-center lg:hidden" aria-label="Abrir menu" onClick={() => setMenu(true)}><Menu /></button>
        <Logo />
        <nav className="ml-8 hidden gap-6 lg:flex">
          {nav.map((n) => (
            <Link key={n.label} {...n} className="text-sm text-muted-foreground transition hover:text-foreground"
              activeProps={{ className: "text-foreground" }} activeOptions={{ exact: true }}>{n.label}</Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <button aria-label="Buscar" onClick={() => setSearch(true)} className="grid h-11 w-11 place-items-center rounded-full hover:bg-surface"><Search className="h-5 w-5" /></button>
          <Link to="/conta" aria-label="Minha conta" className="hidden h-11 w-11 place-items-center rounded-full hover:bg-surface sm:grid"><User className="h-5 w-5" /></Link>
          <button aria-label="Carrinho" onClick={() => cart.setOpen(true)} className="relative grid h-11 w-11 place-items-center rounded-full hover:bg-surface">
            <ShoppingBag className="h-5 w-5" />
            {cart.count > 0 && <span className="absolute right-1 top-1 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">{cart.count}</span>}
          </button>
        </div>
      </div>
      {menu && (
        <div className="fixed inset-0 z-50 bg-background lg:hidden">
          <div className="flex h-16 items-center justify-between px-4">
            <Logo />
            <button aria-label="Fechar menu" onClick={() => setMenu(false)} className="grid h-11 w-11 place-items-center"><X /></button>
          </div>
          <nav className="flex flex-col px-4">
            {nav.map((n) => (
              <Link key={n.label} {...n} onClick={() => setMenu(false)} className="border-b py-4 font-display text-2xl font-semibold">{n.label}</Link>
            ))}
            <Link to="/conta" onClick={() => setMenu(false)} className="border-b py-4 font-display text-2xl font-semibold">Minha conta</Link>
          </nav>
          <div className="p-4">
            <Link to="/personalizados" onClick={() => setMenu(false)} className="btn btn-primary w-full">Pedir personalizado</Link>
          </div>
        </div>
      )}
      {search && <SearchPanel onClose={() => setSearch(false)} />}
    </header>
  );
}

function CartDrawer() {
  const cart = useCart();
  const navigate = useNavigate();
  const missing = Math.max(0, FREE_SHIPPING - cart.subtotal);
  const upsell = products.filter((p) => !cart.lines.some((l) => l.slug === p.slug)).slice(0, 2);
  if (!cart.open) return null;
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-background/70 backdrop-blur-sm" onClick={() => cart.setOpen(false)} />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l bg-card animate-in slide-in-from-right duration-300" aria-label="Carrinho">
        <div className="flex items-center justify-between border-b p-4">
          <h2 className="text-lg font-bold">Seu carrinho ({cart.count})</h2>
          <button aria-label="Fechar carrinho" onClick={() => cart.setOpen(false)} className="grid h-11 w-11 place-items-center"><X /></button>
        </div>
        {cart.lines.length > 0 && (
          <div className="border-b p-4">
            <p className="mb-2 text-sm">
              {missing > 0 ? <>Faltam <b className="text-primary">{brl(missing)}</b> para você ganhar frete grátis</> : <b className="text-success">Você ganhou frete grátis! 🎉</b>}
            </p>
            <div className="h-1.5 overflow-hidden rounded-full bg-surface">
              <div className="h-full bg-primary transition-all" style={{ width: `${Math.min(100, (cart.subtotal / FREE_SHIPPING) * 100)}%` }} />
            </div>
          </div>
        )}
        <div className="flex-1 overflow-y-auto p-4">
          {cart.lines.length === 0 ? (
            <div className="py-16 text-center">
              <p className="mb-4 text-muted-foreground">Seu carrinho está vazio.</p>
              <Link to="/produtos" onClick={() => cart.setOpen(false)} className="btn btn-primary">Ver produtos</Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {cart.lines.map((l) => (
                <li key={l.slug + l.color} className="flex gap-3">
                  <img src={l.product.images[0]} alt={l.product.name} className="h-20 w-20 rounded-lg object-cover" />
                  <div className="flex flex-1 flex-col">
                    <p className="font-medium leading-tight">{l.product.name}</p>
                    <p className="text-xs text-muted-foreground">{l.color}</p>
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center rounded-full border">
                        <button aria-label="Diminuir" onClick={() => cart.setQty(l.slug, l.color, l.qty - 1)} className="grid h-9 w-9 place-items-center"><Minus className="h-3.5 w-3.5" /></button>
                        <span className="w-6 text-center text-sm">{l.qty}</span>
                        <button aria-label="Aumentar" onClick={() => cart.setQty(l.slug, l.color, l.qty + 1)} className="grid h-9 w-9 place-items-center"><Plus className="h-3.5 w-3.5" /></button>
                      </div>
                      <span className="font-bold">{brl(l.product.price * l.qty)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {cart.lines.length > 0 && upsell.length > 0 && (
            <div className="mt-8">
              <p className="eyebrow mb-3">Combina com seu setup</p>
              <div className="space-y-3">
                {upsell.map((p) => (
                  <div key={p.slug} className="flex items-center gap-3 rounded-xl bg-surface p-2">
                    <img src={p.images[0]} alt="" className="h-12 w-12 rounded-lg object-cover" />
                    <div className="flex-1 text-sm"><p className="font-medium">{p.name}</p><p className="text-muted-foreground">{brl(p.price)}</p></div>
                    <button onClick={() => cart.add(p.slug, p.colors[0]!)} className="btn btn-ghost min-h-9 px-3 text-xs">Adicionar</button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        {cart.lines.length > 0 && (
          <div className="border-t p-4">
            <div className="mb-3 flex justify-between text-lg"><span>Subtotal</span><b>{brl(cart.subtotal)}</b></div>
            <button onClick={() => { cart.setOpen(false); navigate({ to: "/checkout" }); }} className="btn btn-primary w-full">Finalizar compra</button>
            <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-muted-foreground"><Lock className="h-3 w-3" /> Pagamento seguro • Pix com 5% off</p>
          </div>
        )}
      </aside>
    </div>
  );
}

function WhatsAppButton() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const msg = path.startsWith("/personalizados") ? WA_CUSTOM : WA_DEFAULT;
  return (
    <a href={waLink(msg)} target="_blank" rel="noreferrer" aria-label="Falar pelo WhatsApp"
      className="fixed bottom-24 right-4 z-30 grid h-14 w-14 place-items-center rounded-full bg-success text-background shadow-lg transition hover:scale-105 md:bottom-6">
      <MessageCircle className="h-6 w-6" />
    </a>
  );
}

function Footer() {
  const cols = [
    { t: "Loja", l: [["Produtos", "/produtos"], ["Personalizados", "/personalizados"], ["Ofertas", "/ofertas"], ["Gerador de QR Code", "/gerador-qrcode"], ["Painel de QR Codes", "/admin/qrcodes"]] },
    { t: "Ajuda", l: [["Sobre nós", "/sobre"], ["Contato", "/sobre"], ["Rastrear pedido", "/conta"], ["Trocas e devoluções", "/sobre"]] },
    { t: "Legal", l: [["Política de privacidade", "/sobre"], ["Termos de uso", "/sobre"]] },
  ] as const;
  return (
    <footer className="mt-24 border-t bg-card">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-5">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-muted-foreground">SUPERIOR CRIATIVO — Ideias que saem da tela e viram realidade.</p>
          <div className="mt-6 flex gap-2">
            {[{ I: Instagram, l: "Instagram" }, { I: Youtube, l: "YouTube" }].map(({ I, l }) => (
              <a key={l} href="#" aria-label={l} className="grid h-11 w-11 place-items-center rounded-full border hover:border-primary hover:text-primary"><I className="h-4 w-4" /></a>
            ))}
            <a href="#" aria-label="TikTok" className="grid h-11 w-11 place-items-center rounded-full border text-xs font-bold hover:border-primary hover:text-primary">TT</a>
            <a href={waLink(WA_DEFAULT)} aria-label="WhatsApp" className="grid h-11 w-11 place-items-center rounded-full border hover:border-primary hover:text-primary"><MessageCircle className="h-4 w-4" /></a>
          </div>
        </div>
        {cols.map((c) => (
          <div key={c.t}>
            <p className="eyebrow mb-4">{c.t}</p>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              {c.l.map(([label, to]) => <li key={label}><Link to={to} className="hover:text-foreground">{label}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t py-6 text-center text-xs text-muted-foreground">© {new Date().getFullYear()} Superior Criativo. Todos os direitos reservados.</div>
    </footer>
  );
}

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  if (path.startsWith("/admin")) return <>{children}</>;
  const minimal = path.startsWith("/checkout");
  if (minimal) return <>{children}<CartDrawer /></>;
  return (
    <>
      <TopBar />
      <Header />
      <main>{children}</main>
      <Footer />
      <CartDrawer />
      <WhatsAppButton />
    </>
  );
}
