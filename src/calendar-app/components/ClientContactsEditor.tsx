import { useState } from "react";
import { toast } from "sonner";
import { Plus, Star, Trash2, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { formatPhone, todayISO } from "../utils";
import { useApp } from "../store/AppProvider";
import type { ClientContact } from "../types";

/**
 * The people at one client. This is the single home for a contact's name,
 * phone and e-mail: from Etapa 3 on, proposals and contracts prefill from the
 * primary contact instead of asking for it again.
 *
 * Deliberately a list and not a single field: the CRM already keeps several
 * contacts per deal, with job title and LGPD provenance, and the client record
 * had only a loose e-mail. This gives the record the same reach.
 */
export default function ClientContactsEditor({ clientId }: { clientId: string }) {
  const { contactsForClient, createClientContact, updateClientContact, deleteClientContact } =
    useApp();
  const contacts = contactsForClient(clientId);

  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [toRemove, setToRemove] = useState<ClientContact | null>(null);

  const reset = () => {
    setName("");
    setRole("");
    setPhone("");
    setEmail("");
    setAdding(false);
  };

  const add = async () => {
    if (!name.trim()) {
      toast.error("Informe o nome do contato.");
      return;
    }
    if (!phone.trim() && !email.trim()) {
      toast.error("Informe ao menos um telefone ou e-mail.");
      return;
    }
    setBusy(true);
    try {
      await createClientContact({
        clientId,
        name,
        role,
        phone,
        email,
        // The first contact of a client is the primary one by default.
        isPrimary: contacts.length === 0,
        source: "Cadastro manual na ficha do cliente",
        collectedAt: todayISO(),
        lawfulBasis: "Execução de contrato",
      });
      toast.success("Contato adicionado.");
      reset();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao salvar o contato.");
    } finally {
      setBusy(false);
    }
  };

  const makePrimary = async (contact: ClientContact) => {
    setBusy(true);
    try {
      await updateClientContact(contact.id, { isPrimary: true });
      toast.success(`${contact.name} agora é o contato principal.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao salvar.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!toRemove) return;
    setBusy(true);
    try {
      await deleteClientContact(toRemove.id);
      toast.success("Contato removido.");
      setToRemove(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao remover.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <Label className="text-sm">Contatos</Label>
          <p className="text-xs text-muted-foreground">
            Quem fala pelo cliente. O principal é quem preenche proposta e contrato.
          </p>
        </div>
        {!adding && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="shrink-0 gap-1.5"
            onClick={() => setAdding(true)}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Adicionar
          </Button>
        )}
      </div>

      {contacts.length === 0 && !adding && (
        <p className="rounded-md border border-dashed border-border px-3 py-4 text-center text-xs text-muted-foreground">
          Nenhum contato ainda. O primeiro que você adicionar vira o principal.
        </p>
      )}

      {contacts.length > 0 && (
        <ul className="space-y-2">
          {contacts.map((c) => (
            <li
              key={c.id}
              className="flex items-start gap-3 rounded-md border border-border px-3 py-2"
            >
              <User
                className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-x-2 text-sm font-medium">
                  <span className="break-words">{c.name}</span>
                  {c.isPrimary && (
                    <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[11px] font-normal text-primary">
                      principal
                    </span>
                  )}
                </p>
                {c.role && <p className="text-xs text-muted-foreground">{c.role}</p>}
                <p className="break-words text-xs text-muted-foreground">
                  {[c.phone ? formatPhone(c.phone) : null, c.email]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  disabled={busy || c.isPrimary}
                  onClick={() => makePrimary(c)}
                  aria-label={
                    c.isPrimary
                      ? `${c.name} já é o contato principal`
                      : `Tornar ${c.name} o contato principal`
                  }
                  title={c.isPrimary ? "Contato principal" : "Tornar principal"}
                >
                  <Star
                    className={cn("h-4 w-4", c.isPrimary && "fill-primary text-primary")}
                    aria-hidden="true"
                  />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  disabled={busy}
                  onClick={() => setToRemove(c)}
                  aria-label={`Remover o contato ${c.name}`}
                  title="Remover contato"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {adding && (
        <div className="space-y-3 rounded-md border border-border bg-muted/30 p-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="contact-name">Nome *</Label>
              <Input
                id="contact-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Joana Ribeiro"
                autoFocus
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="contact-role">Cargo</Label>
              <Input
                id="contact-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Ex.: Sócia"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="contact-phone">Telefone</Label>
              <Input
                id="contact-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                onBlur={() => setPhone((v) => formatPhone(v))}
                placeholder="(11) 99999-9999"
                inputMode="tel"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="contact-email">E-mail</Label>
              <Input
                id="contact-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="joana@cliente.com"
              />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Telefone ou e-mail: ao menos um dos dois é obrigatório.
          </p>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={reset} disabled={busy}>
              Cancelar
            </Button>
            <Button type="button" size="sm" onClick={add} disabled={busy}>
              {busy ? "Salvando..." : "Salvar contato"}
            </Button>
          </div>
        </div>
      )}

      <AlertDialog open={Boolean(toRemove)} onOpenChange={(o) => !o && setToRemove(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover este contato?</AlertDialogTitle>
            <AlertDialogDescription>
              {toRemove?.name} sai da ficha de contatos do cliente. Propostas e contratos
              já emitidos não mudam — eles guardam os dados do dia em que foram feitos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={remove} disabled={busy}>
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
