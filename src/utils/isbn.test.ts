import { describe, expect, it } from "vitest";
import {
  adicionarNaEstante,
  alterarStatus,
  assuntosUnicos,
  completudeFicha,
  contarPorStatus,
  criarItemEstante,
  filtrarEstante,
  formatarAutores,
  formatarDimensoes,
  formatarFormato,
  formatarIsbn,
  formatarPreco,
  isbn10ParaIsbn13,
  limparIsbn,
  removerDaEstante,
  tituloCompleto,
  validarIsbn,
  validarIsbn10,
  validarIsbn13,
} from "./isbn";
import { livro1984, livroBichos, livroCodigoLimpo } from "../test/fixtures";

describe("limpeza e validação de ISBN", () => {
  it("remove hífens, espaços e pontos", () => {
    expect(limparIsbn("978-85-359-1484-9")).toBe("9788535914849");
    expect(limparIsbn(" 85 359 1484 6 ")).toBe("8535914846");
    expect(limparIsbn("857522212x")).toBe("857522212X");
  });

  it("valida ISBN-10 pelo dígito verificador", () => {
    expect(validarIsbn10("8535914846")).toBe(true);
    expect(validarIsbn10("8535914847")).toBe(false);
    expect(validarIsbn10("853591484")).toBe(false);
  });

  it("valida ISBN-13 pelo dígito verificador", () => {
    expect(validarIsbn13("9788535914849")).toBe(true);
    expect(validarIsbn13("9788545702870")).toBe(true);
    expect(validarIsbn13("9788535914848")).toBe(false);
  });

  it("retorna o tipo do ISBN válido", () => {
    expect(validarIsbn("978-85-359-1484-9")).toMatchObject({ valido: true, tipo: "ISBN-13", isbn: "9788535914849" });
    expect(validarIsbn("8535914846")).toMatchObject({ valido: true, tipo: "ISBN-10" });
  });

  it("explica entradas vazias, curtas e com letras", () => {
    expect(validarIsbn("").erro).toBe("Digite um código ISBN.");
    expect(validarIsbn("12345").erro).toContain("10 ou 13");
    expect(validarIsbn("97885359148AB").erro).toContain("apenas números");
  });

  it("detecta dígito verificador inválido", () => {
    expect(validarIsbn("9788535914848").erro).toContain("ISBN-13");
    expect(validarIsbn("8535914847").erro).toContain("ISBN-10");
  });
});

describe("conversão e formatação", () => {
  it("converte ISBN-10 em ISBN-13", () => {
    expect(isbn10ParaIsbn13("8535914846")).toBe("9788535914849");
    expect(isbn10ParaIsbn13("8535914847")).toBeNull();
  });

  it("formata ISBN-13 brasileiro com hífens", () => {
    expect(formatarIsbn("9788535914849")).toBe("978-85-359-1484-9");
    expect(formatarIsbn("1234567890128")).toBe("123-4567890128");
    expect(formatarIsbn("8535914846")).toBe("853591484-6");
  });

  it("traduz o formato", () => {
    expect(formatarFormato("PHYSICAL")).toBe("Impresso");
    expect(formatarFormato("DIGITAL")).toBe("Digital");
    expect(formatarFormato(null)).toBe("Não informado");
    expect(formatarFormato("AUDIO")).toBe("AUDIO");
  });

  it("formata dimensões em centímetros", () => {
    expect(formatarDimensoes({ width: 17.5, height: 25.7, unit: "CENTIMETER" })).toBe("17,5 × 25,7 cm");
    expect(formatarDimensoes(null)).toBe("Não informado");
    expect(formatarDimensoes({ width: null, height: null, unit: null })).toBe("Não informado");
  });

  it("formata preço e autores", () => {
    expect(formatarPreco(null)).toBe("Não informado");
    expect(formatarPreco(49.9)).toContain("49,90");
    expect(formatarAutores([])).toBe("Autoria não informada");
    expect(formatarAutores(["A", "B"])).toBe("A, B");
  });

  it("remove assuntos duplicados e monta o título com subtítulo", () => {
    expect(assuntosUnicos(["Literatura", "literatura", " Romance "])).toEqual(["Literatura", "Romance"]);
    expect(assuntosUnicos(null)).toEqual([]);
    expect(tituloCompleto(livroBichos)).toBe("A revolução dos bichos: Um conto de fadas");
    expect(tituloCompleto(livro1984)).toBe("1984");
  });

  it("calcula a completude da ficha", () => {
    expect(completudeFicha(livro1984)).toBe(8);
    expect(completudeFicha(livroCodigoLimpo)).toBe(1);
  });
});

describe("estante pessoal", () => {
  const agora = new Date("2026-12-27T12:00:00Z");
  const item1984 = criarItemEstante(livro1984, "quero", agora);
  const itemBichos = criarItemEstante(livroBichos, "lendo", agora);

  it("cria item a partir do livro", () => {
    expect(item1984).toMatchObject({ isbn: "9788535914849", titulo: "1984", status: "quero", ano: 2009 });
    expect(item1984.adicionadoEm).toBe(agora.toISOString());
    expect(itemBichos.titulo).toBe("A revolução dos bichos: Um conto de fadas");
  });

  it("adiciona sem duplicar e remove", () => {
    const lista = adicionarNaEstante([item1984], itemBichos);
    expect(lista.map((i) => i.isbn)).toEqual(["9788535909555", "9788535914849"]);
    expect(adicionarNaEstante(lista, item1984)).toBe(lista);
    expect(removerDaEstante(lista, "9788535914849")).toHaveLength(1);
  });

  it("altera status e conta por status", () => {
    const lista = alterarStatus([item1984, itemBichos], "9788535914849", "lido");
    expect(contarPorStatus(lista)).toEqual({ quero: 0, lendo: 1, lido: 1 });
  });

  it("filtra por termo e status", () => {
    const lista = [item1984, itemBichos];
    expect(filtrarEstante(lista, "bichos", "todos")).toHaveLength(1);
    expect(filtrarEstante(lista, "orwell", "todos")).toHaveLength(2);
    expect(filtrarEstante(lista, "", "lendo")).toEqual([itemBichos]);
    expect(filtrarEstante(lista, "8535914849", "todos")).toEqual([item1984]);
  });
});
