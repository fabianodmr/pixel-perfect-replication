import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { toast } from "sonner";
import {
  QrCode, Star, Wifi, Instagram, MessageCircle, Globe, MapPin, Download, Copy, Eye, Trash2, RotateCcw, Info, Eraser,
} from "lucide-react";
import { buildPix, buildReliefSvg, buildWifi, normalizePixKey, normalizeUrl, parseAmount, validatePixKey, type PixKeyType } from "@/lib/qr-payloads";

export const Route = createFileRoute("/gerador-qrcode")({
  head: () => ({
    meta: [
      { title: "Gerador de QR Code | Superior Criativo" },
      { name: "description", content: "Crie QR Codes de PIX, Wi-Fi, Instagram, WhatsApp, Google, site e localização prontos para suas plaquinhas personalizadas." },
      { property: "og:title", content: "Gerador de QR Code | Superior Criativo" },
      { property: "og:description", content: "Crie QR Codes prontos para suas plaquinhas personalizadas." },
    ],
  }),
  component: QrPage,
});

type Kind = "pix" | "google" | "wifi" | "instagram" | "whatsapp" | "site" | "location";
const kinds: { id: Kind; name: string; desc: string; icon: typeof QrCode }[] = [
  { id: "pix", name: "PIX", desc: "Pagamento instantâneo", icon: QrCode },
  { id: "google", name: "Google", desc: "Avaliações e perfil", icon: Star },
  { id: "wifi", name: "Wi-Fi", desc: "Conexão automática", icon: Wifi },
  { id: "instagram", name: "Instagram", desc: "Abrir perfil", icon: Instagram },
  { id: "whatsapp", name: "WhatsApp", desc: "Iniciar conversa", icon: MessageCircle },
  { id: "site", name: "Site", desc: "Qualquer endereço", icon: Globe },
  { id: "location", name: "Localização", desc: "Google Maps", icon: MapPin },
];

const initial = {
  pixType: "cpf" as PixKeyType, pixKey: "", pixName: "", pixCity: "", pixAmount: "", pixTxid: "", pixDesc: "",
  google: "", ssid: "", wifiPass: "", wifiSec: "WPA" as "WPA" | "WPA3" | "WEP" | "nopass", hidden: false,
  insta: "", waCountry: "55", waNumber: "", waMsg: "", site: "", locMode: "address" as "address" | "coords", address: "", lat: "", lng: "",
};
type Form = typeof initial;

const distances = [
  ["Até 20 cm", 2.5], ["20–50 cm", 3], ["50 cm–1 m", 5], ["1–2 m", 10], ["Mais de 2 m", 20],
] as const;

type Hist = { id: string; kind: Kind; label: string; date: string; form: Form };
const HKEY = "sc-qr-history";

function track(event: string) {
  // Only generic event names — never user content.
  (window as unknown as { dataLayer?: unknown[] }).dataLayer?.push({ event });
}

