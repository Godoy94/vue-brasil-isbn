import { vi } from "vitest";
import type { Livro } from "../types/livro";

export const livro1984: Livro = {
  isbn: "9788535914849",
  title: "1984",
  subtitle: null,
  authors: ["George Orwell", "Alexandre Hubner", "Heloisa Jahn"],
  publisher: "Companhia das Letras",
  synopsis: "Publicada originalmente em 1949, a distopia futurista 1984 é um dos romances mais influentes do século XX.",
  dimensions: { width: 13, height: 21, unit: "CENTIMETER" },
  year: 2009,
  format: "PHYSICAL",
  page_count: 416,
  subjects: ["Literatura", "Literatura"],
  location: "São Paulo, SP",
  retail_price: null,
  cover_url: null,
  provider: "cbl",
};

export const livroBichos: Livro = {
  ...livro1984,
  isbn: "9788535909555",
  title: "A revolução dos bichos",
  subtitle: "Um conto de fadas",
  authors: ["George Orwell", "Heitor Aquino Ferreira"],
  year: 2007,
  page_count: 152,
};

export const livroCodigoLimpo: Livro = {
  ...livro1984,
  isbn: "9788576082675",
  title: "CÓDIGO LIMPO",
  authors: [],
  publisher: "Alta Books",
  synopsis: null,
  dimensions: null,
  year: null,
  format: "DIGITAL",
  page_count: 0,
  subjects: [],
  location: null,
};

export const livrosPorIsbn: Record<string, Livro> = {
  "9788535914849": livro1984,
  "8535914846": livro1984,
  "9788535909555": livroBichos,
  "9788576082675": livroCodigoLimpo,
};

function resposta(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as unknown as Response;
}

export function mockBrasilApi(opcoes: { falhar?: boolean; rede?: boolean } = {}) {
  return vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    if (opcoes.rede) throw new TypeError("Failed to fetch");
    if (opcoes.falhar) return resposta({ message: "erro" }, 500);
    const isbn = decodeURIComponent(url.split("/isbn/v1/")[1] ?? "");
    const livro = livrosPorIsbn[isbn];
    if (!livro) return resposta({ message: "ISBN inválido", type: "bad_request" }, 400);
    return resposta(livro);
  });
}
