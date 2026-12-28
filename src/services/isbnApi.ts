import type { Livro } from "../types/livro";
import { ApiError, fetchJson } from "./http";

export const BRASILAPI_ISBN_BASE = "https://brasilapi.com.br/api/isbn/v1";

export async function buscarLivroPorIsbn(isbn: string, signal?: AbortSignal): Promise<Livro> {
  let dados: unknown;
  try {
    dados = await fetchJson(`${BRASILAPI_ISBN_BASE}/${encodeURIComponent(isbn)}`, "BrasilAPI", signal);
  } catch (err) {
    if (err instanceof ApiError && (err.status === 400 || err.status === 404)) {
      throw new ApiError(
        `Nenhum livro encontrado para o ISBN ${isbn} na BrasilAPI. Confira o código ou tente outro exemplo.`,
        err.status,
      );
    }
    throw err;
  }
  if (!dados || typeof dados !== "object" || typeof (dados as Livro).title !== "string") {
    throw new ApiError("A BrasilAPI devolveu uma ficha em formato inesperado.");
  }
  const livro = dados as Livro;
  return {
    ...livro,
    authors: Array.isArray(livro.authors) ? livro.authors : [],
    subjects: Array.isArray(livro.subjects) ? livro.subjects : [],
  };
}
