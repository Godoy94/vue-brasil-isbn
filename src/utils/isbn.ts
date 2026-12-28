import type { ItemEstante, Livro, StatusLeitura } from "../types/livro";

/** Remove hífens, espaços e normaliza o dígito verificador X do ISBN-10. */
export function limparIsbn(valor: string): string {
  return valor.replace(/[\s\-.]/g, "").toUpperCase();
}

export function validarIsbn10(isbn: string): boolean {
  if (!/^\d{9}[\dX]$/.test(isbn)) return false;
  let soma = 0;
  for (let i = 0; i < 10; i += 1) {
    const c = isbn[i];
    const digito = c === "X" ? 10 : Number(c);
    soma += digito * (10 - i);
  }
  return soma % 11 === 0;
}

export function validarIsbn13(isbn: string): boolean {
  if (!/^\d{13}$/.test(isbn)) return false;
  let soma = 0;
  for (let i = 0; i < 13; i += 1) {
    soma += Number(isbn[i]) * (i % 2 === 0 ? 1 : 3);
  }
  return soma % 10 === 0;
}

export type TipoIsbn = "ISBN-10" | "ISBN-13";

export interface ResultadoValidacao {
  valido: boolean;
  isbn: string;
  tipo: TipoIsbn | null;
  erro: string | null;
}

export function validarIsbn(valor: string): ResultadoValidacao {
  const isbn = limparIsbn(valor);
  if (!isbn) return { valido: false, isbn, tipo: null, erro: "Digite um código ISBN." };
  if (!/^[\dX]+$/.test(isbn)) {
    return { valido: false, isbn, tipo: null, erro: "O ISBN deve conter apenas números (e X no ISBN-10)." };
  }
  if (isbn.length === 10) {
    return validarIsbn10(isbn)
      ? { valido: true, isbn, tipo: "ISBN-10", erro: null }
      : { valido: false, isbn, tipo: "ISBN-10", erro: "Dígito verificador do ISBN-10 inválido." };
  }
  if (isbn.length === 13) {
    return validarIsbn13(isbn)
      ? { valido: true, isbn, tipo: "ISBN-13", erro: null }
      : { valido: false, isbn, tipo: "ISBN-13", erro: "Dígito verificador do ISBN-13 inválido." };
  }
  return {
    valido: false,
    isbn,
    tipo: null,
    erro: `O ISBN deve ter 10 ou 13 caracteres (você digitou ${isbn.length}).`,
  };
}

/** Converte um ISBN-10 válido em ISBN-13 (prefixo 978). */
export function isbn10ParaIsbn13(isbn10: string): string | null {
  const limpo = limparIsbn(isbn10);
  if (!validarIsbn10(limpo)) return null;
  const base = `978${limpo.slice(0, 9)}`;
  let soma = 0;
  for (let i = 0; i < 12; i += 1) soma += Number(base[i]) * (i % 2 === 0 ? 1 : 3);
  const dv = (10 - (soma % 10)) % 10;
  return `${base}${dv}`;
}

/** Formata ISBN-13 como 978-85-359-1484-9 (agrupamento aproximado para o prefixo brasileiro 978-85). */
export function formatarIsbn(isbn: string): string {
  const limpo = limparIsbn(isbn);
  if (limpo.length === 13 && limpo.startsWith("97885")) {
    return `${limpo.slice(0, 3)}-${limpo.slice(3, 5)}-${limpo.slice(5, 8)}-${limpo.slice(8, 12)}-${limpo.slice(12)}`;
  }
  if (limpo.length === 13) return `${limpo.slice(0, 3)}-${limpo.slice(3)}`;
  if (limpo.length === 10) return `${limpo.slice(0, 9)}-${limpo.slice(9)}`;
  return limpo;
}

export function formatarFormato(formato: string | null): string {
  if (!formato) return "Não informado";
  const mapa: Record<string, string> = { PHYSICAL: "Impresso", DIGITAL: "Digital" };
  return mapa[formato.toUpperCase()] ?? formato;
}

