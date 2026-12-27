import { describe, expect, it } from "vitest";
import {
  chaveEscolha,
  detectarConflitos,
  escolhasIniciais,
  normalizarTexto,
  pendentes,
  resumoDoQueMuda,
  soDigitos,
} from "./conciliacao";
import type { Client, ClientContact, CrmContact, Deal } from "./types";

const cliente = (p: Partial<Client> = {}): Client => ({
  id: "cli-1",
  name: "Padaria do João",
  color: "#8b5cf6",
  status: "active",
  active: true,
  createdAt: "2026-01-01T00:00:00Z",
  ...p,
});

const negocio = (p: Partial<Deal> = {}): Deal => ({
  id: "deal-1",
  phase: "oportunidade",
  stageId: "novo",
  name: "Padaria — pacote anual",
  clientId: "cli-1",
  recurringValue: 0,
  oneOffValue: 0,
  status: "aberto",
  contacts: [],
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
  ...p,
});

const contatoCrm = (p: Partial<CrmContact> = {}): CrmContact => ({
  id: "c1",
  name: "Joana",
  primary: false,
  ...p,
});

const contatoFicha = (p: Partial<ClientContact> = {}): ClientContact => ({
  id: "cct-1",
  clientId: "cli-1",
  name: "Joana",
  isPrimary: false,
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
  ...p,
});

describe("Conciliação — o que conta como igual", () => {
  it("CNPJ com e sem pontuação é a mesma coisa", () => {
    const { conflitos } = detectarConflitos(
      [cliente({ document: "12.345.678/0001-90" })],
      [negocio({ document: "12345678000190" })],
      [],
    );
    expect(conflitos).toHaveLength(0);
  });

  it("nome com caixa e acento diferentes é a mesma coisa", () => {
    const { conflitos } = detectarConflitos(
      [cliente({ name: "Padaria do João" })],
      [negocio({ company: "PADARIA DO JOAO" })],
      [],
    );
    expect(conflitos).toHaveLength(0);
  });

  it("telefone formatado e cru é a mesma coisa", () => {
    const { conflitos } = detectarConflitos(
      [cliente({ phone: "(11) 99999-8888" })],
      [negocio({ contacts: [contatoCrm({ primary: true, phone: "11999998888" })] })],
      [],
    );
    // O telefone bate, então não há divergência de campo. O contato em si
    // continua sendo oferecido, porque a ficha ainda não tem essa pessoa.
    expect(conflitos[0].campos).toHaveLength(0);
    expect(conflitos[0].contatos).toHaveLength(1);
  });

  it("telefone igual não vira divergência nem quando o contato já está na ficha", () => {
    const { conflitos } = detectarConflitos(
      [cliente({ phone: "(11) 99999-8888" })],
      [negocio({ contacts: [contatoCrm({ primary: true, phone: "11999998888" })] })],
      [contatoFicha({ phone: "11999998888" })],
    );
    expect(conflitos).toHaveLength(0);
  });

  it("espaço a mais no meio não é divergência", () => {
    const { conflitos } = detectarConflitos(
      [cliente({ city: "São  Paulo" })],
      [negocio({ city: "São Paulo" })],
      [],
    );
    expect(conflitos).toHaveLength(0);
  });
});

describe("Conciliação — lacuna contra divergência", () => {
  it("ficha vazia e um só valor no CRM vira lacuna pré-selecionada", () => {
    const { conflitos } = detectarConflitos(
      [cliente()],
      [negocio({ document: "12345678000190" })],
      [],
    );
    expect(conflitos[0].campos).toHaveLength(1);
    expect(conflitos[0].campos[0].campo).toBe("document");
    expect(conflitos[0].campos[0].tipo).toBe("faltando");
    expect(escolhasIniciais(conflitos)[chaveEscolha("cli-1", "document")]).toBe(
      "12345678000190",
    );
  });

  it("os dois preenchidos e diferentes fica sem escolha", () => {
    const { conflitos } = detectarConflitos(
      [cliente({ city: "Campinas" })],
      [negocio({ city: "São Paulo" })],
      [],
    );
    expect(conflitos[0].campos[0].tipo).toBe("divergente");
    expect(escolhasIniciais(conflitos)).toEqual({});
    expect(pendentes(conflitos, {})).toBe(1);
  });

  it("o CRM discordando dele mesmo também exige decisão", () => {
    const { conflitos } = detectarConflitos(
      [cliente()],
      [
        negocio({ id: "d1", name: "Negócio A", document: "12345678000190" }),
        negocio({ id: "d2", name: "Negócio B", document: "99888777000166" }),
      ],
      [],
    );
    const campo = conflitos[0].campos[0];
    expect(campo.tipo).toBe("divergente");
    expect(campo.opcoes).toHaveLength(2);
    expect(campo.opcoes.map((o) => o.origem)).toEqual(["Negócio A", "Negócio B"]);
    expect(escolhasIniciais(conflitos)).toEqual({});
  });

  it("dois negócios com o mesmo valor contam como um só", () => {
    const { conflitos } = detectarConflitos(
      [cliente()],
      [
        negocio({ id: "d1", document: "12.345.678/0001-90" }),
        negocio({ id: "d2", document: "12345678000190" }),
      ],
      [],
    );
    expect(conflitos[0].campos[0].opcoes).toHaveLength(1);
    expect(conflitos[0].campos[0].tipo).toBe("faltando");
  });

  it("escolher ficar com o valor da ficha resolve a pendência", () => {
    const { conflitos } = detectarConflitos(
      [cliente({ city: "Campinas" })],
      [negocio({ city: "São Paulo" })],
      [],
    );
    const escolhas = { [chaveEscolha("cli-1", "city")]: "Campinas" };
    expect(pendentes(conflitos, escolhas)).toBe(0);
    expect(resumoDoQueMuda(conflitos, escolhas, new Set()).campos).toBe(0);
  });
});

