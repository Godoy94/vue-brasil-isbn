<script setup lang="ts">
import { computed, ref } from "vue";
import type { ItemEstante, StatusLeitura } from "../types/livro";
import { ROTULOS_STATUS, contarPorStatus, filtrarEstante, formatarAutores, formatarIsbn } from "../utils/isbn";

const props = defineProps<{ estante: ItemEstante[] }>();

const emit = defineEmits<{
  abrir: [isbn: string];
  remover: [isbn: string];
  status: [isbn: string, status: StatusLeitura];
  limpar: [];
}>();

const termo = ref("");
const filtro = ref<StatusLeitura | "todos">("todos");
const statusOpcoes = Object.entries(ROTULOS_STATUS) as [StatusLeitura, string][];
const contagem = computed(() => contarPorStatus(props.estante));
const visiveis = computed(() => filtrarEstante(props.estante, termo.value, filtro.value));

function aoMudarStatus(isbn: string, evento: Event) {
  emit("status", isbn, (evento.target as HTMLSelectElement).value as StatusLeitura);
}
</script>

<template>
  <aside class="painel estante" aria-label="Estante pessoal" data-test="estante">
    <div class="estante-topo">
      <h2>📚 Minha estante <span class="selo" data-test="estante-total">{{ estante.length }}</span></h2>
      <button v-if="estante.length" type="button" class="btn-icone" data-test="limpar-estante" @click="emit('limpar')">
        Limpar
      </button>
    </div>
    <p class="meta">Salva neste navegador (localStorage).</p>

    <div v-if="estante.length" class="chips estante-filtros" role="group" aria-label="Filtrar estante por status">
      <button type="button" class="chip" :class="{ ativo: filtro === 'todos' }" @click="filtro = 'todos'">
        Todos ({{ estante.length }})
      </button>
      <button
        v-for="[valor, rotulo] in statusOpcoes"
        :key="valor"
        type="button"
        class="chip"
        :class="{ ativo: filtro === valor }"
        :data-test="`filtro-${valor}`"
        @click="filtro = valor"
      >
        {{ rotulo }} ({{ contagem[valor] }})
      </button>
    </div>

    <label v-if="estante.length > 2" class="campo campo-busca">
      <span class="sr-only">Buscar na estante</span>
      <input v-model="termo" type="search" placeholder="Buscar na estante" data-test="busca-estante" />
    </label>

    <p v-if="!estante.length" class="vazio-estante muted" data-test="estante-vazia">
      Sua estante está vazia. Consulte um ISBN e clique em “Adicionar à estante”.
    </p>
    <p v-else-if="!visiveis.length" class="muted">Nenhum livro da estante corresponde ao filtro.</p>

    <ul v-else class="lista">
      <li v-for="item in visiveis" :key="item.isbn" class="lista-item item-estante" data-test="item-estante">
        <div class="crescer">
          <button type="button" class="link-botao" @click="emit('abrir', item.isbn)">{{ item.titulo }}</button>
          <span class="meta">{{ formatarAutores(item.autores) }}</span>
          <span class="meta mono">{{ formatarIsbn(item.isbn) }}</span>
          <select
            class="status-select"
            :value="item.status"
            :aria-label="`Status de ${item.titulo}`"
            @change="aoMudarStatus(item.isbn, $event)"
          >
            <option v-for="[valor, rotulo] in statusOpcoes" :key="valor" :value="valor">{{ rotulo }}</option>
          </select>
        </div>
        <button
          type="button"
          class="btn-icone"
          :aria-label="`Remover ${item.titulo} da estante`"
          @click="emit('remover', item.isbn)"
        >
          ✕
        </button>
      </li>
    </ul>
  </aside>
</template>
