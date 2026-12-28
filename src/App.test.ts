import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App.vue";
import { CHAVE_ESTANTE } from "./config";
import { mockBrasilApi } from "./test/fixtures";

async function montar() {
  const w = mount(App);
  await flushPromises();
  return w;
}

async function consultar(w: Awaited<ReturnType<typeof montar>>, isbn: string) {
  await w.find('[data-test="input-isbn"]').setValue(isbn);
  await w.find("form").trigger("submit");
  await flushPromises();
}

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("fetch", mockBrasilApi());
});

afterEach(() => vi.unstubAllGlobals());

describe("App consultor de ISBN", () => {
  it("carrega o ISBN inicial e mostra a ficha completa", async () => {
    const w = await montar();
    expect(w.find("h1").text()).toBe("Consultor de livros por ISBN");
    expect(w.find('[data-test="titulo-livro"]').text()).toBe("1984");
    expect(w.find('[data-test="autores"]').text()).toBe("George Orwell, Alexandre Hubner, Heloisa Jahn");
    expect(w.find('[data-test="editora"]').text()).toBe("Companhia das Letras");
    expect(w.find('[data-test="ano"]').text()).toBe("2009");
    expect(w.find('[data-test="paginas"]').text()).toBe("416");
    expect(w.find('[data-test="dimensoes"]').text()).toBe("13 × 21 cm");
    expect(w.find('[data-test="isbn-formatado"]').text()).toBe("ISBN 978-85-359-1484-9");
    expect(w.findAll('[data-test="assuntos"] li')).toHaveLength(1);
    expect(w.find('[data-test="sinopse"]').text()).toContain("distopia");
    expect(w.find('[data-test="completude"]').text()).toBe("8/8 campos preenchidos");
  });

  it("lista os exemplos pré-testados", async () => {
    const w = await montar();
    expect(w.findAll('[data-test="exemplo"]')).toHaveLength(6);
  });

  it("mostra carregamento", async () => {
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
    const w = mount(App);
    await w.vm.$nextTick();
    expect(w.find(".state-loading").exists()).toBe(true);
  });

  it("consulta pelo formulário com hífens", async () => {
    const w = await montar();
    await consultar(w, "978-85-359-0955-5");
    expect(w.find('[data-test="titulo-livro"]').text()).toBe("A revolução dos bichos: Um conto de fadas");
  });

  it("consulta ao clicar em um exemplo", async () => {
    const w = await montar();
    const exemplo = w.findAll('[data-test="exemplo"]').find((b) => b.text() === "Código limpo");
    await exemplo!.trigger("click");
    await flushPromises();
    expect(w.find('[data-test="titulo-livro"]').text()).toBe("CÓDIGO LIMPO");
    expect(w.find('[data-test="autores"]').text()).toBe("Autoria não informada");
    expect(w.text()).toContain("Sinopse não disponível");
    expect(w.find('[data-test="paginas"]').text()).toBe("Não informado");
  });

  it("converte ISBN-10 e mostra o equivalente ISBN-13", async () => {
    const w = await montar();
    await consultar(w, "8535914846");
    expect(w.find('[data-test="tipo-isbn"]').text()).toContain("equivale ao ISBN-13 9788535914849");
    expect(w.find('[data-test="titulo-livro"]').text()).toBe("1984");
  });

  it("bloqueia ISBN com dígito verificador inválido sem chamar a API", async () => {
    const fetchMock = mockBrasilApi();
    vi.stubGlobal("fetch", fetchMock);
    const w = await montar();
    const antes = fetchMock.mock.calls.length;
    await consultar(w, "9788535914848");
    expect(w.find('[data-test="erro-validacao"]').text()).toContain("Dígito verificador");
    expect(fetchMock.mock.calls.length).toBe(antes);
  });

  it("mostra erro quando o livro não é encontrado", async () => {
    const w = await montar();
    await consultar(w, "9788501116598");
    expect(w.find(".state-error").text()).toContain("Nenhum livro encontrado");
  });

  it("tenta novamente após erro de rede", async () => {
    vi.stubGlobal("fetch", mockBrasilApi({ rede: true }));
    const w = await montar();
    expect(w.find(".state-error").exists()).toBe(true);
    vi.stubGlobal("fetch", mockBrasilApi());
    await w.find(".state-error button").trigger("click");
    await flushPromises();
    expect(w.find('[data-test="titulo-livro"]').text()).toBe("1984");
  });

  it("adiciona o livro à estante e persiste no localStorage", async () => {
    const w = await montar();
    expect(w.find('[data-test="estante-vazia"]').exists()).toBe(true);
    await w.find('[data-test="add-estante"]').trigger("click");
    expect(w.findAll('[data-test="item-estante"]')).toHaveLength(1);
    expect(w.find('[data-test="stat-estante"]').text()).toBe("1");
    expect(w.find('[data-test="status-atual"]').exists()).toBe(true);
    await flushPromises();
    expect(JSON.parse(localStorage.getItem(CHAVE_ESTANTE) ?? "[]")).toHaveLength(1);
  });

  it("altera o status de leitura pela ficha", async () => {
    const w = await montar();
    await w.find('[data-test="add-estante"]').trigger("click");
    await w.find('[data-test="status-atual"]').setValue("lido");
    expect(w.find('[data-test="stat-lido"]').text()).toBe("1");
  });

  it("remove o livro pela ficha", async () => {
    const w = await montar();
    await w.find('[data-test="add-estante"]').trigger("click");
    await w.find('[data-test="remover-estante"]').trigger("click");
    expect(w.find('[data-test="estante-vazia"]').exists()).toBe(true);
  });

  it("carrega a estante salva e filtra por status", async () => {
    localStorage.setItem(
      CHAVE_ESTANTE,
      JSON.stringify([
        { isbn: "9788535914849", titulo: "1984", autores: ["George Orwell"], editora: "Cia", ano: 2009, status: "lendo", adicionadoEm: "" },
        { isbn: "9788535909555", titulo: "A revolução dos bichos", autores: [], editora: null, ano: null, status: "quero", adicionadoEm: "" },
        { isbn: "9788576082675", titulo: "CÓDIGO LIMPO", autores: [], editora: null, ano: null, status: "lido", adicionadoEm: "" },
      ]),
    );
    const w = await montar();
    expect(w.findAll('[data-test="item-estante"]')).toHaveLength(3);
    expect(w.find('[data-test="stat-lendo"]').text()).toBe("1");
    await w.find('[data-test="filtro-lido"]').trigger("click");
    const itens = w.findAll('[data-test="item-estante"]');
    expect(itens).toHaveLength(1);
    expect(itens[0].text()).toContain("CÓDIGO LIMPO");
  });

  it("abre um livro da estante e limpa a estante", async () => {
    localStorage.setItem(
      CHAVE_ESTANTE,
      JSON.stringify([
        { isbn: "9788535909555", titulo: "A revolução dos bichos", autores: [], editora: null, ano: null, status: "quero", adicionadoEm: "" },
      ]),
    );
    const w = await montar();
    await w.find('[data-test="item-estante"] .link-botao').trigger("click");
    await flushPromises();
    expect(w.find('[data-test="titulo-livro"]').text()).toContain("A revolução dos bichos");
    await w.find('[data-test="limpar-estante"]').trigger("click");
    expect(w.find('[data-test="estante-vazia"]').exists()).toBe(true);
  });

  it("registra consultas recentes", async () => {
    const w = await montar();
    await consultar(w, "9788535909555");
    const recentes = w.findAll('[data-test="recente"]').map((b) => b.text());
    expect(recentes).toEqual(["9788535909555", "9788535914849"]);
  });
});
