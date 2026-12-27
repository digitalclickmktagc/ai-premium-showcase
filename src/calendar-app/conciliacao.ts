import type { Client, ClientContact, Deal } from "./types";

/**
 * Etapa 2 de "preencher uma vez, aparecer em todo lugar".
 *
 * Reads what the CRM already knows about each client and compares it with the
 * client record, without writing anything. The screen built on top of this
 * shows every divergence and the person decides line by line — the promise was
 * "se já houver dados diferentes para o mesmo cliente, não sobrescreva nada:
 * me mostre os conflitos".
 *
 * Two rules shape everything here:
 *
 *  1. Comparison is by meaning, not by characters. "12.345.678/0001-90" and
 *     "12345678000190" are the same CNPJ, and "Padaria do João" and
 *     "PADARIA DO JOAO" are the same name. Flagging those as conflicts would
 *     bury the real ones.
 *  2. An empty field on the record is not a conflict, it is a gap. Gaps come
 *     pre-selected; real divergences come with nothing selected, so the person
 *     has to choose.
 */

/** Which record field a divergence is about. */
export type CampoConciliavel = "name" | "document" | "segment" | "city" | "phone";

export const ROTULO_CAMPO: Record<CampoConciliavel, string> = {
  name: "Nome / razão social",
  document: "CNPJ / CPF",
  segment: "Segmento",
  city: "Cidade",
  phone: "Telefone",
};

export type TipoDivergencia =
  /** The record has nothing and the CRM has exactly one value. Obvious case. */
  | "faltando"
  /** The record and the CRM disagree, or the CRM disagrees with itself. */
  | "divergente";

export interface OpcaoValor {
  /** The value exactly as it is stored, punctuation and all. */
  valor: string;
  /** Which deal it came from, so the person can tell where it was typed. */
  origem: string;
}

export interface ConflitoCampo {
  campo: CampoConciliavel;
  rotulo: string;
  /** What the client record holds today. Absent means the field is empty. */
  valorFicha?: string;
  /** Distinct values found in the CRM, in the order they were met. */
  opcoes: OpcaoValor[];
  tipo: TipoDivergencia;
}

export interface ContatoFaltando {
  /** Stable key for the list: no id exists, the contact lives inside a jsonb. */
  chave: string;
  nome: string;
  cargo?: string;
  telefone?: string;
  email?: string;
  origem: string;
}

export interface ConflitosDoCliente {
  clientId: string;
  clienteNome: string;
  campos: ConflitoCampo[];
  contatos: ContatoFaltando[];
}

/** Digits only. Turns "(11) 99999-8888" and "11999998888" into one thing. */
export const soDigitos = (v?: string | null): string => (v ?? "").replace(/\D/g, "");

/**
 * Lowercased, unaccented, whitespace-collapsed. Used only to decide whether two
 * texts mean the same; what gets shown is always the original.
 */
