import { useEffect, useMemo, useState } from "react";
import { Link2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useApp } from "../store/AppProvider";
import { dadosDoCliente } from "../ficha";
import type { DadosDoCliente } from "../ficha";
import type { FieldBinding, FieldScope } from "../types";

/** Which value of the client record a bound field mirrors. */
function daFicha(dados: DadosDoCliente | undefined, b: FieldBinding): string {
  if (!dados) return "";
  switch (b) {
    case "name":
      return dados.nome;
    case "document":
      return dados.documento ?? "";
    case "email":
      return dados.email ?? "";
    case "phone":
      return dados.telefone ?? "";
    case "city":
      return dados.cidade ?? "";
    case "address":
      return dados.endereco ?? "";
    case "segment":
      return dados.segmento ?? "";
  }
}

interface Props {
  scope: FieldScope;
  /** The record these values belong to. */
  recordId: string;
  /** Which client's record a bound field should read from. */
  clientId?: string;
}

/**
 * Etapa 9 — the custom fields as they appear on a record.
 *
 * A bound field is read-only here on purpose: its value lives on the client
 * record, so editing it in two places is exactly what the brief asked to avoid.
 * The label says where it comes from, and a link back to the record is the way
 * to change it.
 */
export default function CamposDoRegistro({ scope, recordId, clientId }: Props) {
  const { fieldDefinitions, fieldValues, clients, clientContacts, saveFieldValue } =
    useApp();

  const campos = useMemo(
    () =>
      fieldDefinitions
        .filter((f) => f.scope === scope)
        .sort((a, b) => a.order - b.order),
    [fieldDefinitions, scope],
  );

  const ficha = useMemo(
    () => dadosDoCliente(clients.find((c) => c.id === clientId), clientContacts),
    [clients, clientContacts, clientId],
  );

  const guardado = useMemo(() => {
    const m: Record<string, string> = {};
    for (const v of fieldValues) {
      if (v.recordId === recordId && v.value) m[v.definitionId] = v.value;
    }
    return m;
  }, [fieldValues, recordId]);

  const [rascunho, setRascunho] = useState<Record<string, string>>(guardado);
  useEffect(() => setRascunho(guardado), [guardado]);

  if (!campos.length) return null;

  const gravar = (id: string, valor: string) => {
    setRascunho((r) => ({ ...r, [id]: valor }));
    void saveFieldValue(id, recordId, valor);
  };

  return (
    <div className="space-y-3 rounded-lg border border-border bg-muted/30 p-3">
      <p className="text-[11px] font-medium text-muted-foreground">
        Campos da sua agência
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {campos.map((campo) => {
          const id = `cp-${campo.id}`;
          if (campo.boundTo) {
            const valor = daFicha(ficha, campo.boundTo);
            return (
              <div key={campo.id} className="space-y-1.5">
                <Label htmlFor={id} className="flex items-center gap-1">
                  {campo.label}
                  <Link2 className="h-3 w-3 text-muted-foreground" />
                </Label>
                <Input
                  id={id}
                  value={valor}
                  readOnly
                  disabled
                  placeholder="(vazio na ficha)"
                />
                <p className="text-[10px] text-muted-foreground">
                  Vem da ficha do cliente. Para mudar, edite a ficha — aqui vale
                  para todas as telas.
                </p>
              </div>
            );
          }
          const valor = rascunho[campo.id] ?? "";
          return (
            <div
              key={campo.id}
              className={campo.kind === "texto_longo" ? "space-y-1.5 sm:col-span-2" : "space-y-1.5"}
            >
              <Label htmlFor={id}>
                {campo.label}
                {campo.required && <span className="text-destructive"> *</span>}
              </Label>
              {campo.kind === "texto_longo" ? (
                <Textarea
                  id={id}
                  rows={2}
                  value={valor}
                  onChange={(e) => gravar(campo.id, e.target.value)}
                />
              ) : campo.kind === "selecao" ? (
                <Select value={valor} onValueChange={(v) => gravar(campo.id, v)}>
                  <SelectTrigger id={id}>
                    <SelectValue placeholder="Escolha" />
                  </SelectTrigger>
                  <SelectContent>
                    {campo.options.map((o) => (
                      <SelectItem key={o} value={o}>
                        {o}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : campo.kind === "simnao" ? (
                <div className="flex h-10 items-center">
                  <Switch
                    id={id}
                    checked={valor === "sim"}
                    onCheckedChange={(v) => gravar(campo.id, v ? "sim" : "nao")}
                  />
                </div>
              ) : (
                <Input
                  id={id}
                  type={campo.kind === "numero" ? "number" : campo.kind === "data" ? "date" : "text"}
                  value={valor}
                  onChange={(e) => gravar(campo.id, e.target.value)}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