function build(kind: Kind, f: Form): { ok: true; data: string; label: string; summary: [string, string][] } | { ok: false; error: string } {
  switch (kind) {
    case "pix": {
      if (!f.pixKey.trim() || !validatePixKey(f.pixType, f.pixKey)) return { ok: false, error: "Informe uma chave PIX válida." };
      if (!f.pixName.trim()) return { ok: false, error: "Informe o nome do recebedor." };
      if (!f.pixCity.trim()) return { ok: false, error: "Informe a cidade." };
      const amount = parseAmount(f.pixAmount);
      if (Number.isNaN(amount)) return { ok: false, error: "Informe um valor numérico válido." };
      const key = normalizePixKey(f.pixType, f.pixKey);
      const data = buildPix({ key, name: f.pixName, city: f.pixCity, amount, txid: f.pixTxid, description: f.pixDesc });
      return {
        ok: true, data, label: f.pixTxid || f.pixName,
        summary: [["Nome", f.pixName], ["Chave", key], ["Valor", amount ? amount.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) : "Livre (cliente escolhe)"], ["Cidade", f.pixCity], ["Identificação", f.pixTxid || "—"]],
      };
    }
    case "google": {
      const u = normalizeUrl(f.google);
      if (!u) return { ok: false, error: "Digite uma URL válida." };
      return { ok: true, data: u, label: "Avaliação Google", summary: [["Abrirá", u]] };
    }
    case "wifi": {
      if (!f.ssid.trim()) return { ok: false, error: "Preencha o nome da rede Wi-Fi." };
      if (f.wifiSec !== "nopass" && !f.wifiPass) return { ok: false, error: "Informe a senha da rede." };
      return { ok: true, data: buildWifi({ ssid: f.ssid, password: f.wifiPass, security: f.wifiSec, hidden: f.hidden }), label: f.ssid, summary: [["Rede", f.ssid], ["Segurança", f.wifiSec === "nopass" ? "Sem senha" : f.wifiSec]] };
    }
    case "instagram": {
      const u = f.insta.trim().replace(/^@/, "");
      if (!u || !/^[A-Za-z0-9._]{1,30}$/.test(u)) return { ok: false, error: "Digite um usuário do Instagram válido, sem espaços." };
      const url = `https://instagram.com/${u}`;
      return { ok: true, data: url, label: "@" + u, summary: [["Abrirá", url]] };
    }
    case "whatsapp": {
      const n = f.waNumber.replace(/\D/g, "");
      const c = f.waCountry.replace(/\D/g, "");
      if (n.length < 8 || n.length > 13 || !c) return { ok: false, error: "Informe um número de WhatsApp válido." };
      const url = `https://wa.me/${c}${n}${f.waMsg.trim() ? `?text=${encodeURIComponent(f.waMsg.trim())}` : ""}`;
      return { ok: true, data: url, label: `+${c} ${n}`, summary: [["Abrirá", url]] };
    }
    case "site": {
      const u = normalizeUrl(f.site);
      if (!u) return { ok: false, error: "Digite uma URL válida." };
      return { ok: true, data: u, label: new URL(u).hostname, summary: [["Abrirá", u]] };
    }
    case "location": {
      let q: string;
      if (f.locMode === "address") {
        if (f.address.trim().length < 3) return { ok: false, error: "Digite um endereço válido." };
        q = f.address.trim();
      } else {
        const lat = Number(f.lat.replace(",", ".")), lng = Number(f.lng.replace(",", "."));
        if (!f.lat || !f.lng || !(Math.abs(lat) <= 90) || !(Math.abs(lng) <= 180)) return { ok: false, error: "Informe coordenadas válidas." };
        q = `${lat},${lng}`;
      }
      const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
      return { ok: true, data: url, label: q, summary: [["Abrirá", url]] };
    }
  }
}

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string | undefined }) {
  return (
    <label className="block space-y-1.5 text-sm font-medium">
      <span>{label}</span>
      {children}
      {hint && <span className="block text-xs font-normal text-muted-foreground">{hint}</span>}
    </label>
  );
}

