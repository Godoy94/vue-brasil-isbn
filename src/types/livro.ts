export interface Dimensoes {
  width: number | null;
  height: number | null;
  unit: string | null;
}

export interface Livro {
  isbn: string;
  title: string;
  subtitle: string | null;
  authors: string[];
  publisher: string | null;
  synopsis: string | null;
  dimensions: Dimensoes | null;
  year: number | null;
  format: string | null;
  page_count: number | null;
  subjects: string[];
  location: string | null;
  retail_price: number | null;
  cover_url: string | null;
  provider: string | null;
}

export type StatusLeitura = "quero" | "lendo" | "lido";

export interface ItemEstante {
  isbn: string;
  titulo: string;
  autores: string[];
  editora: string | null;
  ano: number | null;
  status: StatusLeitura;
  adicionadoEm: string;
}

export interface ExemploIsbn {
  isbn: string;
  rotulo: string;
}
