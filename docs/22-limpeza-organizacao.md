# Etapa 22 — Limpeza e organização do Bézier Lab

## Escopo e estado inicial

Auditoria iniciada na branch `design/academic-edition`. Antes das alterações, o Git já continha as mudanças locais da Academic Edition e a pasta `apresentacao/` não rastreada. Todo esse trabalho foi preservado; `apresentacao/referencia/Apresentacao_Curvas_de_Bezier.html` continua intacto.

A estrutura anterior incluía quatro assets sem referências (`hero.png`, os SVGs de React e Vite e um sprite de ícones genérico) e arquivos de produção de vídeo em `apresentacao/video/` e `apresentacao/scripts/`. O README da pasta de apresentação ainda descrevia roteiro, gravação e saída MP4 como pendências.

## Arquivos removidos

Cada item foi conferido com busca de referências no repositório (incluindo arquivos ocultos, exceto `.git`, `node_modules` e `dist`). Os assets públicos não aparecem em `index.html`, no código, no workflow de Pages nem na apresentação de referência.

| Arquivo removido | Tamanho | Motivo e impacto |
| --- | ---: | --- |
| `apresentacao/video/roteiro-video.md` | 5.239 B | Roteiro da produção de vídeo cancelada; não é usado pelo seminário nem pela aplicação. |
| `apresentacao/video/legendas.srt` | 2.074 B | Legendas da mesma produção cancelada; sem consumidores após remover o roteiro/script. |
| `apresentacao/scripts/finalizar-video.sh` | 1.921 B | Script exclusivamente para montar o MP4 cancelado; dependia das legendas removidas. |
| `src/assets/hero.png` | 13.057 B | Ilustração genérica sem referência; não representa conteúdo usado pela interface. |
| `src/assets/react.svg` | 4.126 B | Asset padrão do React/Vite sem import ou referência. |
| `src/assets/vite.svg` | 8.709 B | Asset padrão do Vite sem import ou referência. |
| `public/icons.svg` | 5.031 B | Sprite genérico de ícones sociais/documentação, sem referências no app, HTML, workflow ou materiais preservados. |

**Total removido: 7 arquivos, 40.157 bytes (aprox. 39,2 KiB).** Os diretórios vazios `apresentacao/video/` e `apresentacao/scripts/`, resultantes dessas exclusões, também foram removidos. Nenhuma dependência foi removida.

## Auditoria de código e dependências

- Os oito componentes de `src/components/` continuam importados por `src/App.tsx`.
- ESLint e as opções `noUnusedLocals`/`noUnusedParameters` do TypeScript verificam imports e símbolos locais não utilizados; lint e build passaram.
- Os exports de matemática foram preservados por sua finalidade didática, mesmo quando não são chamados diretamente pela interface. Nenhum arquivo de `src/mathematics/` foi modificado.
- Não foram encontrados imports sem uso, componentes órfãos ou código morto comprovado que justificasse outras exclusões. Nenhum comentário matemático foi removido.
- As dependências de runtime são utilizadas pela interface; as ferramentas de desenvolvimento têm uso nos scripts, configurações de build, lint, tipos e testes. `package.json` e `package-lock.json` permaneceram inalterados.
- Não foram encontrados arquivos duplicados. `src/App.css` e `src/index.css` continuam com escopos distintos: estilos da interface e tokens/base global, respectivamente.

## Organização resultante

```text
.
├── .github/workflows/deploy.yml
├── apresentacao/
│   ├── README.md
│   └── referencia/Apresentacao_Curvas_de_Bezier.html
├── docs/                 # documentação 03–17 e etapas 21–22
├── public/favicon.svg
├── src/
│   ├── App.tsx, App.css, index.css, main.tsx
│   ├── assets/fonts/     # Bitter, DM Sans, Crimson Text e licenças
│   ├── components/       # oito componentes usados pela aplicação
│   ├── graphics/         # canvas, interação, exportação e testes
│   ├── mathematics/     # algoritmos preservados e testes
│   └── types/
├── package.json / package-lock.json
├── README.md / CHANGELOG.md / LICENSE
├── eslint.config.js / vite.config.ts / vitest.config.ts
└── tsconfig*.json
```

Os diretórios vazios preexistentes `src/animations/` e `tests/` foram mantidos: não contêm arquivos e não são necessários para a execução atual, mas não há evidência de que foram criados pela produção cancelada. Podem ser removidos em uma etapa futura se forem apenas espaços reservados.

## Ajustes de documentação e arquivos gerados

`apresentacao/README.md` agora identifica apenas a apresentação acadêmica preservada e registra o cancelamento do vídeo como decisão concluída, sem atividade pendente. `docs/21-reformulacao-visual.md` não aponta mais para o roteiro excluído. `docs/16-validacao-final.md` mantém o histórico da auditoria original e registra a remoção posterior dos assets. O índice `docs/README.md` inclui as etapas 21 e 22.

`.gitignore` também cobre caches Vite, cache genérico, cobertura, arquivos TypeScript `.tsbuildinfo`, cache ESLint e saídas Playwright/testes. `node_modules/` e `dist/` continuam ignorados e foram preservados no disco, conforme solicitado.

## Validação

- `npm run lint`: aprovado.
- `npm test`: 14 arquivos, **97 testes aprovados**.
- `npm run build`: aprovado; o artefato mantém referências `/bezier-lab/assets/...` e `/bezier-lab/favicon.svg`, compatíveis com o `base` existente para GitHub Pages.
- `npm audit`: `found 0 vulnerabilities`.
- `git diff --check`: aprovado.
- Aplicação local: o endereço `/bezier-lab/` respondeu HTTP 200 após a limpeza. A aplicação não foi exercitada por automação de navegador nesta etapa.

## Preservação e impacto no Git

README principal, CHANGELOG, LICENSE, documentação acadêmica, apresentação HTML, fontes e avisos de licença, testes, algoritmos, `.github/workflows/deploy.yml`, configurações ESLint/TypeScript/Vite/Vitest, `package.json`, `package-lock.json`, `node_modules/`, `dist/`, tag e release `v1.0.0` foram preservados. Nenhuma dependência foi removida. Não houve commit, push ou publicação.

O estado final permanece na branch `design/academic-edition`, com as alterações locais da Academic Edition mais as alterações e exclusões documentadas nesta etapa. A pasta `apresentacao/` continua sendo material local não rastreado no Git.
