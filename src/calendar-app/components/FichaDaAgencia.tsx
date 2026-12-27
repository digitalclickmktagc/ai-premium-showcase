import { useEffect, useMemo, useState } from "react";
import { Building2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useApp } from "../store/AppProvider";
import { formatDocument, formatPhone, isDocumentLengthValid } from "../utils";
import type { AgencyProfile } from "../types";

const VAZIO: AgencyProfile = {};

/**
 * Etapa 5 de "preencher uma vez, aparecer em todo lugar".
 *
 * Until now the system stored nothing about the agency itself, so every
 * contract asked for its name and document again. This is where that lives.
 */
export default function FichaDaAgencia() {
  const { agency, saveAgencyProfile } = useApp();
  const [form, setForm] = useState<AgencyProfile>(agency ?? VAZIO);
  const [busy, setBusy] = useState(false);

  useEffect(() => setForm(agency ?? VAZIO), [agency]);

  const set = <K extends keyof AgencyProfile>(k: K, v: AgencyProfile[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const mudou = useMemo(
    () => JSON.stringify(form) !== JSON.stringify(agency ?? VAZIO),
    [form, agency],
  );

  const docInvalido =
    !!form.document?.trim() && !isDocumentLengthValid(form.document);

  async function salvar() {
    if (docInvalido) {
      toast.error("O CNPJ precisa ter 14 dígitos, e o CPF 11.");
      return;
    }
    setBusy(true);
    try {
      const limpo = Object.fromEntries(
        Object.entries(form).map(([k, v]) => [k, v?.trim() ? v.trim() : undefined]),
      ) as AgencyProfile;
      await saveAgencyProfile(limpo);
      toast.success("Ficha da agência salva.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não deu para salvar.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-4 rounded-xl border border-border bg-card p-4">
      <header className="flex items-start gap-2">
        <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
        <div>
          <h2 className="text-sm font-medium">Ficha da agência</h2>
          <p className="text-xs text-muted-foreground">
            Preencha uma vez. Todo contrato novo nasce com estes dados na parte
            Contratada, e as variáveis <code>{"{{agencia.nome}}"}</code> e{" "}
            <code>{"{{agencia.documento}}"}</code> passam a funcionar sozinhas.
          </p>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="ag-nome">Razão social ou nome</Label>
          <Input
            id="ag-nome"
            value={form.name ?? ""}
            onChange={(e) => set("name", e.target.value)}
            placeholder="Digital Click Marketing"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ag-doc">CNPJ / CPF</Label>
          <Input
            id="ag-doc"
            value={form.document ?? ""}
            onChange={(e) => set("document", e.target.value)}
            onBlur={(e) => set("document", formatDocument(e.target.value))}
            placeholder="00.000.000/0000-00"
            aria-invalid={docInvalido}
          />
          {docInvalido && (
            <p className="text-[11px] text-destructive">
              Faltam dígitos: CNPJ tem 14, CPF tem 11.
            </p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ag-email">E-mail</Label>
          <Input
            id="ag-email"
            type="email"
            value={form.email ?? ""}
            onChange={(e) => set("email", e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ag-fone">Telefone</Label>
          <Input
            id="ag-fone"
            value={form.phone ?? ""}
            onChange={(e) => set("phone", e.target.value)}
            onBlur={(e) => set("phone", formatPhone(e.target.value))}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ag-cidade">Cidade</Label>
          <Input
            id="ag-cidade"
            value={form.city ?? ""}
            onChange={(e) => set("city", e.target.value)}
            placeholder="Usada no fecho do contrato"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ag-end">Endereço</Label>
          <Input
            id="ag-end"
            value={form.address ?? ""}
            onChange={(e) => set("address", e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ag-assin">Quem assina</Label>
          <Input
            id="ag-assin"
            value={form.signerName ?? ""}
            onChange={(e) => set("signerName", e.target.value)}
            placeholder="Nome de quem assina pela agência"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ag-cargo">Cargo de quem assina</Label>
          <Input
            id="ag-cargo"
            value={form.signerRole ?? ""}
            onChange={(e) => set("signerRole", e.target.value)}
            placeholder="Sócio-administrador"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ag-pix">Chave PIX</Label>
          <Input
            id="ag-pix"
            value={form.pixKey ?? ""}
            onChange={(e) => set("pixKey", e.target.value)}
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="ag-banco">Dados bancários</Label>
          <Textarea
            id="ag-banco"
            rows={2}
            value={form.bankDetails ?? ""}
            onChange={(e) => set("bankDetails", e.target.value)}
            placeholder="Banco, agência e conta — aparecem onde você usar {{agencia.banco}}"
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button onClick={salvar} disabled={!mudou || busy} className="gap-1">
          <Save className="h-4 w-4" /> Salvar ficha
        </Button>
        {mudou && (
          <span className="text-xs text-muted-foreground">
            Há alterações não salvas.
          </span>
        )}
      </div>
    </section>
  );
}
