# Etapa 25 — Publicação da Academic Edition

## Auditoria pré-publicação

- Repositório: `budokkan/bezier-lab`, público e ativo; branch padrão `main`.
- Branch de trabalho: `design/academic-edition`.
- Início: `main` e `origin/main` apontavam para `9cbbb445f2ebb2613f45096ba52a9649bf990fff` (`docs: record confirmed Pages release status`). A tag e a release `v1.0.0` apontavam para a versão anterior e serão preservadas.
- A branch `design/academic-edition` ainda não estava publicada. O Git local não conseguiu resolver `github.com`; o conector GitHub confirmou o repositório, permissões e `main`.
- As alterações locais das etapas 21, 22, 23.1 e 23.3 foram mantidas. Os assets iniciais do Vite/React e os artefatos da produção de vídeo cancelada já removidos na etapa 22 permanecem removidos; nenhuma exclusão adicional de produto foi feita nesta etapa.
- Uma busca por formatos comuns de tokens e chaves privadas não encontrou correspondências nos arquivos do projeto. A apresentação coletiva HTML é mantida localmente e entrou no `.gitignore` por caminho exato, fora do commit e da publicação. As fontes WOFF2 e os avisos OFL permanecem incluídos.
- Comparação com `v1.0.0`: `src/mathematics/` contém os mesmos 22 arquivos e não apresenta diferenças.

## Conteúdo da versão 1.1.0

A edição documentada inclui a reformulação visual editorial, fontes locais, layout responsivo com Canvas sticky, abas acessíveis, refinamentos do Canvas e das matrizes, e limpeza documentada de arquivos obsoletos. Os algoritmos não foram alterados. `package.json`, `package-lock.json`, interface, README e changelog passam a identificar `1.1.0`.

## Validação local

| Verificação | Resultado |
| --- | --- |
| `npm run lint` | Aprovado, sem erros. |
| `npm test` | **97 testes aprovados em 14 arquivos.** |
| `npm run build` | Aprovado. `dist/index.html` usa `/bezier-lab/` nos assets e no favicon. |
| `npm audit` | Aprovado; zero vulnerabilidades conhecidas. A tentativa padrão falhou por DNS no sandbox; a repetição com rede autorizada concluiu. |
| `git diff --check` | Aprovado. |
| Matemática | `git diff v1.0.0 -- src/mathematics` sem diferenças; os 22 arquivos coincidem. |
| Fontes offline | Quatro arquivos WOFF2 e avisos SIL OFL preservados; os quatro arquivos estão incorporados em `dist/assets/`. |

O build gerado inclui a identificação `Bézier Lab — Academic Edition · v1.1.0`. Essas verificações locais não antecipam o resultado do workflow remoto nem confirmam por si sós a implantação.

## Limitações conhecidas

A inspeção visual anterior da etapa 23.3 não conseguiu gerar captura headless no Firefox local; dimensões 1920×1080, 1280×720 e zoom 100% não foram homologados por navegador. A aplicação local respondeu HTTP 200, o que não substitui inspeção visual. Limitações adicionais do ciclo de publicação serão registradas abaixo, sem declarar verificações não realizadas.

## Registro remoto

- Commit de release: será registrado após o commit e publicação da branch.
- Pull Request `design/academic-edition` → `main`: pendente.
- Merge e commit homologado em `main`: pendentes.
- GitHub Actions: workflow e jobs ainda não executados para `v1.1.0`.
- GitHub Pages: aguardando deploy e verificação de conteúdo/versão publicada.
- Release e tag anotada `v1.1.0`: pendentes; `v1.0.0` permanece inalterada.
- Estado final do Git: será registrado após a integração e publicação.
