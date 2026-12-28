import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "./http";
import { BRASILAPI_ISBN_BASE, buscarLivroPorIsbn } from "./isbnApi";
import { mockBrasilApi } from "../test/fixtures";

afterEach(() => vi.unstubAllGlobals());

describe("buscarLivroPorIsbn", () => {
  it("consulta a URL da BrasilAPI e devolve o livro", async () => {
    const fetchMock = mockBrasilApi();
    vi.stubGlobal("fetch", fetchMock);
    const livro = await buscarLivroPorIsbn("9788535914849");
    expect(livro.title).toBe("1984");
    expect(String(fetchMock.mock.calls[0][0])).toBe(`${BRASILAPI_ISBN_BASE}/9788535914849`);
  });

  it("aceita ISBN-10 e devolve a ficha com ISBN-13", async () => {
    vi.stubGlobal("fetch", mockBrasilApi());
    const livro = await buscarLivroPorIsbn("8535914846");
    expect(livro.isbn).toBe("9788535914849");
  });

  it("traduz HTTP 400 em mensagem de livro não encontrado", async () => {
    vi.stubGlobal("fetch", mockBrasilApi());
    await expect(buscarLivroPorIsbn("9788501116598")).rejects.toThrow(/Nenhum livro encontrado/);
  });

  it("informa erro do servidor com o status", async () => {
    vi.stubGlobal("fetch", mockBrasilApi({ falhar: true }));
    await expect(buscarLivroPorIsbn("9788535914849")).rejects.toMatchObject({ status: 500 });
  });

  it("informa falha de rede", async () => {
    vi.stubGlobal("fetch", mockBrasilApi({ rede: true }));
    await expect(buscarLivroPorIsbn("9788535914849")).rejects.toThrow(/conectar/);
  });

  it("rejeita formato inesperado", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ foo: 1 }) }) as unknown as Response),
    );
    await expect(buscarLivroPorIsbn("9788535914849")).rejects.toBeInstanceOf(ApiError);
  });

  it("normaliza listas ausentes", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ isbn: "1", title: "X" }) }) as unknown as Response),
    );
    const livro = await buscarLivroPorIsbn("9788535914849");
    expect(livro.authors).toEqual([]);
    expect(livro.subjects).toEqual([]);
  });
});