export const normalizarTexto = (v?: string | null): string =>
  (v ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

/** The comparison key for one field: documents and phones compare as digits. */
const chaveDe = (campo: CampoConciliavel, valor?: string | null): string =>
  campo === "document" || campo === "phone"
    ? soDigitos(valor)
    : normalizarTexto(valor);

/** How a deal is named in the report, so the person knows where to look. */
const nomeDoNegocio = (deal: Deal): string => deal.name?.trim() || "negócio sem nome";

/** Where the CRM keeps the value of each conciliable field. */
const valorNoCrm = (deal: Deal, campo: CampoConciliavel): string | undefined => {
  switch (campo) {
    case "name":
      // `crm_deal.company` is the company. `crm_deal.name` is the deal's own
      // label ("Padaria — pacote anual") and is deliberately NOT read here.
      return deal.company;
    case "document":
      return deal.document;
    case "segment":
      return deal.segment;
    case "city":
      return deal.city;
    case "phone":
      // The record has one phone; the CRM keeps them inside contacts. The
      // primary contact's phone is the one that corresponds.
      return (deal.contacts ?? []).find((c) => c.primary)?.phone;
  }
};

const CAMPOS: CampoConciliavel[] = ["name", "document", "segment", "city", "phone"];

/**
 * Compares every client record against the deals linked to it.
 *
 * Deals with no `clientId` are left out on purpose: a prospect has no record to
 * merge into, and inventing one would create clients the person never asked
 * for. `semCliente` reports how many were skipped so the screen can say so.
 */
export function detectarConflitos(
  clients: Client[],
  deals: Deal[],
  contatos: ClientContact[],
): { conflitos: ConflitosDoCliente[]; semCliente: number } {
  const porCliente = new Map<string, Deal[]>();
  let semCliente = 0;
  for (const deal of deals) {
    if (!deal.clientId) {
      semCliente += 1;
      continue;
    }
    const lista = porCliente.get(deal.clientId);
    if (lista) lista.push(deal);
    else porCliente.set(deal.clientId, [deal]);
  }

  const conflitos: ConflitosDoCliente[] = [];

  for (const client of clients) {
    const seus = porCliente.get(client.id);
    if (!seus?.length) continue;

    const campos: ConflitoCampo[] = [];
    for (const campo of CAMPOS) {
      const valorFicha = client[campo]?.trim() || undefined;
      const chaveFicha = chaveDe(campo, valorFicha);

      // Distinct CRM values, first occurrence wins the attribution.
      const opcoes: OpcaoValor[] = [];
      const vistas = new Set<string>();
      for (const deal of seus) {
        const bruto = valorNoCrm(deal, campo)?.trim();
        if (!bruto) continue;
        const chave = chaveDe(campo, bruto);
        if (!chave || vistas.has(chave)) continue;
        vistas.add(chave);
        opcoes.push({ valor: bruto, origem: nomeDoNegocio(deal) });
      }
      if (!opcoes.length) continue;

      // Everything the CRM has already agrees with the record: nothing to do.
      if (chaveFicha && opcoes.every((o) => chaveDe(campo, o.valor) === chaveFicha))
        continue;

      campos.push({
        campo,
        rotulo: ROTULO_CAMPO[campo],
        valorFicha,
        opcoes,
        // A gap with a single candidate is the obvious case. A filled field
        // that disagrees, or a CRM that disagrees with itself, is not.
        tipo: !valorFicha && opcoes.length === 1 ? "faltando" : "divergente",
      });
    }

    // Contacts the CRM has and the record does not. A contact counts as already
    // present when the e-mail, the phone or the name matches — people retype
    // the same person with one of the three missing.
    const jaNaFicha = contatos.filter((c) => c.clientId === client.id);
    const emails = new Set(jaNaFicha.map((c) => normalizarTexto(c.email)).filter(Boolean));
    const fones = new Set(jaNaFicha.map((c) => soDigitos(c.phone)).filter(Boolean));
    const nomes = new Set(jaNaFicha.map((c) => normalizarTexto(c.name)).filter(Boolean));

    const faltando: ContatoFaltando[] = [];
    const vistos = new Set<string>();
    for (const deal of seus) {
      for (const contato of deal.contacts ?? []) {
        const nome = contato.name?.trim();
        if (!nome) continue;
        const email = normalizarTexto(contato.email);
        const fone = soDigitos(contato.phone);
        if (email && emails.has(email)) continue;
        if (fone && fones.has(fone)) continue;
        if (!email && !fone && nomes.has(normalizarTexto(nome))) continue;
        // The record keeps a phone or an e-mail; a bare name cannot be saved.
        if (!email && !fone) continue;

        const chave = email || fone;
        if (vistos.has(chave)) continue;
        vistos.add(chave);
        faltando.push({
          chave,
          nome,
          cargo: contato.role?.trim() || undefined,
          telefone: contato.phone?.trim() || undefined,
          email: contato.email?.trim() || undefined,
          origem: nomeDoNegocio(deal),
        });
      }
    }

    if (campos.length || faltando.length)
      conflitos.push({
        clientId: client.id,
        clienteNome: client.name,
        campos,
        contatos: faltando,
      });
  }

  return { conflitos, semCliente };
}

/** What the screen pre-selects: only the unambiguous gaps. */
export function escolhasIniciais(
  conflitos: ConflitosDoCliente[],
): Record<string, string> {
  const escolhas: Record<string, string> = {};
  for (const c of conflitos)
    for (const campo of c.campos)
      if (campo.tipo === "faltando")
        escolhas[chaveEscolha(c.clientId, campo.campo)] = campo.opcoes[0].valor;
  return escolhas;
}

/** One key per client+field, so the screen can hold the answers in a flat map. */
export const chaveEscolha = (clientId: string, campo: CampoConciliavel): string =>
  `${clientId}::${campo}`;

/** How many decisions are still open — the screen blocks saving while > 0. */
export function pendentes(
  conflitos: ConflitosDoCliente[],
  escolhas: Record<string, string | undefined>,
): number {
  let n = 0;
  for (const c of conflitos)
    for (const campo of c.campos)
      if (campo.tipo === "divergente" && !escolhas[chaveEscolha(c.clientId, campo.campo)])
        n += 1;
  return n;
}

/** Counts what a save would actually change, for the confirmation step. */
export function resumoDoQueMuda(
  conflitos: ConflitosDoCliente[],
  escolhas: Record<string, string | undefined>,
  contatosEscolhidos: Set<string>,
): { campos: number; contatos: number; clientes: number } {
  let campos = 0;
  let contatos = 0;
  const clientes = new Set<string>();
  for (const c of conflitos) {
    let mexeu = false;
    for (const campo of c.campos) {
      const escolhido = escolhas[chaveEscolha(c.clientId, campo.campo)];
      // "Keep what the record has" is a decision too, and changes nothing.
      if (!escolhido || escolhido === campo.valorFicha) continue;
      campos += 1;
      mexeu = true;
    }
    for (const contato of c.contatos)
      if (contatosEscolhidos.has(`${c.clientId}::${contato.chave}`)) {
        contatos += 1;
        mexeu = true;
      }
    if (mexeu) clientes.add(c.clientId);
  }
  return { campos, contatos, clientes: clientes.size };
}
