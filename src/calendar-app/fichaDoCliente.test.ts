import { beforeEach, describe, expect, it } from "vitest";
import { LocalStorageService } from "./services/localStorageService";
import { formatDocument, formatPhone, isDocumentLengthValid } from "./utils";

function freshService() {
  localStorage.clear();
  return new LocalStorageService();
}

describe("Ficha do cliente — campos novos (migração 021)", () => {
  let svc: LocalStorageService;
  beforeEach(() => {
    svc = freshService();
  });

  it("guarda CNPJ, telefone, cidade, endereço e observações na criação", async () => {
    const { client } = await svc.createClient({
      name: "Padaria do João",
      document: "12.345.678/0001-90",
      phone: "(11) 99999-8888",
      city: "Campinas",
      address: "Rua das Flores, 100",
      notes: "Prefere aprovar por WhatsApp.",
    });
    expect(client.document).toBe("12.345.678/0001-90");
    expect(client.phone).toBe("(11) 99999-8888");
    expect(client.city).toBe("Campinas");
    expect(client.address).toBe("Rua das Flores, 100");
    expect(client.notes).toBe("Prefere aprovar por WhatsApp.");
  });

  it("o dado sobrevive a uma releitura do banco", async () => {
    const { client } = await svc.createClient({ name: "A", document: "11222333000181" });
    const db = await svc.getDatabase();
    expect(db.clients.find((c) => c.id === client.id)?.document).toBe("11222333000181");
  });

  it("editar um campo novo não apaga os outros", async () => {
    const { client } = await svc.createClient({
      name: "A",
      document: "11222333000181",
      city: "Campinas",
    });
    const updated = await svc.updateClient(client.id, { phone: "1133334444" });
    expect(updated.document).toBe("11222333000181");
    expect(updated.city).toBe("Campinas");
    expect(updated.phone).toBe("1133334444");
  });

  it("campo em branco vira ausente, não string vazia", async () => {
    const { client } = await svc.createClient({ name: "A", document: "11222333000181" });
    const updated = await svc.updateClient(client.id, { document: "   " });
    expect(updated.document).toBeUndefined();
  });

  it("um cliente sem nenhum campo novo continua válido", async () => {
    const { client } = await svc.createClient({ name: "Só o nome" });
    expect(client.document).toBeUndefined();
    expect(client.name).toBe("Só o nome");
  });
});

