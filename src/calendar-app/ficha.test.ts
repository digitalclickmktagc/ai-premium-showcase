import { describe, expect, it } from "vitest";
import {
  contatoPrincipalDe,
  dadosDoCliente,
  divergenciasDoDocumento,
  faltaNaFicha,
  preencherVazios,
} from "./ficha";
import type { Client, ClientContact } from "./types";

const cliente = (p: Partial<Client> = {}): Client => ({
  id: "cli-1",
  name: "Aurora Café",
  color: "#f97316",
  status: "active",
  active: true,
  createdAt: "2026-01-01T00:00:00Z",
  ...p,
});

const contato = (p: Partial<ClientContact> = {}): ClientContact => ({
  id: "cct-1",
  clientId: "cli-1",
  name: "Joana",
  isPrimary: false,
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
  ...p,
});

describe("Ficha — quem é o contato principal", () => {
  it("sem contato nenhum, não há principal", () => {
    expect(contatoPrincipalDe("cli-1", [])).toBeUndefined();
  });

  it("o marcado como principal ganha", () => {
    const r = contatoPrincipalDe("cli-1", [
      contato({ id: "a", name: "Ana", email: "ana@x.com" }),
      contato({ id: "b", name: "Bruno", email: "bruno@x.com", isPrimary: true }),
    ]);
    expect(r?.nome).toBe("Bruno");
  });

  it("sem principal marcado, o primeiro em ordem alfabética", () => {
    const r = contatoPrincipalDe("cli-1", [
      contato({ id: "b", name: "Bruno", email: "bruno@x.com" }),
      contato({ id: "a", name: "Ana", email: "ana@x.com" }),
    ]);
    expect(r?.nome).toBe("Ana");
  });

  it("o contato de outro cliente não é considerado", () => {
    expect(
      contatoPrincipalDe("cli-1", [
        contato({ clientId: "cli-2", name: "Lia", isPrimary: true }),
      ]),
    ).toBeUndefined();
  });
});

describe("Ficha — o que o sistema sabe do cliente", () => {
  it("sem cliente, não devolve nada", () => {
    expect(dadosDoCliente(undefined, [])).toBeUndefined();
  });

  it("junta ficha e contato principal", () => {
    const d = dadosDoCliente(
      cliente({ document: "12.345.678/0001-90", city: "Campinas", phone: "1133334444" }),
      [contato({ name: "Joana", role: "Sócia", email: "joana@aurora.com", isPrimary: true })],
    );
    expect(d).toMatchObject({
      nome: "Aurora Café",
      documento: "12.345.678/0001-90",
      email: "joana@aurora.com",
      telefone: "1133334444",
      cidade: "Campinas",
    });
    expect(d?.contatoPrincipal?.cargo).toBe("Sócia");
  });

  it("o e-mail do contato principal tem precedência sobre o da ficha", () => {
    const d = dadosDoCliente(cliente({ email: "contato@aurora.com" }), [
      contato({ email: "joana@aurora.com", isPrimary: true }),
    ]);
    expect(d?.email).toBe("joana@aurora.com");
  });

  it("sem contato, o e-mail da ficha é usado", () => {
    const d = dadosDoCliente(cliente({ email: "contato@aurora.com" }), []);
    expect(d?.email).toBe("contato@aurora.com");
  });

  it("contato sem e-mail não apaga o e-mail da ficha", () => {
    const d = dadosDoCliente(cliente({ email: "contato@aurora.com" }), [
      contato({ phone: "11999998888", isPrimary: true }),
    ]);
    expect(d?.email).toBe("contato@aurora.com");
  });

  it("o telefone da ficha tem precedência sobre o do contato", () => {
    const d = dadosDoCliente(cliente({ phone: "1133334444" }), [
      contato({ phone: "11999998888", isPrimary: true }),
    ]);
    expect(d?.telefone).toBe("1133334444");
  });

  it("sem telefone na ficha, usa o do contato", () => {
    const d = dadosDoCliente(cliente(), [
      contato({ phone: "11999998888", isPrimary: true }),
    ]);
    expect(d?.telefone).toBe("11999998888");
  });

  it("campo só com espaço conta como vazio", () => {
    const d = dadosDoCliente(cliente({ document: "   ", city: "  " }), []);
    expect(d?.documento).toBeUndefined();
    expect(d?.cidade).toBeUndefined();
  });
});

describe("Ficha — preencher só o que está vazio", () => {
  it("preenche o vazio", () => {
    expect(preencherVazios({ a: "", b: "x" }, { a: "novo", b: "outro" })).toEqual({
      a: "novo",
      b: "x",
    });
  });

  it("nunca sobrescreve o que já foi digitado", () => {
    const atual = { documento: "99.999.999/0001-99" };
    expect(preencherVazios(atual, { documento: "11.111.111/0001-11" })).toEqual(atual);
  });

  it("devolve o MESMO objeto quando não há nada a fazer", () => {
    const atual = { a: "x" };
    expect(preencherVazios(atual, { a: "y" })).toBe(atual);
    expect(preencherVazios(atual, {})).toBe(atual);
    expect(preencherVazios(atual, { a: undefined })).toBe(atual);
  });

  it("devolve objeto novo quando preencheu algo", () => {
    const atual = { a: "" };
    const saida = preencherVazios(atual, { a: "x" });
    expect(saida).not.toBe(atual);
    expect(atual.a).toBe("");
  });

  it("valor vazio na ficha não apaga nem preenche", () => {
    expect(preencherVazios({ a: "" }, { a: "" })).toEqual({ a: "" });
  });
});

