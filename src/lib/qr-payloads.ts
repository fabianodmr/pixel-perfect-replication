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
 * Traces the outline of the dark area of a module matrix into closed polygons
 * (absolute coordinates). Neighbouring modules are merged into one shape and
 * holes get the opposite winding, so the result fills correctly with either
 * nonzero or even-odd rules — slicers then extrude a solid QR, not outlines.
 */
export function traceQrContours(size: number, dark: (x: number, y: number) => boolean): [number, number][][] {
  const isDark = (x: number, y: number) => x >= 0 && y >= 0 && x < size && y < size && dark(x, y);
  // Directed boundary edges, dark always on the right-hand side (screen coords).
  const out = new Map<string, [number, number][]>();
  const add = (ax: number, ay: number, bx: number, by: number) => {
    const k = `${ax},${ay}`;
    const list = out.get(k) ?? [];
    list.push([bx, by]);
    out.set(k, list);
  };
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    if (!isDark(x, y)) continue;
    if (!isDark(x, y - 1)) add(x, y, x + 1, y);
    if (!isDark(x + 1, y)) add(x + 1, y, x + 1, y + 1);
    if (!isDark(x, y + 1)) add(x + 1, y + 1, x, y + 1);
    if (!isDark(x - 1, y)) add(x, y + 1, x, y);
  }
  const loops: [number, number][][] = [];
  for (const startKey of [...out.keys()]) {
    while ((out.get(startKey)?.length ?? 0) > 0) {
      const [sx, sy] = startKey.split(",").map(Number) as [number, number];
      const pts: [number, number][] = [[sx, sy]];
      let [cx, cy] = [sx, sy];
      let dir: [number, number] | null = null;
      for (let guard = 0; guard < 4 * size * size + 8; guard++) {
        const k = `${cx},${cy}`;
        const list = out.get(k);
        if (!list || list.length === 0) break;
        let idx = 0;
        if (list.length > 1 && dir) {
          // Diagonal touch: turn right so each module group stays its own shape.
          const right: [number, number] = [-dir[1], dir[0]];
          const j = list.findIndex(([nx, ny]) => nx - cx === right[0] && ny - cy === right[1]);
          if (j >= 0) idx = j;
        }
        const [nx, ny] = list.splice(idx, 1)[0]!;
        dir = [nx - cx, ny - cy];
        cx = nx; cy = ny;
        if (cx === sx && cy === sy) break;
        pts.push([cx, cy]);
      }
      // Drop collinear points.
      const clean = pts.filter((p, i) => {
        const a = pts[(i - 1 + pts.length) % pts.length]!;
        const b = pts[(i + 1) % pts.length]!;
        return (p[0] - a[0]) * (b[1] - p[1]) !== (p[1] - a[1]) * (b[0] - p[0]);
      });
      if (clean.length >= 3) loops.push(clean);
    }
  }
  return loops;
}

/**
 * SVG for 3D slicers / laser software (e.g. Flashforge, Bambu, LightBurn):
 * one solid filled shape for the dark modules — no background, no strokes,
 * only absolute commands — so the importer extrudes the QR pattern in relief.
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
  const loops = traceQrContours(n, (x, y) => Boolean(qr.modules.get(y, x)));
  const d = loops
    .map((l) => "M" + l.map(([x, y]) => `${x + m} ${y + m}`).join(" L") + " Z")
    .join(" ");
  const fill = opts.color ?? "#000000";
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${total * mm}mm" height="${total * mm}mm" viewBox="0 0 ${total} ${total}"><path fill="${fill}" stroke="none" fill-rule="nonzero" d="${d}"/></svg>\n`;
}
