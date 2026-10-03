import { Link } from "@tanstack/react-router";
import { Star, ShoppingBag, Plus } from "lucide-react";
import { toast } from "sonner";
import { brl, installments, type Product } from "@/lib/products";
import { useCart } from "@/lib/cart";

export function Stars({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <div className="flex items-center gap-0.5 text-primary" aria-label={`${rating} de 5 estrelas`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} width={size} height={size} className={i < Math.round(rating) ? "fill-current" : "opacity-30"} />
      ))}
    </div>
  );
}

export function ProductCard({ p }: { p: Product }) {
  const cart = useCart();
  const off = p.compareAt ? Math.round((1 - p.price / p.compareAt) * 100) : 0;
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border bg-card transition hover:border-primary/40">
      <Link to="/produto/$slug" params={{ slug: p.slug }} className="relative block aspect-[4/5] overflow-hidden bg-surface">
        <img src={p.images[0]} alt={p.name} loading="lazy" width={800} height={1000}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {p.badge && <span className="rounded-full bg-primary px-2.5 py-1 text-[10px] font-bold tracking-wider text-primary-foreground">{p.badge}</span>}
          {off > 0 && <span className="rounded-full bg-secondary px-2.5 py-1 text-[10px] font-bold text-secondary-foreground">-{off}%</span>}
        </div>
      </Link>
      <button
        aria-label={`Adicionar ${p.name} ao carrinho`}
        onClick={() => { cart.add(p.slug, p.colors[0]!); toast.success("Adicionado ao carrinho"); cart.setOpen(true); }}
        className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-background/80 text-foreground backdrop-blur transition hover:bg-primary hover:text-primary-foreground"
      >
        <Plus className="h-5 w-5" />
      </button>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-2">
          <Stars rating={p.rating} size={12} />
          <span className="text-xs text-muted-foreground">({p.reviews})</span>
        </div>
        <Link to="/produto/$slug" params={{ slug: p.slug }} className="font-display text-base font-semibold leading-tight hover:text-primary">
          {p.name}
        </Link>
        <div className="mt-auto pt-1">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold">{brl(p.price)}</span>
            {p.compareAt && <span className="text-sm text-muted-foreground line-through">{brl(p.compareAt)}</span>}
          </div>
          <p className="text-xs text-muted-foreground">{installments(p.price)}</p>
        </div>
        <Link to="/produto/$slug" params={{ slug: p.slug }} className="btn btn-light mt-2 min-h-11 w-full">
          <ShoppingBag className="h-4 w-4" /> Comprar
        </Link>
      </div>
    </article>
  );
}

export function SectionHead({ eyebrow, title, action }: { eyebrow?: string; title: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h2 className="text-3xl font-bold md:text-4xl">{title}</h2>
      </div>
      {action}
    </div>
  );
}
