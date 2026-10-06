// Pure payload builders for the QR generator (no network).
import QRCode from "qrcode";

function emv(id: string, value: string) {
  return id + value.length.toString().padStart(2, "0") + value;
}

export function crc16(payload: string) {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

const ascii = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\x20-\x7E]/g, "");

export type PixKeyType = "cpf" | "cnpj" | "phone" | "email" | "random";

export function normalizePixKey(type: PixKeyType, key: string) {
  const k = key.trim();
  if (type === "cpf" || type === "cnpj") return k.replace(/\D/g, "");
  if (type === "phone") {
    const d = k.replace(/\D/g, "");
    return "+" + (d.startsWith("55") && d.length >= 12 ? d : "55" + d);
  }
  if (type === "email") return k.toLowerCase();
  return k;
}

export function validatePixKey(type: PixKeyType, key: string) {
  const k = normalizePixKey(type, key);
  if (type === "cpf") return k.length === 11;
  if (type === "cnpj") return k.length === 14;
  if (type === "phone") return /^\+55\d{10,11}$/.test(k);
  if (type === "email") return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(k) && k.length <= 77;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(k);
}

export function buildPix(o: { key: string; name: string; city: string; amount?: number | undefined; txid?: string; description?: string }) {
  let account = emv("00", "br.gov.bcb.pix") + emv("01", o.key);
  const desc = ascii(o.description ?? "").slice(0, 40);
  if (desc) account += emv("02", desc);
  const txid = ascii(o.txid ?? "").replace(/[^A-Za-z0-9]/g, "").slice(0, 25) || "***";
  let p =
    emv("00", "01") +
    emv("26", account) +
    emv("52", "0000") +
    emv("53", "986") +
    (o.amount ? emv("54", o.amount.toFixed(2)) : "") +
    emv("58", "BR") +
    emv("59", ascii(o.name).toUpperCase().slice(0, 25)) +
    emv("60", ascii(o.city).toUpperCase().slice(0, 15)) +
    emv("62", emv("05", txid)) +
    "6304";
  return p + crc16(p);
}

const wifiEsc = (s: string) => s.replace(/([\\;,:"])/g, "\\$1");
export function buildWifi(o: { ssid: string; password: string; security: "WPA" | "WPA3" | "WEP" | "nopass"; hidden: boolean }) {
  const t = o.security === "WPA3" ? "SAE" : o.security;
  let s = `WIFI:T:${t};S:${wifiEsc(o.ssid)};`;
  if (o.security !== "nopass") s += `P:${wifiEsc(o.password)};`;
  if (o.hidden) s += "H:true;";
  return s + ";";
}

export function normalizeUrl(raw: string) {
  const v = raw.trim();
  if (!v || /\s/.test(v)) return null;
  const withProto = /^https?:\/\//i.test(v) ? v : "https://" + v;
  try {
    const u = new URL(withProto);
    if (!u.hostname.includes(".")) return null;
    return u.toString();
  } catch {
    return null;
  }
}

export function parseAmount(v: string) {
  const s = v.trim().replace(/\./g, "").replace(",", ".");
  if (!s) return undefined;
  const n = Number(s);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : NaN;
}

/**
 * SVG for 3D slicers / laser software (e.g. Flashforge, Bambu, LightBurn):
 * only the dark modules as filled shapes — no background square, no strokes —
 * so the importer extrudes just the QR pattern in relief.
 */
export function buildReliefSvg(
  text: string,
  opts: { errorCorrectionLevel?: "L" | "M" | "Q" | "H"; margin?: number; color?: string; moduleMm?: number } = {},
): string {
  const qr = QRCode.create(text, { errorCorrectionLevel: opts.errorCorrectionLevel ?? "Q" });
  const n = qr.modules.size;
  const m = Math.max(0, opts.margin ?? 0);
  const total = n + m * 2;
  const mm = opts.moduleMm ?? 1;
  let d = "";
  for (let y = 0; y < n; y++) {
    let x = 0;
    while (x < n) {
      if (!qr.modules.get(y, x)) { x++; continue; }
      const start = x;
      while (x < n && qr.modules.get(y, x)) x++;
      // Closed filled rectangle per horizontal run of dark modules.
      d += `M${start + m} ${y + m}h${x - start}v1h-${x - start}z`;
    }
  }
  const fill = opts.color ?? "#000000";
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${total * mm}mm" height="${total * mm}mm" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges"><path fill="${fill}" fill-rule="nonzero" d="${d}"/></svg>\n`;
}