function QrPage() {
  const [kind, setKind] = useState<Kind>("pix");
  const [f, setF] = useState<Form>(initial);
  const [fg, setFg] = useState("#000000");
  const [bg, setBg] = useState("#FFFFFF");
  const [ecl, setEcl] = useState<"L" | "M" | "Q" | "H">("M");
  const [margin, setMargin] = useState(4);
  const [result, setResult] = useState<{ data: string; summary: [string, string][] } | null>(null);
  const [png, setPng] = useState("");
  const [svg, setSvg] = useState("");
  const [showTest, setShowTest] = useState(false);
  const [dist, setDist] = useState(1);
  const [hist, setHist] = useState<Hist[]>([]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((s) => ({ ...s, [k]: v }));

  useEffect(() => {
    track("qr_generator_view");
    try { setHist(JSON.parse(localStorage.getItem(HKEY) || "[]")); } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    if (!result) return;
    const opts = { errorCorrectionLevel: ecl, margin, color: { dark: fg, light: bg } };
    QRCode.toDataURL(result.data, { ...opts, width: 1024 }).then(setPng);
    setSvg(buildReliefSvg(result.data, { errorCorrectionLevel: ecl, margin: 0 }));
  }, [result, fg, bg, ecl, margin]);

  const saveHist = (h: Hist[]) => { setHist(h); localStorage.setItem(HKEY, JSON.stringify(h)); };

  const generate = (k = kind, form = f) => {
    const r = build(k, form);
    if (!r.ok) { toast.error(r.error); return; }
    setResult({ data: r.data, summary: r.summary });
    setShowTest(false);
    track("qr_generated");
    toast.success("QR Code gerado com sucesso.");
    // Wi-Fi passwords are never stored in history.
    const safeForm = { ...form, wifiPass: "" };
    saveHist([{ id: crypto.randomUUID(), kind: k, label: r.label, date: new Date().toISOString(), form: safeForm }, ...hist].slice(0, 10));
  };

  const download = (type: "png" | "svg") => {
    const a = document.createElement("a");
    a.href = type === "png" ? png : URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    a.download = `qrcode-${kind}.${type}`;
    a.click();
    track(type === "png" ? "qr_download_png" : "qr_download_svg");
    toast.success("Imagem baixada.");
  };

  const copyImage = async () => {
    try {
      const blob = await (await fetch(png)).blob();
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      toast.success("QR Code copiado.");
    } catch { toast.error("Seu navegador não permite copiar imagens."); }
  };

  const clear = () => { setF(initial); setResult(null); setPng(""); setSvg(""); setShowTest(false); };
  const lowContrast = fg.toLowerCase() === bg.toLowerCase() || (parseInt(fg.slice(1), 16) > parseInt(bg.slice(1), 16));
  const recCm = distances[dist]![1];

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 md:py-14">
      <p className="eyebrow mb-2">Ferramenta</p>
      <h1 className="text-4xl font-bold md:text-5xl">Gerador de QR Code</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">Crie seu QR Code em segundos para usar em plaquinhas, balcões, mesas, lojas, eventos e muito mais.</p>
      <p className="mt-2 text-sm text-muted-foreground">Escolha o tipo de QR Code, preencha as informações e gere automaticamente.</p>

      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {kinds.map((k) => (
          <button key={k.id} onClick={() => { setKind(k.id); setResult(null); track("qr_type_selected"); }}
            aria-pressed={kind === k.id}
            className={`rounded-2xl border p-4 text-left transition ${kind === k.id ? "border-primary bg-primary/10" : "bg-card hover:border-foreground/30"}`}>
            <k.icon className={`h-6 w-6 ${kind === k.id ? "text-primary" : "text-muted-foreground"}`} />
            <p className="mt-3 font-bold">{k.name}</p>
            <p className="text-xs text-muted-foreground">{k.desc}</p>
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_440px]">
        <div className="space-y-6">
          <form onSubmit={(e) => { e.preventDefault(); generate(); }} className="space-y-4 rounded-3xl border bg-card p-6">
            {kind === "pix" && (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Tipo de chave PIX">
                    <select className="field" value={f.pixType} onChange={(e) => set("pixType", e.target.value as PixKeyType)}>
                      <option value="cpf">CPF</option><option value="cnpj">CNPJ</option><option value="phone">Celular</option><option value="email">E-mail</option><option value="random">Chave aleatória</option>
                    </select>
                  </Field>
                  <Field label="Chave PIX *"><input className="field" value={f.pixKey} onChange={(e) => set("pixKey", e.target.value)} maxLength={77} /></Field>
                  <Field label="Nome do recebedor *"><input className="field" value={f.pixName} onChange={(e) => set("pixName", e.target.value)} maxLength={25} /></Field>
                  <Field label="Cidade *"><input className="field" value={f.pixCity} onChange={(e) => set("pixCity", e.target.value)} maxLength={15} /></Field>
                  <Field label="Valor" hint="Se vazio, o cliente escolhe o valor após escanear."><input className="field" inputMode="decimal" placeholder="59,90" value={f.pixAmount} onChange={(e) => set("pixAmount", e.target.value)} /></Field>
                  <Field label="Identificação do pagamento"><input className="field" placeholder="PEDIDO123" value={f.pixTxid} onChange={(e) => set("pixTxid", e.target.value)} maxLength={25} /></Field>
                </div>
                <Field label="Descrição"><input className="field" placeholder="Pagamento Superior Criativo" value={f.pixDesc} onChange={(e) => set("pixDesc", e.target.value)} maxLength={40} /></Field>
              </>
            )}
            {kind === "google" && (
              <Field label="Link do perfil ou avaliação no Google" hint="Recomendamos usar o link direto de avaliação do Perfil da Empresa no Google para facilitar que o cliente deixe uma avaliação.">
                <input className="field" placeholder="https://g.page/r/.../review" value={f.google} onChange={(e) => set("google", e.target.value)} />
              </Field>
            )}
            {kind === "wifi" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Nome da rede *"><input className="field" value={f.ssid} onChange={(e) => set("ssid", e.target.value)} maxLength={32} /></Field>
                <Field label="Segurança">
                  <select className="field" value={f.wifiSec} onChange={(e) => set("wifiSec", e.target.value as Form["wifiSec"])}>
                    <option value="WPA">WPA/WPA2</option><option value="WPA3">WPA3</option><option value="WEP">WEP</option><option value="nopass">Sem senha</option>
                  </select>
                </Field>
                {f.wifiSec !== "nopass" && <Field label="Senha *"><input className="field" type="text" autoComplete="off" value={f.wifiPass} onChange={(e) => set("wifiPass", e.target.value)} maxLength={63} /></Field>}
                <label className="flex items-center gap-3 self-end pb-3 text-sm"><input type="checkbox" className="h-4 w-4 accent-primary" checked={f.hidden} onChange={(e) => set("hidden", e.target.checked)} />Esta é uma rede oculta</label>
              </div>
            )}
            {kind === "instagram" && (
              <Field label="Usuário do Instagram" hint={f.insta.trim() ? `Destino: instagram.com/${f.insta.trim().replace(/^@/, "")}` : undefined}>
                <input className="field" placeholder="@superiorcriativo" value={f.insta} onChange={(e) => set("insta", e.target.value.replace(/\s/g, ""))} maxLength={31} />
              </Field>
            )}
            {kind === "whatsapp" && (
              <>
                <div className="grid grid-cols-[110px_1fr] gap-3">
                  <Field label="País">
                    <select className="field" value={f.waCountry} onChange={(e) => set("waCountry", e.target.value)}>
                      <option value="55">🇧🇷 +55</option><option value="351">🇵🇹 +351</option><option value="1">🇺🇸 +1</option><option value="54">🇦🇷 +54</option><option value="598">🇺🇾 +598</option><option value="595">🇵🇾 +595</option>
                    </select>
                  </Field>
                  <Field label="Número (DDD + telefone) *"><input className="field" inputMode="tel" placeholder="(61) 99999-9999" value={f.waNumber} onChange={(e) => set("waNumber", e.target.value)} maxLength={20} /></Field>
                </div>
                <Field label="Mensagem inicial"><textarea className="field" rows={3} placeholder="Olá! Vim pela plaquinha da Superior Criativo." value={f.waMsg} onChange={(e) => set("waMsg", e.target.value)} maxLength={500} /></Field>
              </>
            )}
            {kind === "site" && (
              <Field label="Endereço do site"><input className="field" placeholder="https://superiorcriativo.com.br" value={f.site} onChange={(e) => set("site", e.target.value)} /></Field>
            )}
            {kind === "location" && (
              <>
                <div className="flex gap-2">
                  {(["address", "coords"] as const).map((m) => (
                    <button type="button" key={m} onClick={() => set("locMode", m)} className={`min-h-11 rounded-full border px-4 text-sm ${f.locMode === m ? "border-primary bg-primary/10 text-primary" : ""}`}>{m === "address" ? "Endereço" : "Coordenadas"}</button>
                  ))}
                </div>
                {f.locMode === "address" ? (
                  <Field label="Digite o endereço"><input className="field" placeholder="Park Shopping, Brasília - DF" value={f.address} onChange={(e) => set("address", e.target.value)} maxLength={200} /></Field>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Latitude"><input className="field" inputMode="decimal" placeholder="-15.8339" value={f.lat} onChange={(e) => set("lat", e.target.value)} /></Field>
                    <Field label="Longitude"><input className="field" inputMode="decimal" placeholder="-47.9550" value={f.lng} onChange={(e) => set("lng", e.target.value)} /></Field>
                  </div>
                )}
              </>
            )}
            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <button className="btn btn-primary flex-1">Gerar QR Code</button>
              <button type="button" onClick={clear} className="btn btn-ghost"><Eraser className="h-4 w-4" /> Limpar campos</button>
            </div>
          </form>

          <div className="space-y-4 rounded-3xl border bg-card p-6">
            <h2 className="text-xl font-bold">Personalizar QR Code</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Cor do QR Code">
                <div className="flex gap-2"><input type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="h-12 w-14 rounded-lg border bg-surface" /><input className="field" value={fg} onChange={(e) => setFg(e.target.value)} maxLength={7} /></div>
              </Field>
              <Field label="Cor do fundo">
                <div className="flex gap-2"><input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="h-12 w-14 rounded-lg border bg-surface" /><input className="field" value={bg} onChange={(e) => setBg(e.target.value)} maxLength={7} /></div>
              </Field>
              <Field label="Nível de correção de erro" hint="Níveis maiores toleram mais interferências, mas tornam o QR Code mais denso.">
                <select className="field" value={ecl} onChange={(e) => setEcl(e.target.value as typeof ecl)}>
                  <option value="L">L — baixo</option><option value="M">M — médio</option><option value="Q">Q — alto</option><option value="H">H — máximo</option>
                </select>
              </Field>
              <Field label={`Margem: ${margin} módulos`}>
                <input type="range" min={1} max={8} value={margin} onChange={(e) => setMargin(Number(e.target.value))} className="mt-3 w-full accent-primary" />
              </Field>
            </div>
            <p className={`flex gap-2 text-xs ${lowContrast ? "text-destructive" : "text-muted-foreground"}`}><Info className="h-4 w-4 shrink-0" />Para máxima compatibilidade, recomendamos QR Code escuro sobre fundo claro.</p>
          </div>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl border bg-card p-6">
            <h2 className="mb-4 text-xl font-bold">Seu QR Code</h2>
            <div className="grid aspect-square place-items-center rounded-2xl bg-secondary p-4">
              {result && png ? <img src={png} alt="QR Code gerado" className="h-full w-full object-contain" /> :
                <p className="px-6 text-center text-sm text-secondary-foreground/60">Preencha os campos e clique em Gerar QR Code.</p>}
            </div>
            {result && (
              <>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button onClick={() => download("png")} className="btn btn-primary min-h-11 px-3"><Download className="h-4 w-4" />PNG</button>
                  <button onClick={() => download("svg")} className="btn btn-primary min-h-11 px-3"><Download className="h-4 w-4" />SVG</button>
                  {typeof ClipboardItem !== "undefined" && <button onClick={copyImage} className="btn btn-ghost min-h-11 px-3"><Copy className="h-4 w-4" />Copiar</button>}
                  <button onClick={() => { setShowTest(!showTest); track("qr_test_clicked"); }} className="btn btn-ghost min-h-11 px-3"><Eye className="h-4 w-4" />Testar</button>
                </div>
                {showTest && (
                  <div className="mt-4 rounded-xl bg-surface p-4 text-sm">
                    <p className="mb-2 font-semibold">Este QR Code abrirá:</p>
                    <dl className="space-y-1">
                      {result.summary.map(([k, v]) => <div key={k} className="flex gap-2"><dt className="text-muted-foreground">{k}:</dt><dd className="break-all">{v}</dd></div>)}
                    </dl>
                    {kind === "location" && <a href={result.data} target="_blank" rel="noreferrer" className="mt-3 inline-block text-primary underline">Abrir no Google Maps</a>}
                  </div>
                )}
                {kind === "pix" && (
                  <div className="mt-4">
                    <p className="mb-1.5 text-sm font-semibold">PIX Copia e Cola</p>
                    <textarea readOnly rows={3} value={result.data} className="field font-mono text-xs" />
                    <button onClick={() => { navigator.clipboard.writeText(result.data); toast.success("Código PIX copiado."); }} className="btn btn-light mt-2 w-full"><Copy className="h-4 w-4" />Copiar código PIX</button>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="rounded-3xl border bg-card p-6">
            <h2 className="text-lg font-bold">Tamanho recomendado para a plaquinha</h2>
            <Field label="Distância aproximada de leitura">
              <select className="field" value={dist} onChange={(e) => setDist(Number(e.target.value))}>
                {distances.map(([l], i) => <option key={l} value={i}>{l}</option>)}
              </select>
            </Field>
            <p className="mt-3 text-sm">Para leitura de <b>{distances[dist]![0].toLowerCase()}</b>, recomendamos QR Code com pelo menos <b className="text-primary">{recCm.toLocaleString("pt-BR")} × {recCm.toLocaleString("pt-BR")} cm</b>.</p>
            <p className="mt-2 text-xs text-muted-foreground">Antes de produzir a peça, sempre faça um teste de leitura no tamanho real.</p>
          </div>
        </aside>
      </div>

      {hist.length > 0 && (
        <div className="mt-10 rounded-3xl border bg-card p-6">
          <h2 className="mb-4 text-xl font-bold">Últimos QR Codes</h2>
          <ul className="divide-y">
            {hist.map((h) => (
              <li key={h.id} className="flex items-center gap-3 py-3 text-sm">
                <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">{kinds.find((k) => k.id === h.kind)?.name}</span>
                <span className="flex-1 truncate">{h.label}</span>
                <span className="hidden text-xs text-muted-foreground sm:block">{new Date(h.date).toLocaleString("pt-BR")}</span>
                <button aria-label="Recriar" onClick={() => { setKind(h.kind); setF(h.form); if (h.kind !== "wifi" || h.form.wifiSec === "nopass") generate(h.kind, h.form); else toast("Digite a senha do Wi-Fi novamente."); }} className="grid h-10 w-10 place-items-center rounded-full hover:bg-surface"><RotateCcw className="h-4 w-4" /></button>
                <button aria-label="Excluir" onClick={() => saveHist(hist.filter((x) => x.id !== h.id))} className="grid h-10 w-10 place-items-center rounded-full hover:bg-surface"><Trash2 className="h-4 w-4" /></button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
