import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Link2, Plus, RotateCcw, Save, Trash2 } from "lucide-react";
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
import type {
  FieldBinding,
  FieldDefinition,
  FieldKind,
  FieldScope,
} from "../types";

const ESCOPO_LABEL: Record<FieldScope, string> = {
  cliente: "Ficha do cliente",
  negocio: "Negócio do CRM",
  projeto: "Projeto",
};

const TIPO_LABEL: Record<FieldKind, string> = {
  texto: "Texto",
  texto_longo: "Texto longo",
  numero: "Número",
  data: "Data",
  selecao: "Seleção",
  simnao: "Sim / não",
};

const LIGACAO_LABEL: Record<FieldBinding, string> = {
  name: "Nome do cliente",
  document: "CNPJ / CPF",
  email: "E-mail",
  phone: "Telefone",
  city: "Cidade",
  address: "Endereço",
  segment: "Segmento",
};

const SEM_LIGACAO = "__nenhuma__";

/**
 * Etapa 9 — campos personalizados.
 *
 * The part of the brief that matters most here: "campos novos que eu criar no
 * futuro devem poder ser ligados a uma informação já existente". A bound field
 * stores nothing of its own — the screen reads the client record — which is how
 * a new field avoids becoming a second home for the same fact.
 */
export default function CamposPersonalizados() {
  const { fieldDefinitions, fieldValues, saveFieldDefinitions } = useApp();
  const [escopo, setEscopo] = useState<FieldScope>("cliente");
  const [rascunho, setRascunho] = useState<FieldDefinition[]>([]);
  const [busy, setBusy] = useState(false);
  const [confirmarSaida, setConfirmarSaida] = useState<FieldScope | null>(null);
  const [excluindo, setExcluindo] = useState<FieldDefinition | null>(null);

  const salvos = useMemo(
    () =>
      fieldDefinitions
        .filter((f) => f.scope === escopo)
        .sort((a, b) => a.order - b.order),
    [fieldDefinitions, escopo],
  );

  useEffect(() => setRascunho(salvos), [salvos]);

  const mudou = useMemo(
    () => JSON.stringify(rascunho) !== JSON.stringify(salvos),
    [rascunho, salvos],
  );

  const valoresDe = (id: string) =>
    fieldValues.filter((v) => v.definitionId === id && v.value).length;

  function trocarEscopo(novo: FieldScope) {
    if (novo === escopo) return;
    if (mudou) {
      setConfirmarSaida(novo);
      return;
    }
    setEscopo(novo);
  }

  const mudar = (id: string, patch: Partial<FieldDefinition>) =>
    setRascunho((l) => l.map((f) => (f.id === id ? { ...f, ...patch } : f)));

  function mudarTipo(id: string, kind: FieldKind) {
    // Um campo ligado à ficha é sempre texto espelhado; mudar o tipo desfaz a
    // ligação em vez de deixar os dois estados brigando.
    mudar(id, {
      kind,
      options: kind === "selecao" ? ["Opção 1"] : [],
      boundTo: kind === "texto" ? undefined : undefined,
    });
  }

  function mudarLigacao(id: string, valor: string) {
    if (valor === SEM_LIGACAO) {
      mudar(id, { boundTo: undefined });
      return;
    }
    mudar(id, { boundTo: valor as FieldBinding, kind: "texto", options: [] });
  }

  function mover(i: number, delta: number) {
    const j = i + delta;
    if (j < 0 || j >= rascunho.length) return;
    const copia = [...rascunho];
    [copia[i], copia[j]] = [copia[j], copia[i]];
    setRascunho(copia.map((f, k) => ({ ...f, order: k })));
  }

  function acrescentar() {
    const agora = new Date().toISOString();
    setRascunho((l) => [
      ...l,
      {
        id: `fd_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        scope: escopo,
        label: "Novo campo",
        kind: "texto",
        options: [],
        required: false,
        order: l.length,
        createdAt: agora,
        updatedAt: agora,
      },
    ]);
  }

  function pedirExclusao(campo: FieldDefinition) {
    if (valoresDe(campo.id) === 0) {
      remover(campo);
      return;
    }
    setExcluindo(campo);
  }

  function remover(campo: FieldDefinition) {
    setRascunho((l) =>
      l.filter((f) => f.id !== campo.id).map((f, i) => ({ ...f, order: i })),
    );
    setExcluindo(null);
  }

  async function salvar() {
    if (rascunho.some((f) => !f.label.trim())) {
      toast.error("Todo campo precisa de um nome.");
      return;
    }
    const semOpcao = rascunho.find((f) => f.kind === "selecao" && !f.options.length);
    if (semOpcao) {
      toast.error(`“${semOpcao.label}” é de seleção e precisa de pelo menos uma opção.`);
      return;
    }
    const duplicada = rascunho.find(
      (f, i) => f.boundTo && rascunho.findIndex((o) => o.boundTo === f.boundTo) !== i,
    );
    if (duplicada) {
      toast.error(
        `Dois campos ligados a ${LIGACAO_LABEL[duplicada.boundTo!]}. Uma informação, um campo.`,
      );
      return;
    }
    setBusy(true);
    try {
      await saveFieldDefinitions(
        escopo,
        rascunho.map((f, i) => ({ ...f, order: i, label: f.label.trim() })),
      );
      toast.success("Campos salvos.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não deu para salvar.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-4 rounded-xl border border-border bg-card p-4">
      <header>
        <h2 className="text-sm font-medium">Campos personalizados</h2>
        <p className="text-xs text-muted-foreground">
          Crie campos próprios e escolha o tipo. Um campo pode ser{" "}
          <strong>ligado a uma informação que já existe</strong> na ficha do
          cliente — aí ele não guarda valor próprio, só mostra o da ficha, e
          corrigir num lugar corrige em todos. Nada vale até clicar em Salvar.
        </p>
      </header>

      <Tabs value={escopo} onValueChange={(v) => trocarEscopo(v as FieldScope)}>
        <TabsList className="flex-wrap">
          {(Object.keys(ESCOPO_LABEL) as FieldScope[]).map((e) => (
            <TabsTrigger key={e} value={e}>
              {ESCOPO_LABEL[e]}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {rascunho.length === 0 && (
        <p className="rounded-lg border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
          Nenhum campo próprio em {ESCOPO_LABEL[escopo]} ainda.
        </p>
      )}

      <ul className="space-y-2">
        {rascunho.map((campo, i) => (
          <li
            key={campo.id}
            className="space-y-2 rounded-lg border border-border bg-background p-3"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="w-5 shrink-0 text-xs text-muted-foreground">{i + 1}.</span>
              <Input
                value={campo.label}
                onChange={(e) => mudar(campo.id, { label: e.target.value })}
                className="min-w-[8rem] flex-1"
                aria-label={`Nome do campo ${i + 1}`}
              />
              <Select
                value={campo.kind}
                onValueChange={(v) => mudarTipo(campo.id, v as FieldKind)}
                disabled={!!campo.boundTo}
              >
                <SelectTrigger className="w-[9rem]" aria-label={`Tipo de ${campo.label}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(TIPO_LABEL) as FieldKind[]).map((k) => (
                    <SelectItem key={k} value={k}>
                      {TIPO_LABEL[k]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8"
                onClick={() => mover(i, -1)}
                disabled={i === 0}
                aria-label={`Subir ${campo.label}`}
              >
                <ArrowUp className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8"
                onClick={() => mover(i, 1)}
                disabled={i === rascunho.length - 1}
                aria-label={`Descer ${campo.label}`}
              >
                <ArrowDown className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 text-destructive"
                onClick={() => pedirExclusao(campo)}
                aria-label={`Excluir ${campo.label}`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-3 pl-7">
              <div className="flex items-center gap-1.5">
                <Link2 className="h-3.5 w-3.5 text-muted-foreground" />
                <Label
                  htmlFor={`lig-${campo.id}`}
                  className="text-[11px] text-muted-foreground"
                >
                  Ligar à ficha
                </Label>
                <Select
                  value={campo.boundTo ?? SEM_LIGACAO}
                  onValueChange={(v) => mudarLigacao(campo.id, v)}
                >
                  <SelectTrigger id={`lig-${campo.id}`} className="h-8 w-[12rem]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={SEM_LIGACAO}>Não ligar (valor próprio)</SelectItem>
                    {(Object.keys(LIGACAO_LABEL) as FieldBinding[]).map((b) => (
                      <SelectItem key={b} value={b}>
                        {LIGACAO_LABEL[b]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id={`obr-${campo.id}`}
                  checked={campo.required}
                  onCheckedChange={(v) => mudar(campo.id, { required: v })}
                  disabled={!!campo.boundTo}
                />
                <Label
                  htmlFor={`obr-${campo.id}`}
                  className="cursor-pointer text-[11px] text-muted-foreground"
                >
                  Obrigatório
                </Label>
              </div>
              <span className="text-[11px] text-muted-foreground">
                {campo.boundTo
                  ? `espelha ${LIGACAO_LABEL[campo.boundTo]} — não guarda valor próprio`
                  : `${valoresDe(campo.id)} registro(s) com valor`}
              </span>
            </div>

            {campo.kind === "selecao" && !campo.boundTo && (
              <div className="space-y-1.5 pl-7">
                <Label className="text-[11px] text-muted-foreground">
                  Opções, uma por linha
                </Label>
                <Input
                  value={campo.options.join(" | ")}
                  onChange={(e) =>
                    mudar(campo.id, {
                      options: e.target.value
                        .split("|")
                        .map((o) => o.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="Pequena | Média | Grande"
                  className="h-8"
                />
              </div>
            )}
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" onClick={acrescentar} className="gap-1">
          <Plus className="h-4 w-4" /> Novo campo
        </Button>
        <div className="ml-auto flex items-center gap-2">
          {mudou && (
            <span className="text-xs text-amber-600 dark:text-amber-400">
              Alterações não salvas.
            </span>
          )}
          <Button
            variant="ghost"
            onClick={() => setRascunho(salvos)}
            disabled={!mudou || busy}
            className="gap-1"
          >
            <RotateCcw className="h-4 w-4" /> Cancelar
          </Button>
          <Button onClick={salvar} disabled={!mudou || busy} className="gap-1">
            <Save className="h-4 w-4" /> Salvar campos
          </Button>
        </div>
      </div>

      <AlertDialog open={!!excluindo} onOpenChange={(o) => !o && setExcluindo(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir “{excluindo?.label}”?</AlertDialogTitle>
            <AlertDialogDescription>
              Este campo tem valor preenchido em{" "}
              <strong>{excluindo ? valoresDe(excluindo.id) : 0} registro(s)</strong>.
              Excluir o campo apaga esses valores junto, e não dá para desfazer. O
              resto do cadastro não é tocado.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Deixar como está</AlertDialogCancel>
            <AlertDialogAction onClick={() => excluindo && remover(excluindo)}>
              Excluir o campo e os valores
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={!!confirmarSaida}
        onOpenChange={(o) => !o && setConfirmarSaida(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sair sem salvar?</AlertDialogTitle>
            <AlertDialogDescription>
              Você mexeu nos campos de {ESCOPO_LABEL[escopo]} e ainda não salvou.
              Trocar agora descarta essas alterações.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Voltar e salvar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (confirmarSaida) setEscopo(confirmarSaida);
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