describe("Ficha — o que ainda falta", () => {
  it("lista o que a ficha poderia ter e não tem", () => {
    expect(faltaNaFicha(dadosDoCliente(cliente(), []))).toEqual([
      "CNPJ/CPF",
      "e-mail",
      "telefone",
    ]);
  });

  it("ficha completa não tem falta", () => {
    const d = dadosDoCliente(
      cliente({ document: "11222333000181", email: "c@a.com", phone: "1133334444" }),
      [],
    );
    expect(faltaNaFicha(d)).toEqual([]);
  });

  it("sem cliente, lista vazia", () => {
    expect(faltaNaFicha(undefined)).toEqual([]);
  });
});

describe("Ficha — o que a tela de contrato monta", () => {
  it("o contratante nasce com nome, documento e e-mail da ficha", () => {
    const d = dadosDoCliente(
      cliente({ document: "11222333000181" }),
      [contato({ name: "Joana", email: "joana@aurora.com", isPrimary: true })],
    );
    // o mesmo que ContractEditor usa ao abrir um contrato novo
    const contratante = { name: d!.nome, document: d!.documento, email: d!.email };
    expect(contratante).toEqual({
      name: "Aurora Café",
      document: "11222333000181",
      email: "joana@aurora.com",
    });
  });

  it("trocar o cliente não apaga o documento digitado à mão", () => {
    const d = dadosDoCliente(cliente({ document: "11222333000181" }), []);
    const digitado = { name: "", document: "99.999.999/0001-99", email: "" };
    const depois = preencherVazios(digitado, {
      name: d!.nome,
      document: d!.documento,
      email: d!.email,
    });
    expect(depois.document).toBe("99.999.999/0001-99");
    expect(depois.name).toBe("Aurora Café");
  });

  it("cliente sem ficha completa não inventa valor", () => {
    const d = dadosDoCliente(cliente(), []);
    const contratante = preencherVazios(
      { name: "", document: "", email: "" },
      { name: d!.nome, document: d!.documento, email: d!.email },
    );
    expect(contratante.document).toBe("");
    expect(contratante.email).toBe("");
  });
});

describe("Ficha — aviso de divergência com documento congelado", () => {
  const fichaHoje = dadosDoCliente(
    cliente({ name: "Aurora Café", document: "11.222.333/0001-81" }),
    [contato({ email: "joana@aurora.com", isPrimary: true })],
  );

  it("documento igual à ficha não gera aviso", () => {
    expect(
      divergenciasDoDocumento(
        { nome: "Aurora Café", documento: "11.222.333/0001-81", email: "joana@aurora.com" },
        fichaHoje,
      ),
    ).toEqual([]);
  });

  it("CNPJ só com pontuação diferente não é divergência", () => {
    expect(
      divergenciasDoDocumento({ documento: "11222333000181" }, fichaHoje),
    ).toEqual([]);
  });

  it("acento e caixa diferentes não são divergência", () => {
    expect(divergenciasDoDocumento({ nome: "AURORA CAFE" }, fichaHoje)).toEqual([]);
  });

  it("CNPJ realmente diferente aparece com os dois valores", () => {
    const d = divergenciasDoDocumento({ documento: "99.999.999/0001-99" }, fichaHoje);
    expect(d).toEqual([
      { campo: "CNPJ/CPF", noDocumento: "99.999.999/0001-99", naFicha: "11.222.333/0001-81" },
    ]);
  });

  it("campo que o documento não tem não vira divergência", () => {
    expect(divergenciasDoDocumento({ nome: "Aurora Café" }, fichaHoje)).toEqual([]);
    expect(divergenciasDoDocumento({}, fichaHoje)).toEqual([]);
  });

  it("campo que a ficha não tem não vira divergência", () => {
    const semDoc = dadosDoCliente(cliente(), []);
    expect(divergenciasDoDocumento({ documento: "11222333000181" }, semDoc)).toEqual([]);
  });

  it("sem cliente ligado, nada a comparar", () => {
    expect(divergenciasDoDocumento({ documento: "x" }, undefined)).toEqual([]);
  });

  it("vários campos divergentes aparecem todos", () => {
    const d = divergenciasDoDocumento(
      { nome: "Aurora Ltda", documento: "99999999000199", email: "velho@aurora.com" },
      fichaHoje,
    );
    expect(d.map((x) => x.campo)).toEqual(["Nome", "CNPJ/CPF", "E-mail"]);
  });
});
