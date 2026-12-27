import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Workflow,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useApp } from "../store/AppProvider";
import { stagesOf } from "../crm";
import type { CrmStage, DealPhase } from "../types";

const FASE_LABEL: Record<DealPhase, string> = {
  prospeccao: "Prospecção",
  oportunidade: "Oportunidade",
};

const KIND_LABEL: Record<CrmStage["kind"], string> = {
  aberta: "Em andamento",
  ganho: "Fecha como ganho",
  perda: "Fecha como perda",
};

/**
 * Etapa 7 — "Configurar funil de vendas".
 *
 * The rule the whole screen is built around: nothing takes effect until Save.
 * Everything here edits a draft held in state; the funnel the CRM shows is
 * untouched until `saveCrmStages` succeeds. Cancel throws the draft away.
 */
export default function ConfigFunil() {
  const { crmStages, deals, saveCrmStages } = useApp();
  const [fase, setFase] = useState<DealPhase>("oportunidade");
  const [rascunho, setRascunho] = useState<CrmStage[]>([]);
  const [busy, setBusy] = useState(false);
  const [confirmarSaida, setConfirmarSaida] = useState<DealPhase | null>(null);
  const [excluindo, setExcluindo] = useState<CrmStage | null>(null);
  const [destino, setDestino] = useState("");
  /** stage id → where its deals must go, decided when it was removed. */
  const [mudancas, setMudancas] = useState<Record<string, string>>({});

  const salvas = useMemo(() => stagesOf(crmStages, fase), [crmStages, fase]);

  useEffect(() => {
    setRascunho(salvas);
    setMudancas({});
  }, [salvas]);

  const mudou = useMemo(
    () => JSON.stringify(rascunho) !== JSON.stringify(salvas),
    [rascunho, salvas],
  );

  const negociosEm = (stageId: string) =>
    deals.filter((d) => d.stageId === stageId).length;

  function trocarFase(nova: DealPhase) {
    if (nova === fase) return;
    if (mudou) {
      setConfirmarSaida(nova);
      return;
    }
    setFase(nova);
  }

  function renomear(id: string, name: string) {
    setRascunho((l) => l.map((s) => (s.id === id ? { ...s, name } : s)));
  }
  function mudarProb(id: string, v: number) {
    setRascunho((l) =>
      l.map((s) =>
        s.id === id ? { ...s, defaultProbability: Math.max(0, Math.min(100, v)) } : s,
      ),
    );
  }
  function mudarProposta(id: string, v: boolean) {
    setRascunho((l) =>
      l.map((s) => (s.id === id ? { ...s, requiresProposal: v || undefined } : s)),
    );
  }

  function mover(index: number, delta: number) {
    const destinoIdx = index + delta;
    if (destinoIdx < 0 || destinoIdx >= rascunho.length) return;
    const copia = [...rascunho];
    [copia[index], copia[destinoIdx]] = [copia[destinoIdx], copia[index]];
    setRascunho(copia.map((s, i) => ({ ...s, order: i })));
  }

  function acrescentar() {
    const id = `stage:${fase}:${Date.now()}`;
    setRascunho((l) => [
      ...l,
      {
        id,
        phase: fase,
        name: "Nova etapa",
        order: l.length,
        kind: "aberta",
        defaultProbability: 50,
      },
    ]);
  }

  function pedirExclusao(etapa: CrmStage) {
    const presos = negociosEm(etapa.id);
    if (presos === 0) {
      remover(etapa, undefined);
      return;
    }
    setDestino("");
    setExcluindo(etapa);
  }

  function remover(etapa: CrmStage, paraOnde: string | undefined) {
    setRascunho((l) =>
      l.filter((s) => s.id !== etapa.id).map((s, i) => ({ ...s, order: i })),
    );
    if (paraOnde) setMudancas((m) => ({ ...m, [etapa.id]: paraOnde }));
    setExcluindo(null);
  }

  async function salvar() {
    const vazio = rascunho.find((s) => !s.name.trim());
    if (vazio) {
      toast.error("Toda etapa precisa de um nome.");
      return;
    }
    if (!rascunho.length) {
      toast.error("O funil não pode ficar sem nenhuma etapa.");
      return;
    }
    for (const tipo of ["ganho", "perda"] as const) {
      if (rascunho.filter((s) => s.kind === tipo).length > 1) {
        toast.error(`Só pode haver uma etapa que ${KIND_LABEL[tipo].toLowerCase()}.`);
        return;
      }
    }
    setBusy(true);
    try {
      await saveCrmStages(
        fase,
        rascunho.map((s, i) => ({ ...s, order: i, name: s.name.trim() })),
        mudancas,
      );
      toast.success("Funil salvo. O CRM já está com as etapas novas.");
      setMudancas({});
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não deu para salvar o funil.");
    } finally {
      setBusy(false);
    }
  }

  function cancelar() {
    setRascunho(salvas);
    setMudancas({});
  }

  return (
    <section className="space-y-4 rounded-xl border border-border bg-card p-4">
      <header className="flex items-start gap-2">
        <Workflow className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
        <div>
          <h2 className="text-sm font-medium">Configurar funil de vendas</h2>
          <p className="text-xs text-muted-foreground">
            Crie, renomeie, reordene e exclua etapas. <strong>Nada muda no CRM
            até você clicar em Salvar</strong> — e uma etapa com negócios dentro
            só sai depois que você disser para onde eles vão.
          </p>
        </div>
      </header>

      <Tabs value={fase} onValueChange={(v) => trocarFase(v as DealPhase)}>
        <TabsList>
          <TabsTrigger value="prospeccao">{FASE_LABEL.prospeccao}</TabsTrigger>
          <TabsTrigger value="oportunidade">{FASE_LABEL.oportunidade}</TabsTrigger>
        </TabsList>
      </Tabs>

      <ul className="space-y-2">
        {rascunho.map((etapa, i) => {
          const presos = negociosEm(etapa.id);
          return (
            <li
              key={etapa.id}
              className="space-y-2 rounded-lg border border-border bg-background p-3"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="w-5 shrink-0 text-xs text-muted-foreground">
                  {i + 1}.
                </span>
                <Input
                  value={etapa.name}
                  onChange={(e) => renomear(etapa.id, e.target.value)}
                  className="min-w-[8rem] flex-1"
                  aria-label={`Nome da etapa ${i + 1}`}
                />
                <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                  {KIND_LABEL[etapa.kind]}
                </span>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8"
                  onClick={() => mover(i, -1)}
                  disabled={i === 0}
                  aria-label={`Subir ${etapa.name}`}
                >
                  <ArrowUp className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8"
                  onClick={() => mover(i, 1)}
                  disabled={i === rascunho.length - 1}
                  aria-label={`Descer ${etapa.name}`}
                >
                  <ArrowDown className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8 text-destructive"
                  onClick={() => pedirExclusao(etapa)}
                  aria-label={`Excluir ${etapa.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap items-center gap-4 pl-7">
                <div className="flex items-center gap-2">
                  <Label
                    htmlFor={`prob-${etapa.id}`}
                    className="text-[11px] text-muted-foreground"
                  >
                    Chance de fechar
                  </Label>
                  <Input
                    id={`prob-${etapa.id}`}
                    type="number"
                    min={0}
                    max={100}
                    value={etapa.defaultProbability}
                    onChange={(e) => mudarProb(etapa.id, Number(e.target.value))}
                    className="h-8 w-20"
                  />
                  <span className="text-[11px] text-muted-foreground">%</span>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id={`prop-${etapa.id}`}
                    checked={!!etapa.requiresProposal}
                    onCheckedChange={(v) => mudarProposta(etapa.id, v)}
                  />
                  <Label
                    htmlFor={`prop-${etapa.id}`}
                    className="cursor-pointer text-[11px] text-muted-foreground"
                  >
                    Exige proposta anexada
                  </Label>
                </div>
                <span className="text-[11px] text-muted-foreground">
                  {presos === 0
                    ? "nenhum negócio aqui"
                    : `${presos} negócio(s) nesta etapa`}
                </span>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" onClick={acrescentar} className="gap-1">
          <Plus className="h-4 w-4" /> Nova etapa
        </Button>
        <div className="ml-auto flex items-center gap-2">
          {mudou && (
            <span className="text-xs text-amber-600 dark:text-amber-400">
              Alterações não salvas.
            </span>
          )}
          <Button variant="ghost" onClick={cancelar} disabled={!mudou || busy} className="gap-1">
            <RotateCcw className="h-4 w-4" /> Cancelar
          </Button>
          <Button onClick={salvar} disabled={!mudou || busy} className="gap-1">
            <Save className="h-4 w-4" /> Salvar funil
          </Button>
        </div>
      </div>

      {/* Excluir etapa que tem negócios: para onde eles vão? */}
      <AlertDialog open={!!excluindo} onOpenChange={(o) => !o && setExcluindo(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Para onde vão os negócios de “{excluindo?.name}”?
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3">
                <p>
                  Esta etapa tem{" "}
                  <strong>{excluindo ? negociosEm(excluindo.id) : 0} negócio(s)</strong>.
                  Nenhum é apagado: escolha a etapa que vai recebê-los.
                </p>
                <Select value={destino} onValueChange={setDestino}>
                  <SelectTrigger>
                    <SelectValue placeholder="Escolha a etapa de destino" />
                  </SelectTrigger>
                  <SelectContent>
                    {rascunho
                      .filter((s) => s.id !== excluindo?.id)
                      .map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                          {s.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Deixar como está</AlertDialogCancel>
            <AlertDialogAction
              disabled={!destino}
              onClick={() => excluindo && remover(excluindo, destino)}
            >
              Mover e excluir a etapa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Sair do funil com alterações não salvas */}
      <AlertDialog
        open={!!confirmarSaida}
        onOpenChange={(o) => !o && setConfirmarSaida(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sair sem salvar?</AlertDialogTitle>
            <AlertDialogDescription>
              Você mexeu no funil {FASE_LABEL[fase]} e ainda não salvou. Trocar de
              funil agora descarta essas alterações.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Voltar e salvar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (confirmarSaida) setFase(confirmarSaida);
                setConfirmarSaida(null);
              }}
            >
              Descartar alterações
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
