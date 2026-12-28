<script setup lang="ts">
import { computed } from "vue";
import type { ItemEstante, Livro, StatusLeitura } from "../types/livro";
import {
  ROTULOS_STATUS,
  assuntosUnicos,
  completudeFicha,
  formatarAutores,
  formatarDimensoes,
  formatarFormato,
  formatarIsbn,
  formatarPreco,
  tituloCompleto,
} from "../utils/isbn";

const props = defineProps<{
  livro: Livro;
  itemEstante: ItemEstante | null;
}>();

const emit = defineEmits<{
  adicionar: [status: StatusLeitura];
  remover: [];
  status: [status: StatusLeitura];
}>();

const assuntos = computed(() => assuntosUnicos(props.livro.subjects));
const completude = computed(() => completudeFicha(props.livro));
const capaFalhou = defineModel<boolean>("capaFalhou", { default: false });
const statusOpcoes = Object.entries(ROTULOS_STATUS) as [StatusLeitura, string][];

function aoMudarStatus(evento: Event) {
  emit("status", (evento.target as HTMLSelectElement).value as StatusLeitura);
}
</script>

<template>
  <article class="painel ficha-livro" data-test="ficha-livro">
    <div class="ficha-topo">
      <div class="capa" aria-hidden="true">
        <img
          v-if="livro.cover_url && !capaFalhou"
          :src="livro.cover_url"
          :alt="`Capa de ${livro.title}`"
          @error="capaFalhou = true"
        />
        <div v-else class="capa-vazia">
          <span class="capa-emoji">📖</span>
          <span class="capa-titulo">{{ livro.title }}</span>
          <span class="capa-editora">{{ livro.publisher ?? "" }}</span>
        </div>
      </div>
      <div class="ficha-cabecalho">
        <div class="chips">
          <span class="selo azul">{{ formatarFormato(livro.format) }}</span>
          <span v-if="livro.provider" class="selo">Fonte: {{ livro.provider.toUpperCase() }}</span>
          <span class="selo" data-test="completude">{{ completude }}/8 campos preenchidos</span>
        </div>
        <h2 class="titulo-livro" data-test="titulo-livro">{{ tituloCompleto(livro) }}</h2>
        <p class="autores" data-test="autores">{{ formatarAutores(livro.authors) }}</p>
        <p class="mono isbn-destaque" data-test="isbn-formatado">ISBN {{ formatarIsbn(livro.isbn) }}</p>

        <div class="acoes-estante">
          <template v-if="!itemEstante">
            <button type="button" class="btn btn-primary" data-test="add-estante" @click="emit('adicionar', 'quero')">
              ＋ Adicionar à estante
            </button>
          </template>
          <template v-else>
            <label class="campo campo-status">
              <span>Na sua estante como</span>
              <select :value="itemEstante.status" data-test="status-atual" @change="aoMudarStatus">
                <option v-for="[valor, rotulo] in statusOpcoes" :key="valor" :value="valor">{{ rotulo }}</option>
              </select>
            </label>
            <button type="button" class="btn" data-test="remover-estante" @click="emit('remover')">Remover da estante</button>
          </template>
        </div>
      </div>
    </div>

    <dl class="ficha dados-livro">
      <div>
        <dt>Editora</dt>
        <dd data-test="editora">{{ livro.publisher?.trim() || "Não informado" }}</dd>
      </div>
      <div>
        <dt>Ano</dt>
        <dd data-test="ano">{{ livro.year ?? "Não informado" }}</dd>
      </div>
      <div>
        <dt>Páginas</dt>
        <dd data-test="paginas">{{ livro.page_count ? livro.page_count : "Não informado" }}</dd>
      </div>
      <div>
        <dt>Dimensões</dt>
        <dd data-test="dimensoes">{{ formatarDimensoes(livro.dimensions) }}</dd>
      </div>
      <div>
        <dt>Local</dt>
        <dd>{{ livro.location ?? "Não informado" }}</dd>
      </div>
      <div>
        <dt>Preço de capa</dt>
        <dd>{{ formatarPreco(livro.retail_price) }}</dd>
      </div>
    </dl>

    <section class="bloco">
      <h3>Assuntos</h3>
      <ul v-if="assuntos.length" class="tags" data-test="assuntos">
        <li v-for="a in assuntos" :key="a" class="tag">{{ a }}</li>
      </ul>
      <p v-else class="muted">Assuntos não informados.</p>
    </section>

    <section class="bloco">
      <h3>Sinopse</h3>
      <p v-if="livro.synopsis" class="sinopse" data-test="sinopse">{{ livro.synopsis }}</p>
      <p v-else class="muted">Sinopse não disponível para esta edição.</p>
    </section>
  </article>
</template>
