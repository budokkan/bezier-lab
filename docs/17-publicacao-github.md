# 17 — Publicação no GitHub Pages

## Endereço e origem

O site de projeto será publicado em <https://budokkan.github.io/bezier-lab/> a partir da branch `main` do repositório `budokkan/bezier-lab`. O Vite usa a base `/bezier-lab/`, necessária porque o site é servido sob o caminho do repositório. O Vite também aplica essa base aos caminhos absolutos de recursos do `index.html`, incluindo o favicon.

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

## Habilitar no GitHub

1. Abra **Settings → Pages** no repositório `budokkan/bezier-lab`.
2. Em **Build and deployment → Source**, selecione **GitHub Actions**.
3. Após o workflow estar no branch `main`, envie a alteração autorizada ou execute o workflow manualmente na branch `main`.
4. Acompanhe **Actions → Build and deploy to GitHub Pages**. O site só será considerado publicado depois que a execução real do workflow terminar com sucesso e o endereço estiver acessível.

Não é necessário criar uma branch `gh-pages` nem configurar um deploy por commit. A publicação usa o artefato de build produzido pelo workflow.

## Verificação local antes da publicação

```sh
npm ci
npm run lint
npm test
npm run build
npm run preview
```

Confirme no navegador que a aplicação carrega, que o favicon é solicitado sem erro e que os módulos/estilos servem sob o prefixo `/bezier-lab/`. A pasta `dist` é o artefato que o workflow publica.

## Decisões e limites

- Node 22 satisfaz os requisitos de engine declarados pelo Vite 8 e Vitest 4 usados pelo projeto.
- O nome do repositório (`bezier-lab`) define a base do site de projeto. Se o nome ou destino mudar, ajuste `base` em `vite.config.ts` e este documento.
- O workflow valida lint, testes e build; auditorias npm continuam disponíveis como comandos locais documentados no README.
- A preparação local do workflow não executa uma publicação remota. A configuração no GitHub e uma execução real na branch `main` ainda são necessárias para confirmar o deploy.
