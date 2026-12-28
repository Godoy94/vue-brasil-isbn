# Consultor de livros por ISBN

Consultor de livros por **ISBN-10/ISBN-13** construído com **Vue 3.5.48** (`<script setup lang="ts">`, Composition API + composables) e **TypeScript**, consumindo a **BrasilAPI ISBN** (base da Câmara Brasileira do Livro, com CORS liberado e sem chave de API).

![Preview](docs/screenshot.png)

## Funcionalidades

- **Busca por código ISBN** com ou sem hífens, validando localmente o tamanho e o **dígito verificador** do ISBN-10 e do ISBN-13 antes de chamar a API.
- **Conversão de ISBN-10 para ISBN-13** exibida quando o código digitado tem 10 dígitos.
- **Vitrine de ISBNs brasileiros pré-testados** (1984, A revolução dos bichos, Akira, Dom Casmurro, Código limpo e um exemplo em ISBN-10), todos verificados ao vivo na BrasilAPI.
- **Ficha bibliográfica completa**: título e subtítulo, autores, editora, ano, páginas, dimensões, local, preço de capa, formato (impresso/digital), fonte, assuntos sem duplicatas, sinopse e capa quando disponível (com capa ilustrativa de reserva).
- **Indicador de completude** da ficha (quantos dos 8 campos principais vieram preenchidos).
- **Estante pessoal** salva no `localStorage`, com status **Quero ler / Lendo / Lido**, filtro por status, busca na estante, remoção individual e limpeza.
- **Consultas recentes** da sessão para voltar rapidamente a um ISBN.
- **Estados de carregamento, erro com nova tentativa e estado vazio**, incluindo mensagem amigável quando o ISBN não é encontrado (a BrasilAPI responde 400 ou 404).
- Layout responsivo com tema escuro e interface em português (pt-BR).

## API utilizada

- `GET https://brasilapi.com.br/api/isbn/v1/{isbn}`

## Stack

- **Vue 3.5.48** (Composition API + `<script setup lang="ts">` + composables)
- **TypeScript 6** (modo estrito + `vue-tsc`)
- **Vite 8** + `@vitejs/plugin-vue`
- **Vitest 5** + `@vue/test-utils` + jsdom (testes com `fetch` mockado, sem rede)
- **ESLint** + `eslint-plugin-vue` + `typescript-eslint`
- **GitHub Actions** (CI em Node 22: lint, testes e build)

## Estrutura de pastas

```text
src/
├── components/ (LivroFicha, EstantePessoal, StatePanel)
├── composables/ (useLocalStorage)
├── services/ (isbnApi, http)
├── types/ (livro)
├── utils/ (isbn: validação, conversão, formatação e estante)
├── test/ (fixtures)
├── config.ts (ISBN inicial, exemplos e chave do localStorage)
├── App.vue
├── main.ts
└── style.css
```

## Como rodar

```bash
npm install
npm run dev      # servidor de desenvolvimento
npm run lint     # ESLint
npm test         # testes unitários e de componente
npm run build    # checagem de tipos + build de produção
npm run preview  # pré-visualiza o build
```

Nenhuma chave de API é necessária.
