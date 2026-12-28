import type { ExemploIsbn } from "./types/livro";

export const CHAVE_ESTANTE = "vue-brasil-isbn:estante";

/** ISBN consultado automaticamente ao abrir a página. */
export const ISBN_INICIAL = "9788535914849";

/** ISBNs brasileiros pré-testados ao vivo na BrasilAPI (todos retornaram HTTP 200). */
export const EXEMPLOS: ExemploIsbn[] = [
  { isbn: "9788535914849", rotulo: "1984" },
  { isbn: "9788535909555", rotulo: "A revolução dos bichos" },
  { isbn: "9788545702870", rotulo: "Akira" },
  { isbn: "9788594318602", rotulo: "Dom Casmurro" },
  { isbn: "9788576082675", rotulo: "Código limpo" },
  { isbn: "8535914846", rotulo: "1984 (ISBN-10)" },
];