describe("Contatos do cliente", () => {
  let svc: LocalStorageService;
  let clientId: string;
  beforeEach(async () => {
    svc = freshService();
    clientId = (await svc.createClient({ name: "Padaria do João" })).client.id;
  });

  it("o primeiro contato pode ser marcado como principal", async () => {
    const c = await svc.createClientContact({
      clientId,
      name: "João",
      email: "joao@padaria.com",
      isPrimary: true,
    });
    expect(c.isPrimary).toBe(true);
    expect(c.clientId).toBe(clientId);
  });

  it("recusa contato sem telefone e sem e-mail", async () => {
    await expect(
      svc.createClientContact({ clientId, name: "Fulano", isPrimary: false }),
    ).rejects.toThrow(/telefone ou e-mail/i);
  });

  it("recusa contato sem nome", async () => {
    await expect(
      svc.createClientContact({ clientId, name: "   ", phone: "11999", isPrimary: false }),
    ).rejects.toThrow(/nome/i);
  });

  it("recusa contato de um cliente que não existe", async () => {
    await expect(
      svc.createClientContact({
        clientId: "nao-existe",
        name: "Fulano",
        phone: "11999",
        isPrimary: false,
      }),
    ).rejects.toThrow(/Cliente não encontrado/i);
  });

  it("só um principal por cliente: promover um rebaixa o outro", async () => {
    const a = await svc.createClientContact({
      clientId,
      name: "João",
      email: "joao@padaria.com",
      isPrimary: true,
    });
    const b = await svc.createClientContact({
      clientId,
      name: "Maria",
      phone: "11988887777",
      isPrimary: true,
    });
    const db = await svc.getDatabase();
    const principais = (db.clientContacts ?? []).filter(
      (c) => c.clientId === clientId && c.isPrimary,
    );
    expect(principais).toHaveLength(1);
    expect(principais[0].id).toBe(b.id);
    expect((db.clientContacts ?? []).find((c) => c.id === a.id)?.isPrimary).toBe(false);
  });

  it("promover pela edição também rebaixa o principal anterior", async () => {
    const a = await svc.createClientContact({
      clientId,
      name: "João",
      email: "joao@padaria.com",
      isPrimary: true,
    });
    const b = await svc.createClientContact({
      clientId,
      name: "Maria",
      phone: "11988887777",
      isPrimary: false,
    });
    await svc.updateClientContact(b.id, { isPrimary: true });
    const db = await svc.getDatabase();
    expect((db.clientContacts ?? []).find((c) => c.id === a.id)?.isPrimary).toBe(false);
    expect((db.clientContacts ?? []).find((c) => c.id === b.id)?.isPrimary).toBe(true);
  });

  it("o principal de um cliente não mexe no principal de outro", async () => {
    const outro = (await svc.createClient({ name: "Studio Lumen" })).client.id;
    const a = await svc.createClientContact({
      clientId,
      name: "João",
      email: "joao@padaria.com",
      isPrimary: true,
    });
    await svc.createClientContact({
      clientId: outro,
      name: "Lia",
      email: "lia@lumen.com",
      isPrimary: true,
    });
    const db = await svc.getDatabase();
    expect((db.clientContacts ?? []).find((c) => c.id === a.id)?.isPrimary).toBe(true);
  });

  it("a edição não pode deixar o contato sem telefone e sem e-mail", async () => {
    const c = await svc.createClientContact({
      clientId,
      name: "João",
      email: "joao@padaria.com",
      isPrimary: true,
    });
    await expect(svc.updateClientContact(c.id, { email: "" })).rejects.toThrow(
      /telefone ou e-mail/i,
    );
  });

  it("guarda a origem e a base legal da LGPD", async () => {
    const c = await svc.createClientContact({
      clientId,
      name: "João",
      email: "joao@padaria.com",
      isPrimary: true,
      source: "Cadastro manual na ficha do cliente",
      collectedAt: "2026-12-24",
      lawfulBasis: "Execução de contrato",
    });
    expect(c.source).toBe("Cadastro manual na ficha do cliente");
    expect(c.collectedAt).toBe("2026-12-24");
    expect(c.lawfulBasis).toBe("Execução de contrato");
  });

  it("remover um contato não mexe nos outros", async () => {
    const a = await svc.createClientContact({
      clientId,
      name: "João",
      email: "joao@padaria.com",
      isPrimary: true,
    });
    const b = await svc.createClientContact({
      clientId,
      name: "Maria",
      phone: "11988887777",
      isPrimary: false,
    });
    await svc.deleteClientContact(a.id);
    const db = await svc.getDatabase();
    const restantes = (db.clientContacts ?? []).filter((c) => c.clientId === clientId);
    expect(restantes).toHaveLength(1);
    expect(restantes[0].id).toBe(b.id);
  });

  it("o contato do cliente nunca aparece na visão pública", async () => {
    const db0 = await svc.getDatabase();
    const calendar = db0.calendars.find((c) => c.clientId === clientId)!;
    await svc.createClientContact({
      clientId,
      name: "João Segredo",
      email: "joao@padaria.com",
      isPrimary: true,
    });
    const view = await svc.getPublicView(calendar.shareToken);
    expect(JSON.stringify(view)).not.toContain("João Segredo");
    expect(JSON.stringify(view)).not.toContain("joao@padaria.com");
  });
});

describe("Formatação de documento e telefone", () => {
  it("formata CNPJ de 14 dígitos", () => {
    expect(formatDocument("11222333000181")).toBe("11.222.333/0001-81");
  });
  it("formata CPF de 11 dígitos", () => {
    expect(formatDocument("12345678900")).toBe("123.456.789-00");
  });
  it("devolve como digitado o que não é CPF nem CNPJ", () => {
    expect(formatDocument("123")).toBe("123");
    expect(formatDocument("")).toBe("");
    expect(formatDocument(undefined)).toBe("");
  });
  it("não estraga um número já formatado", () => {
    expect(formatDocument("11.222.333/0001-81")).toBe("11.222.333/0001-81");
  });
  it("aceita vazio, 11 e 14 dígitos; recusa o resto", () => {
    expect(isDocumentLengthValid("")).toBe(true);
    expect(isDocumentLengthValid(undefined)).toBe(true);
    expect(isDocumentLengthValid("12345678900")).toBe(true);
    expect(isDocumentLengthValid("11.222.333/0001-81")).toBe(true);
    expect(isDocumentLengthValid("123")).toBe(false);
    expect(isDocumentLengthValid("123456789012345")).toBe(false);
  });
  it("formata celular e fixo", () => {
    expect(formatPhone("11999998888")).toBe("(11) 99999-8888");
    expect(formatPhone("1133334444")).toBe("(11) 3333-4444");
    expect(formatPhone("999")).toBe("999");
  });
});
