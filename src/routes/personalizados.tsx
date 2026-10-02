import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, CheckCircle2, MessageCircle, Upload, Building2 } from "lucide-react";
import nameImg from "@/assets/p-name.jpg";
import { WA_CUSTOM, waLink } from "@/lib/products";

export const Route = createFileRoute("/personalizados")({
  head: () => ({
    meta: [
      { title: "Personalizados em impressão 3D — Superior Criativo" },
      { name: "description", content: "Você imagina, a gente cria. Peças personalizadas em impressão 3D para setup, presentes e empresas. Peça seu orçamento." },
      { property: "og:title", content: "Você imagina. A gente cria. — Superior Criativo" },
      { property: "og:description", content: "Envie sua ideia e receba um orçamento para uma peça produzida especialmente para você." },
    ],
  }),
  component: Custom,
});

const examples = ["Seu nome ou nickname", "Logo da empresa", "Suporte personalizado", "Peça para setup", "Presente exclusivo", "Decoração", "Produto gamer", "Projeto sob medida"];
const how = [
  ["Conte sua ideia", "Você explica o que gostaria de produzir."],
  ["Envie referências", "Pode enviar fotos, desenhos, links ou imagens."],
  ["Nós avaliamos", "Analisamos tamanho, material, complexidade e viabilidade."],
  ["Você recebe o orçamento", "Enviamos valor e prazo antes da produção."],
  ["Produção", "Após aprovação, começamos a fabricação."],
  ["Envio", "Sua peça é revisada, embalada e enviada."],
];
const types = ["Gamer", "Geek", "Decoração", "Presente", "Empresa", "Logo", "Suporte", "Peça funcional", "Outro"];
const sizes = ["Pequeno", "Médio", "Grande", "Não sei"];
const budgets = ["Até R$50", "R$50 a R$100", "R$100 a R$250", "R$250 a R$500", "Acima de R$500", "Quero receber uma estimativa"];

