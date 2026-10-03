import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar no painel | Superior Criativo" },
      { name: "description", content: "Acesso da equipe Superior Criativo ao painel de QR Codes." },
      { property: "og:title", content: "Entrar no painel | Superior Criativo" },
      { property: "og:description", content: "Acesso da equipe ao painel de QR Codes." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/admin/qrcodes", replace: true });
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (session) navigate({ to: "/admin/qrcodes", replace: true });
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "in") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + "/auth" } });
        if (error) throw error;
        if (!data.session) toast.success("Conta criada! Confirme pelo link enviado ao seu e-mail.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? (err.message === "Invalid login credentials" ? "E-mail ou senha incorretos." : err.message) : "Não foi possível entrar.");
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/auth" });
    if (r.error) toast.error("Não foi possível entrar com Google.");
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <p className="eyebrow">Área da equipe</p>
      <h1 className="mt-2 font-display text-3xl font-bold">{mode === "in" ? "Entrar no painel" : "Criar acesso"}</h1>
      <p className="mt-2 text-sm text-muted-foreground">Painel para gerenciar os QR Codes das plaquinhas.</p>
      <form onSubmit={submit} className="mt-8 space-y-4 rounded-3xl border bg-card p-6">
        <label className="block space-y-1.5 text-sm font-medium"><span>E-mail</span>
          <input className="field" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </label>
        <label className="block space-y-1.5 text-sm font-medium"><span>Senha</span>
          <input className="field" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "in" ? "current-password" : "new-password"} />
        </label>
        <button disabled={busy} className="btn btn-primary w-full">{busy ? "Aguarde..." : mode === "in" ? "Entrar" : "Criar conta"}</button>
        <button type="button" onClick={google} className="btn btn-ghost w-full border">Continuar com Google</button>
      </form>
      <button onClick={() => setMode(mode === "in" ? "up" : "in")} className="mt-4 w-full text-center text-sm text-muted-foreground hover:text-foreground">
        {mode === "in" ? "Ainda não tem acesso? Criar conta" : "Já tem conta? Entrar"}
      </button>
    </div>
  );
}
