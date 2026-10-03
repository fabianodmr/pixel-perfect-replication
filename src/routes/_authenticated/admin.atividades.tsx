import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { fmtDate } from "@/lib/admin";
import { EmptyState, PageHeader, Panel, SkeletonRows } from "@/components/admin/ui";

export const Route = createFileRoute("/_authenticated/admin/atividades")({
  component: ActivityPage,
});

function ActivityPage() {
  const log = useQuery({
    queryKey: ["activity"],
    queryFn: async () => {
      const { data, error } = await supabase.from("activity_log").select("*").order("created_at", { ascending: false }).limit(200);
      if (error) throw error;
      return data;
    },
  });
  return (
    <>
      <PageHeader title="Atividades" subtitle="Registro das ações importantes feitas no painel." />
      {log.isLoading ? <SkeletonRows /> : !log.data?.length ? (
        <EmptyState title="Nenhuma atividade ainda" text="Quando alguém mudar um pedido ou produto, aparece aqui." />
      ) : (
        <Panel>
          <ul className="divide-y">
            {log.data.map((a) => (
              <li key={a.id} className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 text-sm">
                <span><strong>{a.actor_email ?? "Sistema"}</strong> {a.action}</span>
                <time className="text-xs text-muted-foreground">{fmtDate(a.created_at)}</time>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </>
  );
}
