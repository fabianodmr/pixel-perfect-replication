import { useEffect, useState, type FormEvent } from "react";
import QRCode from "qrcode";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Copy, Download, Pencil, BarChart3, ExternalLink, Palette } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { DYN_KINDS, PIX_PREFIX, makeSlug, scanUrl, toDestination, type DynKind } from "@/lib/qr-admin";
import { buildPix, buildReliefSvg, normalizePixKey, parseAmount, validatePixKey, type PixKeyType } from "@/lib/qr-payloads";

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
  const [dest, setDest] = useState(editing?.kind === "pix" ? "" : (editing?.destination ?? ""));
  const [pixKeyType, setPixKeyType] = useState<PixKeyType>("phone");
  const [pixKey, setPixKey] = useState("");
  const [pixName, setPixName] = useState("");
  const [pixCity, setPixCity] = useState("");
  const [pixAmount, setPixAmount] = useState("");
  const meta = DYN_KINDS.find((k) => k.id === kind)!;

  const save = useMutation({
    mutationFn: async () => {
      let rawDest = dest;
      if (kind === "pix") {
        if (!validatePixKey(pixKeyType, pixKey)) throw new Error("Chave PIX inválida para o tipo escolhido.");
        if (!pixName.trim()) throw new Error("Preencha o nome de quem recebe.");
        if (!pixCity.trim()) throw new Error("Preencha a cidade.");
        const amount = parseAmount(pixAmount);
        if (Number.isNaN(amount)) throw new Error("Valor inválido. Use vírgula, ex.: 49,90.");
        rawDest = buildPix({ key: normalizePixKey(pixKeyType, pixKey), name: pixName, city: pixCity, amount });
      }
      const r = toDestination(kind, rawDest);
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
      {kind === "pix" ? (
        <div className="space-y-3 rounded-2xl border bg-surface p-4">
          <p className="text-xs text-muted-foreground">{meta.hint}{editing ? " Preencha os dados novamente para atualizar." : ""}</p>
          <label className="block space-y-1.5 text-sm font-medium"><span>Tipo de chave</span>
            <select className="field" value={pixKeyType} onChange={(e) => setPixKeyType(e.target.value as PixKeyType)}>
              <option value="phone">Celular</option><option value="cpf">CPF</option><option value="cnpj">CNPJ</option><option value="email">E-mail</option><option value="random">Chave aleatória</option>
            </select>
          </label>
          <label className="block space-y-1.5 text-sm font-medium"><span>Chave PIX</span>
            <input className="field" value={pixKey} onChange={(e) => setPixKey(e.target.value)} placeholder="11 99999-9999" />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1.5 text-sm font-medium"><span>Nome de quem recebe</span>
              <input className="field" value={pixName} onChange={(e) => setPixName(e.target.value)} placeholder="Superior Criativo" maxLength={25} />
            </label>
            <label className="block space-y-1.5 text-sm font-medium"><span>Cidade</span>
              <input className="field" value={pixCity} onChange={(e) => setPixCity(e.target.value)} placeholder="São Paulo" maxLength={15} />
            </label>
          </div>
          <label className="block space-y-1.5 text-sm font-medium"><span>Valor (opcional)</span>
            <input className="field" value={pixAmount} onChange={(e) => setPixAmount(e.target.value)} placeholder="49,90 — vazio = cliente escolhe" inputMode="decimal" />
          </label>
        </div>
      ) : (
        <label className="block space-y-1.5 text-sm font-medium"><span>Destino</span>
          <input className="field" value={dest} onChange={(e) => setDest(e.target.value)} placeholder={meta.placeholder} />
          <span className="block text-xs font-normal text-muted-foreground">{meta.hint}</span>
        </label>
      )}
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
  const [customizing, setCustomizing] = useState(false);
  const [fg, setFg] = useState(qr.fg);
  const [bg, setBg] = useState(qr.bg);
  const [ecc, setEcc] = useState(qr.ecc as "L" | "M" | "Q" | "H");
  const [margin, setMargin] = useState(qr.margin);
  const url = scanUrl(qr.slug);
  const opts = { width: 600, margin, errorCorrectionLevel: ecc, color: { dark: fg, light: bg } } as const;
  useEffect(() => {
    QRCode.toDataURL(url, opts).then(setImg).catch(() => setImg(""));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, fg, bg, ecc, margin]);

  const saveStyle = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("dynamic_qrs").update({ fg, bg, ecc, margin }).eq("id", qr.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Personalização salva.");
      qc.invalidateQueries({ queryKey: ["dyn-qrs"] });
      setCustomizing(false);
    },
    onError: (e) => toast.error(errMsg(e)),
  });

  async function downloadSvg() {
    try {
      const svg = buildReliefSvg(url, { errorCorrectionLevel: ecc as "L" | "M" | "Q" | "H", margin: 0 });
      const blob = new Blob([svg], { type: "image/svg+xml" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `qr-${qr.slug}.svg`;
      a.click();
      URL.revokeObjectURL(a.href);
    } catch {
      toast.error("Não foi possível gerar o SVG.");
    }
  }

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
        {qr.destination.startsWith(PIX_PREFIX) ? (
          <button onClick={() => { navigator.clipboard.writeText(qr.destination.slice(PIX_PREFIX.length)); toast.success("Código PIX copiado"); }} className="flex items-center gap-1 truncate text-left text-sm hover:text-primary"><Copy className="h-3.5 w-3.5 shrink-0" /><span className="truncate">PIX Copia e Cola — clique para copiar o código</span></button>
        ) : (
          <a href={qr.destination} target="_blank" rel="noreferrer" className="flex items-center gap-1 truncate text-sm hover:text-primary"><ExternalLink className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{qr.destination}</span></a>
        )}
        <p className="flex items-center gap-1 text-xs text-muted-foreground"><BarChart3 className="h-3.5 w-3.5" />{qr.scan_count} leituras{qr.last_scanned_at ? ` · última em ${new Date(qr.last_scanned_at).toLocaleString("pt-BR")}` : ""}</p>
        <div className="flex flex-wrap gap-2 pt-1">
          <button onClick={onEdit} className="btn btn-primary h-9 px-3 text-xs"><Pencil className="h-3.5 w-3.5" />Redirecionar</button>
          {img && <a href={img} download={`qr-${qr.slug}.png`} className="btn btn-ghost h-9 border px-3 text-xs"><Download className="h-3.5 w-3.5" />PNG</a>}
          <button onClick={downloadSvg} className="btn btn-ghost h-9 border px-3 text-xs"><Download className="h-3.5 w-3.5" />SVG</button>
          <button onClick={() => { navigator.clipboard.writeText(url); toast.success("Link copiado"); }} className="btn btn-ghost h-9 border px-3 text-xs"><Copy className="h-3.5 w-3.5" />Link</button>
          <button onClick={() => setCustomizing((v) => !v)} aria-expanded={customizing} className={`btn h-9 border px-3 text-xs ${customizing ? "btn-primary" : "btn-ghost"}`}><Palette className="h-3.5 w-3.5" />Personalizar</button>
          <button onClick={() => toggle.mutate()} className="btn btn-ghost h-9 border px-3 text-xs">{qr.active ? "Pausar" : "Ativar"}</button>
        </div>
        {customizing && (
          <div className="space-y-3 rounded-2xl border bg-surface p-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <label className="block space-y-1 text-xs font-medium"><span>Cor do código</span>
                <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="h-9 w-full cursor-pointer rounded-lg border bg-card" />
              </label>
              <label className="block space-y-1 text-xs font-medium"><span>Cor do fundo</span>
                <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="h-9 w-full cursor-pointer rounded-lg border bg-card" />
              </label>
              <label className="block space-y-1 text-xs font-medium"><span>Correção de erro</span>
                <select className="field h-9" value={ecc} onChange={(e) => setEcc(e.target.value as "L" | "M" | "Q" | "H")}>
                  <option value="L">L — 7%</option><option value="M">M — 15%</option><option value="Q">Q — 25%</option><option value="H">H — 30%</option>
                </select>
              </label>
              <label className="block space-y-1 text-xs font-medium"><span>Margem</span>
                <select className="field h-9" value={margin} onChange={(e) => setMargin(Number(e.target.value))}>
                  {[0, 1, 2, 3, 4, 6, 8].map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </label>
            </div>
            <p className="text-xs text-muted-foreground">Correção de erro maior aguenta mais dano na impressão — recomendado Q ou H para plaquinhas.</p>
            <div className="flex gap-2">
              <button onClick={() => saveStyle.mutate()} disabled={saveStyle.isPending} className="btn btn-primary h-9 px-3 text-xs">{saveStyle.isPending ? "Salvando..." : "Salvar personalização"}</button>
              <button onClick={() => { setFg(qr.fg); setBg(qr.bg); setEcc(qr.ecc as "L" | "M" | "Q" | "H"); setMargin(qr.margin); setCustomizing(false); }} className="btn btn-ghost h-9 border px-3 text-xs">Descartar</button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
