import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { ClientRow, QrRow } from "@/components/qr-admin";

export function ClientsPanel({ clients, qrs }: { clients: ClientRow[]; qrs: QrRow[] }) {
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const add = useMutation({
    mutationFn: async () => {
      if (!name.trim()) throw new Error("Digite o nome do cliente.");
      const { error } = await supabase.from("clients").insert({ name: name.trim(), contact: contact.trim() || null });
      if (error) throw error;
    },
    onSuccess: () => { setName(""); setContact(""); toast.success("Cliente adicionado"); qc.invalidateQueries({ queryKey: ["clients"] }); },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Erro ao salvar"),
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <form onSubmit={(e: FormEvent) => { e.preventDefault(); add.mutate(); }} className="space-y-4 rounded-3xl border bg-card p-6">
        <h2 className="font-display text-xl font-semibold">Novo cliente / loja</h2>
        <label className="block space-y-1.5 text-sm font-medium"><span>Nome</span><input className="field" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} placeholder="Ex.: Padaria Pão Quente" /></label>
        <label className="block space-y-1.5 text-sm font-medium"><span>Contato (opcional)</span><input className="field" value={contact} onChange={(e) => setContact(e.target.value)} placeholder="WhatsApp ou e-mail" /></label>
        <button disabled={add.isPending} className="btn btn-primary w-full">Adicionar</button>
      </form>
      <ul className="space-y-2">
        {clients.length === 0 && <li className="rounded-3xl border bg-card p-6 text-sm text-muted-foreground">Nenhum cliente ainda.</li>}
        {clients.map((c) => {
          const mine = qrs.filter((q) => q.client_id === c.id);
          return (
            <li key={c.id} className="flex items-center justify-between rounded-2xl border bg-card p-4">
              <div><p className="font-semibold">{c.name}</p><p className="text-xs text-muted-foreground">{c.contact || "Sem contato"}</p></div>
              <p className="text-right text-xs text-muted-foreground">{mine.length} QR Codes<br />{mine.reduce((s, q) => s + q.scan_count, 0)} leituras</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function TeamPanel({ myId }: { myId: string }) {
  const qc = useQueryClient();
  const team = useQuery({
    queryKey: ["team"],
    queryFn: async () => {
      const [p, r] = await Promise.all([
        supabase.from("profiles").select("id,email,created_at").order("created_at"),
        supabase.from("user_roles").select("user_id").eq("role", "admin"),
      ]);
      if (p.error) throw p.error;
      if (r.error) throw r.error;
      const admins = new Set((r.data ?? []).map((x) => x.user_id));
      return (p.data ?? []).map((u) => ({ ...u, admin: admins.has(u.id) }));
    },
  });
  const set = useMutation({
    mutationFn: async (v: { id: string; admin: boolean }) => {
      const { error } = await supabase.rpc("set_admin", { _user_id: v.id, _make_admin: v.admin });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["team"] }),
    onError: (e) => toast.error(e instanceof Error ? e.message : "Erro"),
  });

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Para adicionar alguém da equipe: peça para a pessoa criar uma conta em <b className="text-foreground">/auth</b> e depois libere o acesso aqui.</p>
      {team.isLoading && <div className="h-20 animate-pulse rounded-2xl bg-card" />}
      <ul className="space-y-2">
        {team.data?.map((u) => (
          <li key={u.id} className="flex items-center justify-between gap-3 rounded-2xl border bg-card p-4">
            <div className="min-w-0"><p className="truncate font-semibold">{u.email}</p><p className="text-xs text-muted-foreground">{u.admin ? "Administrador" : "Aguardando liberação"}{u.id === myId ? " · você" : ""}</p></div>
            {u.id !== myId && (
              <button onClick={() => set.mutate({ id: u.id, admin: !u.admin })} className={`btn h-9 px-3 text-xs ${u.admin ? "btn-ghost border" : "btn-primary"}`}>{u.admin ? "Remover acesso" : "Liberar acesso"}</button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
