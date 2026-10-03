import { normalizeUrl } from "@/lib/qr-payloads";

export type DynKind = "pix" | "instagram" | "whatsapp" | "site" | "google" | "localizacao" | "outro";

export const PIX_PREFIX = "pix:";

export const DYN_KINDS: { id: DynKind; name: string; placeholder: string; hint: string }[] = [
  { id: "pix", name: "PIX", placeholder: "", hint: "Quem lê o QR cai numa página com o código PIX Copia e Cola para pagar." },
  { id: "instagram", name: "Instagram", placeholder: "@superiorcriativo", hint: "Digite o @ do perfil." },
  { id: "whatsapp", name: "WhatsApp", placeholder: "11 99999-9999", hint: "Número com DDD. O +55 é colocado automaticamente." },
  { id: "google", name: "Google", placeholder: "https://g.page/r/...", hint: "Link de avaliação ou do perfil no Google." },
  { id: "site", name: "Site", placeholder: "www.seusite.com.br", hint: "Qualquer endereço de site." },
  { id: "localizacao", name: "Localização", placeholder: "Rua Exemplo, 123 - São Paulo", hint: "Endereço ou link do Google Maps." },
  { id: "outro", name: "Outro link", placeholder: "https://...", hint: "Cardápio, catálogo, formulário, etc." },
];

/** Turns what the user typed into a full https URL, or returns an error message. */
export function toDestination(kind: DynKind, raw: string): { ok: true; url: string } | { ok: false; error: string } {
  const v = raw.trim();
  if (!v) return { ok: false, error: "Preencha o destino." };
  if (kind === "pix") {
    // For PIX, `raw` is the full EMV "copia e cola" payload built by the form.
    if (!v.startsWith("000201")) return { ok: false, error: "Código PIX inválido." };
    return { ok: true, url: PIX_PREFIX + v };
  }
  switch (kind) {
    case "instagram": {
      if (/instagram\.com\//i.test(v)) {
        const u = normalizeUrl(v);
        return u ? { ok: true, url: u } : { ok: false, error: "Link do Instagram inválido." };
      }
      const u = v.replace(/^@/, "");
      if (!/^[A-Za-z0-9._]{1,30}$/.test(u)) return { ok: false, error: "Usuário do Instagram inválido." };
      return { ok: true, url: `https://instagram.com/${u}` };
    }
    case "whatsapp": {
      if (/wa\.me\/|whatsapp\.com/i.test(v)) {
        const u = normalizeUrl(v);
        return u ? { ok: true, url: u } : { ok: false, error: "Link do WhatsApp inválido." };
      }
      let n = v.replace(/\D/g, "");
      if (n.length >= 10 && n.length <= 11) n = "55" + n;
      if (n.length < 12 || n.length > 15) return { ok: false, error: "Número de WhatsApp inválido." };
      return { ok: true, url: `https://wa.me/${n}` };
    }
    case "localizacao": {
      if (/^https?:\/\//i.test(v) || /maps\.|goo\.gl/i.test(v)) {
        const u = normalizeUrl(v);
        if (u) return { ok: true, url: u };
      }
      if (v.length < 3) return { ok: false, error: "Endereço muito curto." };
      return { ok: true, url: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v)}` };
    }
    default: {
      const u = normalizeUrl(v);
      return u ? { ok: true, url: u } : { ok: false, error: "Digite um link válido." };
    }
  }
}

export function makeSlug(label: string): string {
  const base = label
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
    .slice(0, 28) || "qr";
  const rand = Math.random().toString(36).slice(2, 6);
  return `${base}-${rand}`;
}

export function scanUrl(slug: string): string {
  return `${window.location.origin}/q/${slug}`;
}
