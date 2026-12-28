<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import EstantePessoal from "./components/EstantePessoal.vue";
import LivroFicha from "./components/LivroFicha.vue";
import StatePanel from "./components/StatePanel.vue";
import { useLocalStorage } from "./composables/useLocalStorage";
import { CHAVE_ESTANTE, EXEMPLOS, ISBN_INICIAL } from "./config";
import { mensagemDeErro } from "./services/http";
import { buscarLivroPorIsbn } from "./services/isbnApi";
import type { ItemEstante, Livro, StatusLeitura } from "./types/livro";
import {
  adicionarNaEstante,
  alterarStatus,
  contarPorStatus,
  criarItemEstante,
  isbn10ParaIsbn13,
  limparIsbn,
  removerDaEstante,
  validarIsbn,
} from "./utils/isbn";

const entrada = ref(ISBN_INICIAL);
const livro = ref<Livro | null>(null);
const carregando = ref(false);
const erro = ref<string | null>(null);
const erroValidacao = ref<string | null>(null);
const ultimoIsbn = ref<string | null>(null);
const historico = ref<string[]>([]);

const estante = useLocalStorage<ItemEstante[]>(CHAVE_ESTANTE, []);

const validacaoAtual = computed(() => validarIsbn(entrada.value));
const itemAtual = computed(() =>
  livro.value ? (estante.value.find((i) => i.isbn === livro.value?.isbn) ?? null) : null,
);
const contagem = computed(() => contarPorStatus(estante.value));

let controlador: AbortController | null = null;

async function consultar(valor: string) {
  const validacao = validarIsbn(valor);
  entrada.value = valor;
  if (!validacao.valido) {
    erroValidacao.value = validacao.erro;
    return;
  }
  erroValidacao.value = null;
  controlador?.abort();
  controlador = new AbortController();
  const signal = controlador.signal;
  carregando.value = true;
  erro.value = null;
  ultimoIsbn.value = validacao.isbn;
  try {
    const resultado = await buscarLivroPorIsbn(validacao.isbn, signal);
    livro.value = resultado;
    historico.value = [validacao.isbn, ...historico.value.filter((i) => i !== validacao.isbn)].slice(0, 6);
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") return;
    erro.value = mensagemDeErro(err);
    livro.value = null;
  } finally {
    if (!signal.aborted) carregando.value = false;
  }
}

function enviar() {
  consultar(entrada.value);
}

function tentarNovamente() {
  if (ultimoIsbn.value) consultar(ultimoIsbn.value);
}

function adicionar(status: StatusLeitura) {
  if (!livro.value) return;
  estante.value = adicionarNaEstante(estante.value, criarItemEstante(livro.value, status));
}

function removerAtual() {
  if (!livro.value) return;
  estante.value = removerDaEstante(estante.value, livro.value.isbn);
}

function mudarStatusAtual(status: StatusLeitura) {
  if (!livro.value) return;
  estante.value = alterarStatus(estante.value, livro.value.isbn, status);
}

function mudarStatus(isbn: string, status: StatusLeitura) {
  estante.value = alterarStatus(estante.value, isbn, status);
}

function remover(isbn: string) {
  estante.value = removerDaEstante(estante.value, isbn);
}

function limparEstante() {
  estante.value = [];
}

const isbn13Convertido = computed(() => {
  const v = validacaoAtual.value;
  return v.valido && v.tipo === "ISBN-10" ? isbn10ParaIsbn13(v.isbn) : null;
});

const exemploAtivo = computed(() => limparIsbn(entrada.value));

onMounted(() => consultar(ISBN_INICIAL));
</script>

<template>
  <div class="app">
    <header class="hero">
      <div>
        <p class="eyebrow">📚 BrasilAPI · ISBN</p>
        <h1>Consultor de livros por ISBN</h1>
        <p class="subtitulo">
          Consulte fichas bibliográficas de livros pelo ISBN-10 ou ISBN-13 com dados da BrasilAPI (base da Câmara
          Brasileira do Livro) e monte sua estante pessoal.
        </p>
      </div>
      <dl class="hero-stats" aria-label="Resumo da estante">
        <div>
          <dt>Na estante</dt>
          <dd data-test="stat-estante">{{ estante.length }}</dd>
        </div>
        <div>
          <dt>Lendo</dt>
          <dd data-test="stat-lendo">{{ contagem.lendo }}</dd>
        </div>
        <div>
          <dt>Lidos</dt>
          <dd data-test="stat-lido">{{ contagem.lido }}</dd>
        </div>
      </dl>
    </header>

    <form class="barra busca-isbn" novalidate @submit.prevent="enviar">
      <label class="campo campo-busca">
        <span>Código ISBN (10 ou 13 dígitos, com ou sem hífens)</span>
        <input
          v-model="entrada"
          type="text"
          inputmode="numeric"
          autocomplete="off"
          placeholder="Ex.: 978-85-359-1484-9"
          data-test="input-isbn"
          :aria-invalid="erroValidacao ? 'true' : 'false'"
        />
      </label>
      <button type="submit" class="btn btn-primary" data-test="btn-consultar" :disabled="carregando">Consultar</button>
      <p v-if="validacaoAtual.valido" class="meta" data-test="tipo-isbn">
        {{ validacaoAtual.tipo }} válido<span v-if="isbn13Convertido"> · equivale ao ISBN-13 {{ isbn13Convertido }}</span>
      </p>
      <p v-if="erroValidacao" class="erro-inline" role="alert" data-test="erro-validacao">{{ erroValidacao }}</p>
    </form>

    <div class="barra chips" aria-label="ISBNs de exemplo">
      <span class="rotulo">Exemplos pré-testados:</span>
      <button
        v-for="ex in EXEMPLOS"
        :key="ex.isbn"
        type="button"
        class="chip"
        :class="{ ativo: exemploAtivo === ex.isbn }"
        data-test="exemplo"
        @click="consultar(ex.isbn)"
      >
        {{ ex.rotulo }}
      </button>
    </div>

    <div class="layout">
      <main class="pilha">
        <StatePanel v-if="carregando" kind="loading" message="Consultando a BrasilAPI..." />
        <StatePanel
          v-else-if="erro"
          kind="error"
          :message="erro"
          @retry="tentarNovamente"
        />
        <LivroFicha
          v-else-if="livro"
          :livro="livro"
          :item-estante="itemAtual"
          @adicionar="adicionar"
          @remover="removerAtual"
          @status="mudarStatusAtual"
        />
        <StatePanel v-else kind="empty" icon="📚" message="Digite um ISBN ou escolha um exemplo para ver a ficha do livro." />

        <section v-if="historico.length > 1" class="painel" aria-label="Consultas recentes">
          <h3>Consultas recentes nesta sessão</h3>
          <div class="chips">
            <button
              v-for="isbn in historico"
              :key="isbn"
              type="button"
              class="chip mono"
              data-test="recente"
              @click="consultar(isbn)"
            >
              {{ isbn }}
            </button>
          </div>
        </section>
      </main>

      <EstantePessoal
        :estante="estante"
        @abrir="consultar"
        @remover="remover"
        @status="mudarStatus"
        @limpar="limparEstante"
      />
    </div>

    <footer class="rodape">
      Dados: <a href="https://brasilapi.com.br/docs#tag/ISBN" target="_blank" rel="noopener">BrasilAPI · ISBN</a> ·
      Projeto de portfólio em Vue 3.5 + TypeScript.
    </footer>
  </div>
</template>
