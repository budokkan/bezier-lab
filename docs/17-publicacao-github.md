# 17 — Publicação no GitHub Pages

## Resultado da publicação

O responsável pelo projeto confirmou que a publicação no GitHub Pages foi bem-sucedida e está disponível em <https://budokkan.github.io/bezier-lab/>. A verificação remota realizada em 2026-11-29 confirmou a resposta HTTP 200 do site e o workflow abaixo concluído com sucesso. A release `v1.0.0` também foi publicada e aparece como latest.

Evidências remotas: [execução do GitHub Actions #46281322912](https://github.com/budokkan/bezier-lab/actions/runs/46281322912), disparada pelo push do commit `c0d1a0f051ef0f01dffb177c3e559faddcc317c3`; ambos os jobs, `Validate and build` e `Deploy to GitHub Pages`, concluíram com `success`. A [release v1.0.0](https://github.com/budokkan/bezier-lab/releases/tag/v1.0.0) está publicada, sem estado de rascunho ou pré-release, e foi confirmada como a release latest.

O Vite usa a base `/bezier-lab/`, necessária porque o site é servido sob o caminho do repositório. O Vite também aplica essa base aos caminhos absolutos de recursos do `index.html`, incluindo o favicon.

## Pipeline

O workflow [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml) inicia em pushes para `main` e também pode ser iniciado manualmente. O job de validação executa, em sequência:

1. Checkout do repositório.
2. Node.js 22 e cache npm.
3. `npm ci`.
4. `npm run lint`.
5. `npm test`.
6. `npm run build`.
7. Upload do diretório `dist` como artefato de Pages.

O job de deploy depende do job de validação (`needs: build`), então não inicia se lint, testes, build ou upload falharem. Mesmo em execução manual, o deploy fica limitado à referência `main`. As permissões padrão são vazias; o job de validação recebe apenas `contents: read`, enquanto o job de deploy recebe `pages: write` e `id-token: write`. A concorrência serializa as publicações de Pages sem cancelar uma publicação em andamento.

São usadas Actions oficiais com versões estáveis: `actions/checkout@v7`, `actions/setup-node@v7`, `actions/upload-pages-artifact@v5` e `actions/deploy-pages@v5`. Consulte os [releases do checkout](https://github.com/actions/checkout/releases), [setup-node](https://github.com/actions/setup-node/releases), [upload-pages-artifact](https://github.com/actions/upload-pages-artifact/releases) e [deploy-pages](https://github.com/actions/deploy-pages/releases) para atualizações.

## Configuração no GitHub

O workflow foi adicionado em `.github/workflows/deploy.yml` e está configurado para publicar a partir de `main`. Para confirmar o estado no GitHub, abra **Settings → Pages** e confira **Build and deployment → Source: GitHub Actions**. Em seguida, abra **Actions → Build and deploy to GitHub Pages** e confirme uma execução concluída com sucesso para o commit desejado.

Não é necessário criar uma branch `gh-pages` nem configurar um deploy por commit. A publicação usa o artefato de build produzido pelo workflow.

## Validação local e visual

```sh
npm ci
npm run lint
npm test
npm run build
npm run preview
```

Para uma conferência visual, abra a URL publicada em navegador e verifique carregamento inicial, navegação entre demonstrações, favicon e console/rede sem erros de recursos. A pasta `dist` é o artefato que o workflow publica.

## Decisões e limites

- Node 22 satisfaz os requisitos de engine declarados pelo Vite 8 e Vitest 4 usados pelo projeto.
- O nome do repositório (`bezier-lab`) define a base do site de projeto. Se o nome ou destino mudar, ajuste `base` em `vite.config.ts` e este documento.
- O workflow valida lint, testes e build; auditorias npm continuam disponíveis como comandos locais documentados no README.
- A URL do Pages, a execução indicada acima, o resultado de ambos os jobs e o estado latest da release foram conferidos pela API pública do GitHub em 2026-11-29.

## Ressalvas de homologação

As ressalvas registradas em [16 — Validação final](16-validacao-final.md) permanecem:

- O download de SVG não foi confirmado em navegador interativo; a sessão Firefox headless não persistiu o arquivo, e a transferência por Blob de controle também falhou naquele ambiente.
- A cópia de SVG para a área de transferência não foi exercitada em contexto HTTPS.
- Viewports entre 320 e 499 px não foram homologados. O teste configurado para 390 px foi limitado pelo Firefox headless a uma largura interna de 500 px.
- Animação prolongada, comportamento em segundo plano e consumo de recursos não tiveram teste de stress prolongado.
- Existem assets estáticos sem referência aparente, listados no relatório da etapa 16; sua remoção não fez parte desta publicação.

Esses itens não foram marcados como verificados pela publicação. Devem ser testados em navegador interativo e dispositivos/larguras reais caso façam parte dos critérios de homologação final.
