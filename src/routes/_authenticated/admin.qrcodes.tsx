import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LogOut, Plus, Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { QrCard, QrForm, type QrRow } from "@/components/qr-admin";
import { ClientsPanel, TeamPanel } from "@/components/qr-admin-extra";

export const Route = createFileRoute("/_authenticated/admin/qrcodes")({
  head: () => ({
    meta: [
      { title: "Painel de QR Codes | Superior Criativo" },
      { name: "description", content: "Gerencie e redirecione os QR Codes fixos das plaquinhas." },
      { property: "og:title", content: "Painel de QR Codes | Superior Criativo" },
      { property: "og:description", content: "Gerencie e redirecione os QR Codes fixos das plaquinhas." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [tab, setTab] = useState<"qrs" | "clients" | "team">("qrs");
  const [form, setForm] = useState<{ open: boolean; editing: QrRow | null }>({ open: false, editing: null });
  const [search, setSearch] = useState("");
  const [clientFilter, setClientFilter] = useState("");

  const isAdmin = useQuery({
    queryKey: ["is-admin", user.id],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
      if (error) throw error;
      return Boolean(data);
    },
  });
  const clients = useQuery({
    queryKey: ["clients"], enabled: isAdmin.data === true,
    queryFn: async () => { const { data, error } = await supabase.from("clients").select("*").order("name"); if (error) throw error; return data; },
  });
  const qrs = useQuery({
    queryKey: ["dyn-qrs"], enabled: isAdmin.data === true,
    queryFn: async () => { const { data, error } = await supabase.from("dynamic_qrs").select("*").order("created_at", { ascending: false }); if (error) throw error; return data; },
  });

  const clientList = clients.data ?? [];
  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase();
    return (qrs.data ?? []).filter((q) =>
      (!clientFilter || q.client_id === clientFilter) &&
      (!s || q.label.toLowerCase().includes(s) || q.destination.toLowerCase().includes(s) || q.slug.includes(s) ||
        (clientList.find((c) => c.id === q.client_id)?.name.toLowerCase().includes(s) ?? false)));
  }, [qrs.data, search, clientFilter, clientList]);

  async function signOut() {
    await qc.cancelQueries(); qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  const header = (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="eyebrow">Administrador</p>
        <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">Painel de QR Codes</h1>
        <p className="mt-2 text-sm text-muted-foreground">QR Codes fixos: a plaquinha não muda, só o destino.</p>
      </div>
      <button onClick={signOut} className="btn btn-ghost border"><LogOut className="h-4 w-4" />Sair</button>
    </div>
  );

  if (isAdmin.isLoading) return <div className="mx-auto max-w-6xl px-4 py-12">{header}<div className="mt-8 h-40 animate-pulse rounded-3xl bg-card" /></div>;
  if (!isAdmin.data) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">{header}
        <div className="mt-8 rounded-3xl border bg-card p-6"><h2 className="font-display text-xl font-semibold">Aguardando liberação</h2>
          <p className="mt-2 text-sm text-muted-foreground">Sua conta ({user.email}) foi criada. Peça para um administrador liberar seu acesso na aba Equipe.</p></div>
      </div>
    );
  }

  const isPreview = typeof window !== "undefined" && window.location.hostname.includes("id-preview");

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-12">
      {header}
      {isPreview && <p className="rounded-2xl border border-primary/40 bg-primary/5 p-4 text-sm">Atenção: você está na prévia. Os QR Codes para imprimir devem ser baixados no site publicado, para o link ficar com o endereço definitivo.</p>}
      <div role="tablist" className="flex gap-2 border-b">
        {([["qrs", "QR Codes"], ["clients", "Clientes"], ["team", "Equipe"]] as const).map(([id, name]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={`-mb-px border-b-2 px-4 py-3 text-sm font-semibold ${tab === id ? "border-primary text-foreground" : "border-transparent text-muted-foreground"}`}>{name}</button>
        ))}
      </div>

      {tab === "qrs" && (
        <div className="space-y-6">
          {form.open ? (
            <QrForm key={form.editing?.id ?? "new"} clients={clientList} editing={form.editing} onDone={() => setForm({ open: false, editing: null })} />
          ) : (
            <div className="flex flex-col gap-3 md:flex-row">
              <button onClick={() => setForm({ open: true, editing: null })} className="btn btn-primary"><Plus className="h-4 w-4" />Novo QR Code fixo</button>
              <label className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input className="field pl-9" placeholder="Buscar por nome, cliente ou link" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Buscar" /></label>
              <select className="field md:w-56" value={clientFilter} onChange={(e) => setClientFilter(e.target.value)} aria-label="Filtrar por cliente">
                <option value="">Todos os clientes</option>
                {clientList.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          )}
          {qrs.isLoading && <div className="h-40 animate-pulse rounded-3xl bg-card" />}
          {qrs.data && filtered.length === 0 && <p className="rounded-3xl border bg-card p-6 text-sm text-muted-foreground">Nenhum QR Code encontrado.</p>}
          <div className="grid gap-4 lg:grid-cols-2">
            {filtered.map((q) => (
              <QrCard key={q.id} qr={q} client={clientList.find((c) => c.id === q.client_id)}
                onEdit={() => { setForm({ open: true, editing: q }); window.scrollTo({ top: 0, behavior: "smooth" }); }} />
            ))}
          </div>
        </div>
      )}
      {tab === "clients" && <ClientsPanel clients={clientList} qrs={qrs.data ?? []} />}
      {tab === "team" && <TeamPanel myId={user.id} />}
    </div>
  );
}
