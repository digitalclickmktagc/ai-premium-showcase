import type { Client, ClientContact } from "./types";

/**
 * Etapa 3 de "preencher uma vez, aparecer em todo lugar".
 *
 * One place that answers "what do we know about this client". Every screen that
 * needs the client's name, document, phone or e-mail reads it from here instead
 * of asking the person to type it again.
 *
 * Two things this module deliberately does NOT do:
 *
 *  - It never writes. Prefilling is a read; the record only changes on the
 *    client's own form or on the conciliation screen.
 *  - It never overwrites something already typed. `preencherVazios` fills gaps
 *    and leaves everything else alone, so a deliberate one-off value in a
 *    draft survives.
 */

export interface ContatoResolvido {
  nome: string;
  cargo?: string;
  email?: string;
  telefone?: string;
}

export interface DadosDoCliente {
  nome: string;
  documento?: string;
  /**
   * The primary contact's e-mail when there is one, otherwise the record's own
   * `email`. That field has a job of its own — it is where the approval code
   * goes — so it stays as the fallback instead of being replaced.
   */
  email?: string;
  /** The record's phone, falling back to the primary contact's. */
  telefone?: string;
  cidade?: string;
  endereco?: string;
  segmento?: string;
  contatoPrincipal?: ContatoResolvido;
}

const limpo = (v?: string | null): string | undefined => {
  const t = (v ?? "").trim();
  return t === "" ? undefined : t;
};

/** The contact a document should be addressed to: the primary, else the first. */
export function contatoPrincipalDe(
  clientId: string,
  contatos: ClientContact[],
): ContatoResolvido | undefined {
  const seus = contatos.filter((c) => c.clientId === clientId);
  if (!seus.length) return undefined;
  const escolhido =
    seus.find((c) => c.isPrimary) ??
    [...seus].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))[0];
  return {
    nome: escolhido.name,
    cargo: limpo(escolhido.role),
    email: limpo(escolhido.email),
    telefone: limpo(escolhido.phone),
  };
}

/** Everything a proposal, a contract or a deal may need about one client. */
export function dadosDoCliente(
  client: Client | undefined,
  contatos: ClientContact[],
): DadosDoCliente | undefined {
  if (!client) return undefined;
  const contato = contatoPrincipalDe(client.id, contatos);
  return {
    nome: client.name,
    documento: limpo(client.document),
    email: contato?.email ?? limpo(client.email),
    telefone: limpo(client.phone) ?? contato?.telefone,
    cidade: limpo(client.city),
    endereco: limpo(client.address),
    segmento: limpo(client.segment),
    contatoPrincipal: contato,
  };
}

/**
 * Fills only the keys whose current value is empty.
 *
 * Returns the same object when nothing changed, so a React effect using it will
 * not loop: `preencherVazios(x, y) === x` is a valid "nothing to do" test.
 */
export function preencherVazios<T extends Record<string, unknown>>(
  atual: T,
  daFicha: Partial<T>,
): T {
  let mudou = false;
  const saida = { ...atual };
  for (const [chave, valor] of Object.entries(daFicha) as [keyof T, T[keyof T]][]) {
    if (valor === undefined || valor === null || valor === "") continue;
    const tem = saida[chave];
    if (tem !== undefined && tem !== null && tem !== "") continue;
    saida[chave] = valor;
    mudou = true;
  }
  return mudou ? saida : atual;
}

/** Which of these fields the record could fill but has not got. */
export function faltaNaFicha(dados: DadosDoCliente | undefined): string[] {
  if (!dados) return [];
  const faltando: string[] = [];
  if (!dados.documento) faltando.push("CNPJ/CPF");
  if (!dados.email) faltando.push("e-mail");
  if (!dados.telefone) faltando.push("telefone");
  return faltando;
}

// ── Etapa 4: a fotografia e o aviso de divergência ──────────────────────────

/**
 * A contract freezes its text the moment it is generated: `finalText` holds the
 * rendered result, not the template, and `parties` hold the names and documents
 * as they were. Correcting the record afterwards therefore does NOT rewrite a
 * contract — which is what the law needs, and what makes this warning necessary:
 * without it, nothing on screen would say the two had drifted apart.
 */
export interface Divergencia {
  campo: string;
  noDocumento: string;
  naFicha: string;
}

const mesmoValor = (a?: string, b?: string): boolean => {
  const digitosA = (a ?? "").replace(/\D/g, "");
  const digitosB = (b ?? "").replace(/\D/g, "");
  // Documents and phones differ only in punctuation most of the time.
  if (digitosA.length >= 8 && digitosA === digitosB) return true;
  return (
    (a ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim()
      .toLowerCase() ===
    (b ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim()
      .toLowerCase()
  );
};

/**
 * What the frozen document says versus what the record says today.
 *
 * Only fields the document actually carries are compared: a blank in the
 * document is not a divergence, it is simply something the contract never
 * stated.
 */
export function divergenciasDoDocumento(
  congelado: { nome?: string; documento?: string; email?: string },
  dados: DadosDoCliente | undefined,
): Divergencia[] {
  if (!dados) return [];
  const pares: [string, string | undefined, string | undefined][] = [
    ["Nome", congelado.nome, dados.nome],
    ["CNPJ/CPF", congelado.documento, dados.documento],
    ["E-mail", congelado.email, dados.email],
  ];
  const saida: Divergencia[] = [];
  for (const [campo, noDocumento, naFicha] of pares) {
    if (!limpo(noDocumento) || !limpo(naFicha)) continue;
    if (mesmoValor(noDocumento, naFicha)) continue;
    saida.push({ campo, noDocumento: noDocumento!, naFicha: naFicha! });
  }
  return saida;
}
