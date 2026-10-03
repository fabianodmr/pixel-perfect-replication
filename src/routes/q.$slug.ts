import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

/**
 * Public scan endpoint for dynamic QR Codes.
 * The printed QR always points here; the destination is looked up (and the
 * scan counted) by a database function, so the table itself stays private.
 */
export const Route = createFileRoute("/q/$slug")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const slug = String(params.slug ?? "").toLowerCase();
        if (!/^[a-z0-9-]{3,40}$/.test(slug)) return notFound();
        const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
        const db = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
          auth: { persistSession: false, autoRefreshToken: false },
          global: {
            fetch: (input, init) => {
              const h = new Headers(init?.headers);
              if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
              h.set("apikey", key);
              return fetch(input, { ...init, headers: h });
            },
          },
        });
        const { data, error } = await db.rpc("resolve_qr", { _slug: slug });
        if (error) {
          console.error("resolve_qr failed", error);
          return new Response("Erro temporário. Tente novamente.", { status: 503 });
        }
        if (!data || !/^https?:\/\//i.test(data)) return notFound();
        return new Response(null, { status: 302, headers: { Location: data, "Cache-Control": "no-store" } });
      },
    },
  },
});

function notFound() {
  return new Response(
    `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>QR Code inativo</title><body style="font-family:sans-serif;background:#141416;color:#eee;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center"><div><h1>QR Code inativo</h1><p>Este QR Code não está ativo no momento.</p></div></body></html>`,
    { status: 404, headers: { "content-type": "text/html; charset=utf-8" } },
  );
}