function Custom() {
  const [sent, setSent] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [size, setSize] = useState("Não sei");

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-2 md:items-center md:py-20">
          <div>
            <p className="eyebrow mb-4">Personalizados</p>
            <h1 className="text-5xl font-bold leading-[1.02] md:text-6xl">Você imagina. <span className="text-primary">A gente cria.</span></h1>
            <p className="mt-5 max-w-lg text-lg text-muted-foreground">Envie sua ideia e nós avaliamos como transformar ela em uma peça produzida especialmente para você.</p>
            <a href="#formulario" className="btn btn-primary mt-8">Quero fazer um projeto <ArrowRight className="h-4 w-4" /></a>
          </div>
          <img src={nameImg} alt="Placa personalizada com nickname em impressão 3D" width={800} height={1000} className="aspect-[4/5] w-full rounded-3xl object-cover md:aspect-square" />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10">
        <h2 className="mb-6 text-3xl font-bold">O que dá para criar</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {examples.map((e) => <div key={e} className="rounded-2xl border bg-card p-5 font-semibold">{e}</div>)}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10">
        <h2 className="mb-6 text-3xl font-bold">Como funciona</h2>
        <ol className="grid gap-3 md:grid-cols-3">
          {how.map(([t, d], i) => (
            <li key={t} className="rounded-2xl border bg-card p-6">
              <span className="font-display text-3xl font-bold text-primary">{i + 1}</span>
              <h3 className="mt-2 font-bold">{t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="formulario" className="mx-auto max-w-3xl scroll-mt-24 px-4 py-14">
        <div className="rounded-3xl border bg-card p-6 md:p-10">
          {sent ? (
            <div className="py-10 text-center">
              <CheckCircle2 className="mx-auto h-14 w-14 text-success" />
              <h2 className="mt-4 text-3xl font-bold">Recebemos seu projeto!</h2>
              <p className="mt-3 text-muted-foreground">Vamos analisar sua ideia e entrar em contato pelo WhatsApp ou e-mail informado.</p>
              <a href={waLink(WA_CUSTOM)} target="_blank" rel="noreferrer" className="btn btn-primary mt-8"><MessageCircle className="h-4 w-4" /> Falar pelo WhatsApp</a>
            </div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); setSent(true); window.scrollTo({ top: (e.currentTarget as HTMLFormElement).offsetTop - 100 }); }} className="space-y-5">
              <h2 className="text-3xl font-bold">Conte sua ideia para a gente</h2>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="space-y-1.5 text-sm font-medium">Nome<input required maxLength={100} className="field" /></label>
                <label className="space-y-1.5 text-sm font-medium">WhatsApp<input required type="tel" inputMode="tel" maxLength={20} placeholder="(11) 99999-9999" className="field" /></label>
                <label className="space-y-1.5 text-sm font-medium">E-mail<input required type="email" maxLength={255} className="field" /></label>
                <label className="space-y-1.5 text-sm font-medium">Cidade / Estado<input maxLength={100} className="field" /></label>
              </div>
              <label className="block space-y-1.5 text-sm font-medium">Tipo de projeto
                <select required className="field" defaultValue=""><option value="" disabled>Selecione</option>{types.map((t) => <option key={t}>{t}</option>)}</select>
              </label>
              <label className="block space-y-1.5 text-sm font-medium">O que você gostaria de criar?
                <textarea required rows={5} maxLength={2000} className="field" placeholder="Exemplo: Quero um suporte para controle inspirado em GTA VI nas cores preto e laranja." />
              </label>
              <div className="space-y-2 text-sm font-medium">Tamanho aproximado
                <div className="flex flex-wrap gap-2">
                  {sizes.map((s) => (
                    <button type="button" key={s} onClick={() => setSize(s)} className={`min-h-11 rounded-full border px-4 ${s === size ? "border-primary bg-primary/10 text-primary" : ""}`}>{s}</button>
                  ))}
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="space-y-1.5 text-sm font-medium">Quantidade<input type="number" min={1} defaultValue={1} className="field" /></label>
                <label className="space-y-1.5 text-sm font-medium">Quando você precisa?<input type="date" className="field" /></label>
              </div>
              <label className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border border-dashed p-6 text-center text-sm hover:border-primary">
                <Upload className="h-6 w-6 text-primary" />
                <span className="font-medium">Envie referências</span>
                <span className="text-xs text-muted-foreground">JPG, PNG ou PDF • várias imagens</span>
                <input type="file" multiple accept=".jpg,.jpeg,.png,.pdf" className="sr-only" onChange={(e) => setFiles(Array.from(e.target.files ?? []))} />
                {files.length > 0 && <span className="text-xs text-primary">{files.length} arquivo(s) selecionado(s)</span>}
              </label>
              <label className="block space-y-1.5 text-sm font-medium">Orçamento aproximado
                <select className="field" defaultValue="Quero receber uma estimativa">{budgets.map((b) => <option key={b}>{b}</option>)}</select>
              </label>
              <label className="flex items-start gap-3 text-sm text-muted-foreground">
                <input required type="checkbox" className="mt-1 h-4 w-4 accent-primary" />
                Entendo que produtos personalizados passam por análise antes da confirmação do pedido.
              </label>
              <button className="btn btn-primary w-full">Enviar minha ideia</button>
            </form>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid gap-8 rounded-3xl border bg-card p-8 md:grid-cols-2 md:items-center md:p-12">
          <div>
            <Building2 className="h-8 w-8 text-primary" />
            <h2 className="mt-4 text-3xl font-bold md:text-4xl">Sua marca também pode virar produto.</h2>
            <p className="mt-3 text-muted-foreground">Produzimos peças personalizadas para empresas, eventos, equipes e criadores.</p>
            <a href={waLink("Olá! Gostaria de um orçamento de personalizados para minha empresa.")} target="_blank" rel="noreferrer" className="btn btn-primary mt-6">Solicitar orçamento para empresa</a>
          </div>
          <div className="flex flex-wrap gap-2">
            {["Brindes", "Placas", "Logos", "Decoração", "Displays", "Presentes corporativos", "Peças promocionais", "Produtos em quantidade"].map((t) => (
              <span key={t} className="rounded-full border bg-surface px-4 py-2.5 text-sm">{t}</span>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
