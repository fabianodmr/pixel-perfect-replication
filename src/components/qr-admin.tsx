import { useEffect, useState, type FormEvent } from "react";
import QRCode from "qrcode";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Copy, Download, Pencil, BarChart3, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { DYN_KINDS, makeSlug, scanUrl, toDestination, type DynKind } from "@/lib/qr-admin";

export type QrRow = Database["public"]["Tables"]["dynamic_qrs"]["Row"];
export type ClientRow = Database["public"]["Tables"]["clients"]["Row"];

function errMsg(e: unknown) {
  const m = e instanceof Error ? e.message : String((e as { message?: string })?.message ?? e);
  return m.includes("duplicate") ? "Esse endereço curto já existe." : m;
}

/** Create or edit a dynamic QR. The slug (printed link) never changes after creation. */
export function QrForm({ clients, editing, onDone }: { clients: ClientRow[]; editing?: QrRow | null; onDone: () => void }) {
  const qc = useQueryClient();
  const [label, setLabel] = useState(editing?.label ?? "");
  const [clientId, setClientId] = useState(editing?.client_id ?? "");
  const [kind, setKind] = useState<DynKind>((editing?.kind as DynKind) ?? "instagram");
  const [dest, setDest] = useState(editing?.destination ?? "");
  const meta = DYN_KINDS.find((k) => k.id === kind)!;

  const save = useMutation({
    mutationFn: async () => {
      const r = toDestination(kind, dest);
      if (!r.ok) throw new Error(r.error);
      if (!label.trim()) throw new Error("Dê um nome para o QR Code.");
      const row = { label: label.trim(), client_id: clientId || null, kind, destination: r.url };
      const q = editing
        ? supabase.from("dynamic_qrs").update(row).eq("id", editing.id)
        : supabase.from("dynamic_qrs").insert({ ...row, slug: makeSlug(label) });
      const { error } = await q;
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(editing ? "Destino atualizado. A plaquinha já leva para o novo link." : "QR Code fixo criado!");
      qc.invalidateQueries({ queryKey: ["dyn-qrs"] });
      onDone();
    },
    onError: (e) => toast.error(errMsg(e)),
  });

  return (
    <form onSubmit={(e: FormEvent) => { e.preventDefault(); save.mutate(); }} className="space-y-4 rounded-3xl border bg-card p-6">
      <h2 className="font-display text-xl font-semibold">{editing ? "Redirecionar QR Code" : "Novo QR Code fixo"}</h2>
      <label className="block space-y-1.5 text-sm font-medium"><span>Nome do QR Code</span>
        <input className="field" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Ex.: Plaquinha balcão – Instagram" maxLength={120} />
      </label>
      <label className="block space-y-1.5 text-sm font-medium"><span>Cliente / loja</span>
        <select className="field" value={clientId} onChange={(e) => setClientId(e.target.value)}>
          <option value="">Sem cliente</option>
          {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      <div className="space-y-1.5 text-sm font-medium"><span>Para onde leva</span>
        <div className="flex flex-wrap gap-2">
          {DYN_KINDS.map((k) => (
            <button type="button" key={k.id} onClick={() => setKind(k.id)} aria-pressed={kind === k.id}
              className={`rounded-full border px-3 py-1.5 text-xs ${kind === k.id ? "border-primary bg-primary/10 text-primary" : "text-muted-foreground"}`}>{k.name}</button>
          ))}
        </div>
      </div>
      <label className="block space-y-1.5 text-sm font-medium"><span>Destino</span>
        <input className="field" value={dest} onChange={(e) => setDest(e.target.value)} placeholder={meta.placeholder} />
        <span className="block text-xs font-normal text-muted-foreground">{meta.hint}</span>
      </label>
      {editing && <p className="rounded-xl bg-surface p-3 text-xs text-muted-foreground">O link impresso continua <b className="text-foreground">{scanUrl(editing.slug)}</b>. Só muda para onde ele leva.</p>}
      <div className="flex gap-2">
        <button disabled={save.isPending} className="btn btn-primary flex-1">{save.isPending ? "Salvando..." : editing ? "Salvar novo destino" : "Criar QR Code"}</button>
        <button type="button" onClick={onDone} className="btn btn-ghost border">Cancelar</button>
      </div>
    </form>
  );
}

export function QrCard({ qr, client, onEdit }: { qr: QrRow; client?: ClientRow | undefined; onEdit: () => void }) {
  const qc = useQueryClient();
  const [img, setImg] = useState("");
  const url = scanUrl(qr.slug);
  useEffect(() => {
    QRCode.toDataURL(url, { width: 600, margin: 2, errorCorrectionLevel: "M" }).then(setImg).catch(() => setImg(""));
  }, [url]);

  const toggle = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("dynamic_qrs").update({ active: !qr.active }).eq("id", qr.id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["dyn-qrs"] }),
    onError: (e) => toast.error(errMsg(e)),
  });

  return (
    <article className="flex gap-4 rounded-3xl border bg-card p-4">
      <div className="shrink-0">
        {img ? <img src={img} alt={`QR Code ${qr.label}`} width={112} height={112} className="h-28 w-28 rounded-xl bg-white p-1" /> : <div className="h-28 w-28 rounded-xl bg-surface" />}
      </div>
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate font-display font-semibold">{qr.label}</h3>
            <p className="text-xs text-muted-foreground">{client?.name ?? "Sem cliente"} · {DYN_KINDS.find((k) => k.id === qr.kind)?.name}</p>
          </div>
          <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${qr.active ? "bg-primary/10 text-primary" : "bg-surface text-muted-foreground"}`}>{qr.active ? "Ativo" : "Pausado"}</span>
        </div>
        <a href={qr.destination} target="_blank" rel="noreferrer" className="flex items-center gap-1 truncate text-sm hover:text-primary"><ExternalLink className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{qr.destination}</span></a>
        <p className="flex items-center gap-1 text-xs text-muted-foreground"><BarChart3 className="h-3.5 w-3.5" />{qr.scan_count} leituras{qr.last_scanned_at ? ` · última em ${new Date(qr.last_scanned_at).toLocaleString("pt-BR")}` : ""}</p>
        <div className="flex flex-wrap gap-2 pt-1">
          <button onClick={onEdit} className="btn btn-primary h-9 px-3 text-xs"><Pencil className="h-3.5 w-3.5" />Redirecionar</button>
          {img && <a href={img} download={`qr-${qr.slug}.png`} className="btn btn-ghost h-9 border px-3 text-xs"><Download className="h-3.5 w-3.5" />PNG</a>}
          <button onClick={() => { navigator.clipboard.writeText(url); toast.success("Link copiado"); }} className="btn btn-ghost h-9 border px-3 text-xs"><Copy className="h-3.5 w-3.5" />Link</button>
          <button onClick={() => toggle.mutate()} className="btn btn-ghost h-9 border px-3 text-xs">{qr.active ? "Pausar" : "Ativar"}</button>
        </div>
      </div>
    </article>
  );
}