export function formatarDimensoes(dim: Livro["dimensions"]): string {
  if (!dim || (dim.width == null && dim.height == null)) return "Não informado";
  const unidade = dim.unit === "CENTIMETER" ? "cm" : (dim.unit ?? "").toLowerCase();
  const fmt = (n: number | null) =>
    n == null ? "?" : new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(n);
  return `${fmt(dim.width)} × ${fmt(dim.height)} ${unidade}`.trim();
}

export function formatarPreco(preco: number | null): string {
  if (preco == null || !Number.isFinite(preco)) return "Não informado";
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(preco);
}

export function formatarAutores(autores: string[] | null | undefined): string {
  if (!autores || autores.length === 0) return "Autoria não informada";
  return autores.join(", ");
}

/** Remove assuntos repetidos (ignorando maiúsculas) preservando a ordem. */
export function assuntosUnicos(assuntos: string[] | null | undefined): string[] {
  const vistos = new Set<string>();
  const saida: string[] = [];
  for (const a of assuntos ?? []) {
    const chave = a.trim().toLocaleLowerCase("pt-BR");
    if (!chave || vistos.has(chave)) continue;
    vistos.add(chave);
    saida.push(a.trim());
  }
  return saida;
}

export function tituloCompleto(livro: Pick<Livro, "title" | "subtitle">): string {
  return livro.subtitle ? `${livro.title}: ${livro.subtitle}` : livro.title;
}

export const ROTULOS_STATUS: Record<StatusLeitura, string> = {
  quero: "Quero ler",
  lendo: "Lendo",
  lido: "Lido",
};

export function criarItemEstante(livro: Livro, status: StatusLeitura = "quero", agora = new Date()): ItemEstante {
  return {
    isbn: livro.isbn,
    titulo: tituloCompleto(livro),
    autores: livro.authors ?? [],
    editora: livro.publisher,
    ano: livro.year,
    status,
    adicionadoEm: agora.toISOString(),
  };
}

export function adicionarNaEstante(estante: ItemEstante[], item: ItemEstante): ItemEstante[] {
  if (estante.some((i) => i.isbn === item.isbn)) return estante;
  return [item, ...estante];
}

export function removerDaEstante(estante: ItemEstante[], isbn: string): ItemEstante[] {
  return estante.filter((i) => i.isbn !== isbn);
}

export function alterarStatus(estante: ItemEstante[], isbn: string, status: StatusLeitura): ItemEstante[] {
  return estante.map((i) => (i.isbn === isbn ? { ...i, status } : i));
}

export function contarPorStatus(estante: ItemEstante[]): Record<StatusLeitura, number> {
  const contagem: Record<StatusLeitura, number> = { quero: 0, lendo: 0, lido: 0 };
  for (const item of estante) {
    if (item.status in contagem) contagem[item.status] += 1;
  }
  return contagem;
}

export function filtrarEstante(
  estante: ItemEstante[],
  termo: string,
  status: StatusLeitura | "todos",
): ItemEstante[] {
  const t = termo.trim().toLocaleLowerCase("pt-BR");
  return estante.filter((item) => {
    if (status !== "todos" && item.status !== status) return false;
    if (!t) return true;
    return [item.titulo, item.isbn, item.editora ?? "", ...item.autores]
      .join(" ")
      .toLocaleLowerCase("pt-BR")
      .includes(t);
  });
}

/** Quantidade de campos bibliográficos preenchidos (0 a 8), útil para indicar a completude da ficha. */
export function completudeFicha(livro: Livro): number {
  const campos = [
    livro.authors?.length,
    livro.publisher,
    livro.year,
    livro.page_count,
    livro.dimensions,
    livro.subjects?.length,
    livro.synopsis,
    livro.location,
  ];
  return campos.filter((c) => Boolean(c)).length;
}
