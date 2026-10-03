/** Admin chrome: sidebar (drawer on mobile), top bar, notifications, profile, theme. */
import { useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, HelpCircle, Menu, Moon, Search, Sun, Monitor, X, LogOut, User } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { NAV_FOOTER, NAV_GROUPS, type NavItem } from "./nav";
import { AdminCommand } from "./command";

type Theme = "light" | "dark" | "system";
const THEME_KEY = "sc-admin-theme";

function useAdminTheme() {
  const [theme, setTheme] = useState<Theme>("light");
  const [systemDark, setSystemDark] = useState(false);
  useEffect(() => {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark" || saved === "system") setTheme(saved);
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    setSystemDark(mq.matches);
    const on = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  const choose = (t: Theme) => { setTheme(t); localStorage.setItem(THEME_KEY, t); };
  const dark = theme === "dark" || (theme === "system" && systemDark);
  return { theme, choose, dark };
}

function NavLinkItem({ item, onClick }: { item: NavItem; onClick?: () => void }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const active = item.path === "/admin" ? path === "/admin" || path === "/admin/" : path.startsWith(item.path);
  return (
    <Link
      to={item.path}
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
        active ? "bg-primary/10 text-primary" : "text-foreground/80 hover:bg-accent",
      )}
    >
      <item.icon className="h-4 w-4 shrink-0" />
      <span className="flex-1">{item.label}</span>
      {!item.ready && <span className="text-[10px] uppercase tracking-wide text-muted-foreground">breve</span>}
    </Link>
  );
}

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Menu do painel" className="flex h-full flex-col gap-4 overflow-y-auto p-3">
      <Link to="/admin" onClick={onNavigate} className="flex items-center gap-2 px-2 py-1">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-secondary font-display text-sm font-bold text-secondary-foreground">SC</span>
        <span className="font-display text-sm font-bold tracking-wide">SUPERIOR CRIATIVO</span>
      </Link>
      {NAV_GROUPS.map((g, i) => (
        <div key={g.title ?? `g-${i}`} className="space-y-0.5">
          {g.title && <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{g.title}</p>}
          {g.items.map((it) => <NavLinkItem key={it.path} item={it} onClick={onNavigate} />)}
        </div>
      ))}
      <div className="mt-auto space-y-0.5 border-t pt-3">
        {NAV_FOOTER.map((it) => <NavLinkItem key={it.path} item={it} onClick={onNavigate} />)}
      </div>
    </nav>
  );
}

/** Derived alerts (no separate table yet): pending payments, ready orders, low stock. */
function useNotifications() {
  return useQuery({
    queryKey: ["admin-notifications"],
    refetchInterval: 60_000,
    queryFn: async () => {
      const [pend, ready, low] = await Promise.all([
        supabase.from("orders").select("id", { count: "exact", head: true }).in("status", ["new", "pending_payment"]),
        supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "ready"),
        supabase.from("products").select("id", { count: "exact", head: true }).is("deleted_at", null).eq("status", "active").lte("stock", 3),
      ]);
      const list: { text: string; to: string }[] = [];
      if (pend.count) list.push({ text: `${pend.count} pedido(s) novo(s) ou aguardando pagamento`, to: "/admin/pedidos" });
      if (ready.count) list.push({ text: `${ready.count} pedido(s) pronto(s) para envio`, to: "/admin/pedidos" });
      if (low.count) list.push({ text: `${low.count} produto(s) com estoque baixo`, to: "/admin/produtos" });
      return list;
    },
  });
}

export function AdminShell({ email, children }: { email: string; children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const { theme, choose, dark } = useAdminTheme();
  const notes = useNotifications();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const signOut = async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  };

  const ThemeIcon = theme === "dark" ? Moon : theme === "system" ? Monitor : Sun;
  const count = notes.data?.length ?? 0;

  return (
    <div className={cn("admin-root min-h-screen", !dark && "admin-light")}>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r bg-card lg:block"><Sidebar /></aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <button aria-label="Fechar menu" className="absolute inset-0 bg-foreground/40" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 border-r bg-card shadow-xl">
            <button aria-label="Fechar menu" className="absolute right-2 top-2 rounded-md p-2 hover:bg-accent" onClick={() => setMobileOpen(false)}><X className="h-4 w-4" /></button>
            <Sidebar onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b bg-card/95 px-3 backdrop-blur md:px-5">
          <button aria-label="Abrir menu" className="rounded-md p-2 hover:bg-accent lg:hidden" onClick={() => setMobileOpen(true)}><Menu className="h-5 w-5" /></button>
          <button onClick={() => setCmdOpen(true)} className="flex h-9 flex-1 items-center gap-2 rounded-lg border bg-background px-3 text-sm text-muted-foreground hover:border-primary md:max-w-md">
            <Search className="h-4 w-4" /><span className="truncate">Buscar pedidos, produtos, clientes...</span>
            <kbd className="ml-auto hidden rounded border px-1.5 text-[10px] md:inline">Ctrl K</kbd>
          </button>
          <div className="ml-auto flex items-center gap-1">
            <DropdownMenu>
              <DropdownMenuTrigger aria-label="Tema" className="rounded-md p-2 hover:bg-accent"><ThemeIcon className="h-4 w-4" /></DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => choose("light")}><Sun className="mr-2 h-4 w-4" />Claro</DropdownMenuItem>
                <DropdownMenuItem onClick={() => choose("dark")}><Moon className="mr-2 h-4 w-4" />Escuro</DropdownMenuItem>
                <DropdownMenuItem onClick={() => choose("system")}><Monitor className="mr-2 h-4 w-4" />Sistema</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger aria-label="Notificações" className="relative rounded-md p-2 hover:bg-accent">
                <Bell className="h-4 w-4" />
                {count > 0 && <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">{count}</span>}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-72">
                <DropdownMenuLabel>Notificações</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {count === 0 ? <p className="px-2 py-3 text-sm text-muted-foreground">Tudo em dia por aqui.</p>
                  : notes.data!.map((n) => <DropdownMenuItem key={n.text} onClick={() => void navigate({ to: n.to })}>{n.text}</DropdownMenuItem>)}
              </DropdownMenuContent>
            </DropdownMenu>
            <Link to="/admin/$" params={{ _splat: "ajuda" }} aria-label="Ajuda" className="rounded-md p-2 hover:bg-accent"><HelpCircle className="h-4 w-4" /></Link>
            <DropdownMenu>
              <DropdownMenuTrigger aria-label="Perfil" className="ml-1 grid h-8 w-8 place-items-center rounded-full bg-secondary text-xs font-bold uppercase text-secondary-foreground">{email.slice(0, 2)}</DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel className="max-w-56 truncate font-normal text-muted-foreground">{email}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => void navigate({ to: "/admin/$", params: { _splat: "conta" } })}><User className="mr-2 h-4 w-4" />Minha conta</DropdownMenuItem>
                <DropdownMenuItem onClick={() => void navigate({ to: "/" })}>Ver loja</DropdownMenuItem>
                <DropdownMenuItem onClick={() => void signOut()}><LogOut className="mr-2 h-4 w-4" />Sair</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-3 py-6 md:px-6">{children}</main>
      </div>
      <AdminCommand open={cmdOpen} onOpenChange={setCmdOpen} />
    </div>
  );
}
