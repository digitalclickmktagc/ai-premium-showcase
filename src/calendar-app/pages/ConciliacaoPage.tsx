import { useMemo, useState } from "react";
import { AlertTriangle, ArrowRight, Check, Merge, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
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
import { cn } from "@/lib/utils";
import AdminLayout from "../components/AdminLayout";
import EmptyState from "../components/EmptyState";
import { useApp } from "../store/AppProvider";
import {
  chaveEscolha,
  detectarConflitos,
  escolhasIniciais,
  pendentes,
  resumoDoQueMuda,
  type CampoConciliavel,
  type ConflitosDoCliente,
} from "../conciliacao";
import { formatDocument, formatPhone, todayISO } from "../utils";

/** A field value as it should be read by a person, not as it is stored. */
const mostrar = (campo: CampoConciliavel, valor: string) =>
  campo === "document"
    ? formatDocument(valor)
    : campo === "phone"
      ? formatPhone(valor)
      : valor;

/**
 * Etapa 2 — the conciliation screen.
 *
 * Nothing on this page writes anything until "Aplicar" is pressed and the
 * confirmation is accepted. Gaps (record empty, one CRM value) arrive already
 * chosen; real divergences arrive with nothing chosen and block the save until
 * the person decides. That is the whole promise of this step: no overwrite
 * happens behind anyone's back.
 */
export default function ConciliacaoPage() {
  const { clients, deals, clientContacts, updateClient, createClientContact } = useApp();

  const { conflitos, semCliente } = useMemo(
    () => detectarConflitos(clients, deals, clientContacts),
    [clients, deals, clientContacts],
  );

  const [escolhas, setEscolhas] = useState<Record<string, string | undefined>>(() =>
    escolhasIniciais(conflitos),
  );
  const [contatosMarcados, setContatosMarcados] = useState<Set<string>>(new Set());
  const [confirmando, setConfirmando] = useState(false);
  const [aplicando, setAplicando] = useState(false);
  const [relatorio, setRelatorio] = useState<string[] | null>(null);

  const abertas = pendentes(conflitos, escolhas);
  const resumo = resumoDoQueMuda(conflitos, escolhas, contatosMarcados);
  const nadaAMudar = resumo.campos === 0 && resumo.contatos === 0;

  const escolher = (clientId: string, campo: CampoConciliavel, valor: string) =>
    setEscolhas((e) => ({ ...e, [chaveEscolha(clientId, campo)]: valor }));

  const alternarContato = (chave: string) =>
    setContatosMarcados((s) => {
      const novo = new Set(s);
      if (novo.has(chave)) novo.delete(chave);
      else novo.add(chave);
      return novo;
    });

  const aplicar = async () => {
    setAplicando(true);
    const feitos: string[] = [];
    const falhas: string[] = [];
    try {
      for (const c of conflitos) {
        // One patch per client: fewer writes, and the record never ends up
        // half-updated if something fails.
        const patch: Record<string, string> = {};
        for (const campo of c.campos) {
          const escolhido = escolhas[chaveEscolha(c.clientId, campo.campo)];
          if (!escolhido || escolhido === campo.valorFicha) continue;
          patch[campo.campo] = escolhido;
        }
        if (Object.keys(patch).length) {
          try {
            await updateClient(c.clientId, patch);
            feitos.push(
              `${c.clienteNome}: ${Object.keys(patch).length} campo(s) atualizado(s).`,
            );
          } catch (err) {
            falhas.push(
              `${c.clienteNome}: ${err instanceof Error ? err.message : "erro ao salvar"}`,
            );
          }
        }

        const jaTemPrincipal =
          clientContacts.some((x) => x.clientId === c.clientId && x.isPrimary) ||
          false;
        let primeiro = !jaTemPrincipal;
        for (const contato of c.contatos) {
          if (!contatosMarcados.has(`${c.clientId}::${contato.chave}`)) continue;
          try {
            await createClientContact({
              clientId: c.clientId,
              name: contato.nome,
              role: contato.cargo,
              phone: contato.telefone,
              email: contato.email,
              // Only promote when the client has no primary yet, so importing
              // never silently demotes a contact the person chose by hand.
              isPrimary: primeiro,
              source: `Importado do CRM — ${contato.origem}`,
              collectedAt: todayISO(),
              lawfulBasis: "Execução de contrato",
            });
            if (primeiro) primeiro = false;
            feitos.push(`${c.clienteNome}: contato ${contato.nome} importado.`);
          } catch (err) {
            falhas.push(
              `${c.clienteNome}, contato ${contato.nome}: ${
                err instanceof Error ? err.message : "erro ao salvar"
              }`,
            );
          }
        }
      }

      setRelatorio([...feitos, ...falhas.map((f) => `FALHOU — ${f}`)]);
      if (falhas.length)
        toast.error(`${falhas.length} item(ns) não puderam ser salvos. Veja o relatório.`);
      else toast.success("Conferência aplicada.");
      setContatosMarcados(new Set());
    } finally {
      setAplicando(false);
      setConfirmando(false);
    }
  };

  return (
    <AdminLayout section="conciliacao" title="Conferência de dados">
      <header className="mb-4">
        <h1 className="font-display text-xl font-bold sm:text-2xl">Conferência de dados</h1>
        <p className="text-xs text-muted-foreground">
          O que o CRM sabe sobre cada cliente, lado a lado com a ficha. Nada é gravado
          até você revisar e clicar em aplicar.
        </p>
      </header>

      {relatorio && (
        <div className="mb-4 rounded-md border border-border bg-muted/40 p-3">
          <p className="mb-1.5 text-sm font-medium">Relatório da última aplicação</p>
          <ul className="space-y-0.5 text-xs text-muted-foreground">
            {relatorio.map((linha, i) => (
              <li key={i} className={cn(linha.startsWith("FALHOU") && "text-destructive")}>
                {linha}
              </li>
            ))}
          </ul>
          <Button
            variant="ghost"
            size="sm"
            className="mt-2 h-7"
            onClick={() => setRelatorio(null)}
          >
            Fechar
          </Button>
        </div>
      )}

      {conflitos.length === 0 ? (
        <EmptyState
          icon={<Check className="h-8 w-8" />}
          title="Nada a conferir"
          description={
            semCliente > 0
              ? `A ficha de cada cliente já bate com o CRM. ${semCliente} negócio(s) do CRM não estão ligados a nenhum cliente, então ficam de fora desta conferência.`
              : "A ficha de cada cliente já bate com o que o CRM sabe."
          }
        />
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-3 rounded-md border border-border bg-card p-3">
            <div className="flex-1 text-sm">
              <p>
                <span className="font-medium">{conflitos.length}</span> cliente(s) com
                algo a conferir.{" "}
                {abertas > 0 ? (
                  <span className="text-amber-600 dark:text-amber-500">
                    {abertas} decisão(ões) ainda sem resposta.
                  </span>
                ) : (
                  <span className="text-emerald-600 dark:text-emerald-500">
                    Tudo decidido.
                  </span>
                )}
              </p>
              <p className="text-xs text-muted-foreground">
                Aplicar vai mudar {resumo.campos} campo(s) e importar{" "}
                {resumo.contatos} contato(s), em {resumo.clientes} cliente(s).
              </p>
            </div>
            <Button
              className="gap-1.5"
              disabled={abertas > 0 || nadaAMudar || aplicando}
              onClick={() => setConfirmando(true)}
            >
              <Merge className="h-4 w-4" aria-hidden="true" />
              {aplicando ? "Aplicando..." : "Aplicar escolhas"}
            </Button>
          </div>

          {semCliente > 0 && (
            <p className="mb-4 flex items-start gap-2 rounded-md border border-dashed border-border px-3 py-2 text-xs text-muted-foreground">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {semCliente} negócio(s) do CRM não estão ligados a nenhum cliente, então
                não entram aqui. Prospecto não tem ficha para onde levar o dado.
              </span>
            </p>
          )}

          <div className="space-y-4">
            {conflitos.map((c) => (
              <CartaoCliente
                key={c.clientId}
                conflito={c}
                escolhas={escolhas}
                onEscolher={escolher}
                contatosMarcados={contatosMarcados}
                onAlternarContato={alternarContato}
              />
            ))}
          </div>
        </>
      )}

      <AlertDialog open={confirmando} onOpenChange={setConfirmando}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Aplicar o que você escolheu?</AlertDialogTitle>
            <AlertDialogDescription>
              Isto vai alterar <strong>{resumo.campos} campo(s)</strong> e importar{" "}
              <strong>{resumo.contatos} contato(s)</strong>, em{" "}
              <strong>{resumo.clientes} cliente(s)</strong>. O CRM não é alterado: os
              negócios continuam exatamente como estão. Propostas e contratos já
              emitidos também não mudam.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={aplicando}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={aplicar} disabled={aplicando}>
              {aplicando ? "Aplicando..." : "Aplicar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}

function CartaoCliente({
  conflito,
  escolhas,
  onEscolher,
  contatosMarcados,
  onAlternarContato,
}: {
  conflito: ConflitosDoCliente;
  escolhas: Record<string, string | undefined>;
  onEscolher: (clientId: string, campo: CampoConciliavel, valor: string) => void;
  contatosMarcados: Set<string>;
  onAlternarContato: (chave: string) => void;
}) {
  return (
    <section className="rounded-lg border border-border bg-card p-4">
      <h2 className="mb-3 font-display text-base font-semibold">{conflito.clienteNome}</h2>

      {conflito.campos.length > 0 && (
        <div className="space-y-3">
          {conflito.campos.map((campo) => {
            const chave = chaveEscolha(conflito.clientId, campo.campo);
            const escolhido = escolhas[chave];
            return (
              <div
                key={campo.campo}
                className={cn(
                  "rounded-md border p-3",
                  campo.tipo === "divergente" && !escolhido
                    ? "border-amber-500/50 bg-amber-500/5"
                    : "border-border",
                )}
              >
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium">{campo.rotulo}</span>
                  <span
                    className={cn(
                      "rounded px-1.5 py-0.5 text-[11px]",
                      campo.tipo === "faltando"
                        ? "bg-muted text-muted-foreground"
                        : "bg-amber-500/15 text-amber-700 dark:text-amber-400",
                    )}
                  >
                    {campo.tipo === "faltando"
                      ? "falta na ficha"
                      : "valores diferentes — escolha"}
                  </span>
                </div>

                <div
                  role="radiogroup"
                  aria-label={`${campo.rotulo} de ${conflito.clienteNome}`}
                  className="grid gap-2 sm:grid-cols-2"
                >
                  <OpcaoBotao
                    marcada={escolhido !== undefined && escolhido === campo.valorFicha}
                    titulo="Manter o da ficha"
                    valor={
                      campo.valorFicha
                        ? mostrar(campo.campo, campo.valorFicha)
                        : "(vazio hoje)"
                    }
                    desabilitada={!campo.valorFicha}
                    onClick={() =>
                      campo.valorFicha &&
                      onEscolher(conflito.clientId, campo.campo, campo.valorFicha)
                    }
                  />
                  {campo.opcoes.map((opcao) => (
                    <OpcaoBotao
                      key={opcao.valor}
                      marcada={escolhido === opcao.valor}
                      titulo={`Usar o do CRM — ${opcao.origem}`}
                      valor={mostrar(campo.campo, opcao.valor)}
                      onClick={() =>
                        onEscolher(conflito.clientId, campo.campo, opcao.valor)
                      }
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {conflito.contatos.length > 0 && (
        <div className="mt-3 rounded-md border border-border p-3">
          <p className="mb-1 flex items-center gap-1.5 text-sm font-medium">
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            Contatos que estão no CRM e não na ficha
          </p>
          <p className="mb-2 text-xs text-muted-foreground">
            Marque os que você quer trazer. Nenhum vem marcado.
          </p>
          <ul className="space-y-2">
            {conflito.contatos.map((contato) => {
              const chave = `${conflito.clientId}::${contato.chave}`;
              const id = `contato-${chave}`;
              return (
                <li key={chave} className="flex items-start gap-3">
                  <Checkbox
                    id={id}
                    className="mt-0.5 h-5 w-5"
                    checked={contatosMarcados.has(chave)}
                    onCheckedChange={() => onAlternarContato(chave)}
                  />
                  <Label htmlFor={id} className="cursor-pointer font-normal leading-snug">
                    <span className="text-sm font-medium">{contato.nome}</span>
                    {contato.cargo && (
                      <span className="text-xs text-muted-foreground"> · {contato.cargo}</span>
                    )}
                    <span className="block break-words text-xs text-muted-foreground">
                      {[contato.telefone ? formatPhone(contato.telefone) : null, contato.email]
                        .filter(Boolean)
                        .join(" · ")}
                      {" · vindo de "}
                      {contato.origem}
                    </span>
                  </Label>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}

function OpcaoBotao({
  marcada,
  titulo,
  valor,
  desabilitada,
  onClick,
}: {
  marcada: boolean;
  titulo: string;
  valor: string;
  desabilitada?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={marcada}
      disabled={desabilitada}
      onClick={onClick}
      className={cn(
        "flex items-start gap-2 rounded-md border px-3 py-2 text-left transition-colors",
        marcada
          ? "border-primary bg-primary/10"
          : "border-border hover:border-muted-foreground/40",
        desabilitada && "cursor-not-allowed opacity-50 hover:border-border",
      )}
    >
      <ArrowRight
        className={cn(
          "mt-0.5 h-4 w-4 shrink-0",
          marcada ? "text-primary" : "text-muted-foreground",
        )}
        aria-hidden="true"
      />
      <span className="min-w-0">
        <span className="block text-[11px] text-muted-foreground">{titulo}</span>
        <span className="block break-words text-sm">{valor}</span>
      </span>
    </button>
  );
}