describe("Conciliação — o nome do negócio não é o nome do cliente", () => {
  it("o rótulo do negócio nunca entra como nome do cliente", () => {
    const { conflitos } = detectarConflitos(
      [cliente({ name: "Padaria do João" })],
      [negocio({ name: "Padaria — pacote anual 2027", company: "Padaria do João" })],
      [],
    );
    expect(conflitos).toHaveLength(0);
  });

  it("só a empresa é comparada com o nome da ficha", () => {
    const { conflitos } = detectarConflitos(
      [cliente({ name: "Padaria do João" })],
      [negocio({ company: "Panificadora João Ltda" })],
      [],
    );
    expect(conflitos[0].campos.map((c) => c.campo)).toEqual(["name"]);
    expect(conflitos[0].campos[0].opcoes[0].valor).toBe("Panificadora João Ltda");
  });
});

describe("Conciliação — contatos", () => {
  it("contato do CRM que não está na ficha aparece para importar", () => {
    const { conflitos } = detectarConflitos(
      [cliente()],
      [negocio({ contacts: [contatoCrm({ name: "Joana", email: "joana@padaria.com" })] })],
      [],
    );
    expect(conflitos[0].contatos).toHaveLength(1);
    expect(conflitos[0].contatos[0].nome).toBe("Joana");
  });

  it("contato já na ficha pelo e-mail não reaparece", () => {
    const { conflitos } = detectarConflitos(
      [cliente()],
      [negocio({ contacts: [contatoCrm({ name: "Joana R.", email: "JOANA@padaria.com" })] })],
      [contatoFicha({ email: "joana@padaria.com" })],
    );
    expect(conflitos).toHaveLength(0);
  });

  it("contato já na ficha pelo telefone não reaparece", () => {
    const { conflitos } = detectarConflitos(
      [cliente()],
      [negocio({ contacts: [contatoCrm({ name: "Joana", phone: "(11) 99999-8888" })] })],
      [contatoFicha({ phone: "11999998888" })],
    );
    expect(conflitos).toHaveLength(0);
  });

  it("o mesmo contato em dois negócios aparece uma vez só", () => {
    const { conflitos } = detectarConflitos(
      [cliente()],
      [
        negocio({ id: "d1", contacts: [contatoCrm({ email: "joana@padaria.com" })] }),
        negocio({ id: "d2", contacts: [contatoCrm({ id: "c2", email: "joana@padaria.com" })] }),
      ],
      [],
    );
    expect(conflitos[0].contatos).toHaveLength(1);
  });

  it("contato sem telefone e sem e-mail é ignorado: a ficha não aceitaria", () => {
    const { conflitos } = detectarConflitos(
      [cliente()],
      [negocio({ contacts: [contatoCrm({ name: "Só o nome" })] })],
      [],
    );
    expect(conflitos).toHaveLength(0);
  });
});

describe("Conciliação — limites e contagens", () => {
  it("negócio sem cliente é contado, não conciliado", () => {
    const { conflitos, semCliente } = detectarConflitos(
      [cliente()],
      [negocio({ clientId: undefined, document: "12345678000190" })],
      [],
    );
    expect(conflitos).toHaveLength(0);
    expect(semCliente).toBe(1);
  });

  it("cliente sem negócio nenhum não entra na lista", () => {
    const { conflitos } = detectarConflitos(
      [cliente({ id: "cli-9", name: "Sem CRM" })],
      [],
      [],
    );
    expect(conflitos).toHaveLength(0);
  });

  it("o contato de um cliente não conta para outro", () => {
    const { conflitos } = detectarConflitos(
      [cliente(), cliente({ id: "cli-2", name: "Studio Lumen" })],
      [negocio({ clientId: "cli-2", contacts: [contatoCrm({ email: "lia@lumen.com" })] })],
      [contatoFicha({ clientId: "cli-1", email: "lia@lumen.com" })],
    );
    expect(conflitos).toHaveLength(1);
    expect(conflitos[0].clientId).toBe("cli-2");
    expect(conflitos[0].contatos).toHaveLength(1);
  });

  it("o resumo conta campos, contatos e clientes afetados", () => {
    const { conflitos } = detectarConflitos(
      [cliente()],
      [
        negocio({
          document: "12345678000190",
          city: "Campinas",
          contacts: [contatoCrm({ email: "joana@padaria.com" })],
        }),
      ],
      [],
    );
    const escolhas = escolhasIniciais(conflitos);
    const resumo = resumoDoQueMuda(
      conflitos,
      escolhas,
      new Set(["cli-1::joana@padaria.com"]),
    );
    expect(resumo).toEqual({ campos: 2, contatos: 1, clientes: 1 });
  });

  it("sem nenhuma escolha, nada muda", () => {
    const { conflitos } = detectarConflitos(
      [cliente()],
      [negocio({ document: "12345678000190" })],
      [],
    );
    expect(resumoDoQueMuda(conflitos, {}, new Set())).toEqual({
      campos: 0,
      contatos: 0,
      clientes: 0,
    });
  });
});

describe("Normalizadores", () => {
  it("soDigitos tira tudo que não é número", () => {
    expect(soDigitos("(11) 99999-8888")).toBe("11999998888");
    expect(soDigitos(undefined)).toBe("");
  });
  it("normalizarTexto tira acento, caixa e espaço sobrando", () => {
    expect(normalizarTexto("  São   JOÃO  ")).toBe("sao joao");
    expect(normalizarTexto(undefined)).toBe("");
  });
});
