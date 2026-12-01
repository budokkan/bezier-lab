# Bézier Lab — Academic Edition

**v1.1.1 — SVG Export Fix** · [Aplicação no GitHub Pages](https://budokkan.github.io/bezier-lab/) · [Repositório](https://github.com/budokkan/bezier-lab)

![Deploy to GitHub Pages](https://github.com/budokkan/bezier-lab/actions/workflows/deploy.yml/badge.svg?branch=main)
![Licença MIT](https://img.shields.io/github/license/budokkan/bezier-lab)
![Versão](https://img.shields.io/github/v/release/budokkan/bezier-lab?label=vers%C3%A3o)

Laboratório interativo de álgebra linear e computação gráfica. A aplicação torna visíveis as operações que constroem curvas de Bézier e conecta fórmulas, geometria e implementação em React, TypeScript, Vite e Canvas 2D.

## Academic Edition

A identidade visual editorial usa fundo quadriculado, painéis claros, azul petróleo e dourado ocre. A tipografia combina Bitter nos títulos, DM Sans nos textos e Crimson Text em expressões matemáticas. As fontes WOFF2 são locais, acompanham seus avisos de licença SIL Open Font License e não dependem de serviços externos.

No desktop, a bancada organiza Canvas sticky e controles/resultados lado a lado, com aproximadamente 63% da largura dedicada ao Canvas. Abas compactas dão acesso a Fundamentos e Bernstein, De Casteljau e comparação, Representação matricial, Transformações geométricas, Animação e Exportação SVG. Os painéis mantêm seus valores ao alternar.

A navegação oferece semântica de abas e suporte de teclado: Tab, setas, Home e End. Controles têm rótulos associados e foco visível. No tablet o layout se adapta ao espaço disponível; no celular as colunas são empilhadas para evitar cortes e rolagem horizontal. Modo apresentação e tela cheia ajudam na exibição em projetores.

## Funcionalidades

- LERP e curvas de Bézier linear, quadrática e cúbica.
- Pesos de Bernstein e construção de De Casteljau.
- Avaliação matricial e comparação entre métodos.
- Transformações afins 2D em coordenadas homogêneas.
- Derivada, tangente, animação por parâmetro ou comprimento de arco aproximado.
- Canvas cartesiano interativo, com edição por mouse, toque, caneta ou teclado.
- Exportação SVG, modo apresentação e tela cheia.

Os algoritmos matemáticos são funções puras em `src/mathematics/`. O Canvas desenha amostras calculadas pelo projeto; não delega a avaliação a `quadraticCurveTo` ou `bezierCurveTo`.

## Instalação e execução

Requer Node.js `^20.19.0` ou `>=22.12.0` (Node 22 LTS recomendado) e npm.

```sh
git clone https://github.com/budokkan/bezier-lab.git
cd bezier-lab
npm ci
npm run dev
```

Para validar e abrir a versão de produção local:

```sh
npm run lint
npm test
npm run build
npm run preview
```

### Execução offline

Após instalar dependências com `npm ci` (ou com `node_modules/` existente), o servidor, os testes e o build não precisam de serviços de fontes ou recursos externos. As fontes estão no repositório e são incluídas localmente. Uma instalação offline em máquina nova requer cache npm previamente preenchido ou dependências já instaladas.

## Testes e publicação

O Vitest contém **101 testes em 14 arquivos** para vetores, matrizes, coordenadas, interpolação, Bernstein, curvas, derivadas, arco, transformações, exportação SVG e interação geométrica. O GitHub Actions executa lint, testes e build. O Vite gera os arquivos com a base `/bezier-lab/`, configurada para o GitHub Pages deste repositório.

Aplicação: [https://budokkan.github.io/bezier-lab/](https://budokkan.github.io/bezier-lab/) · Release: [v1.1.1 — SVG Export Fix](https://github.com/budokkan/bezier-lab/releases/tag/v1.1.1).

## Estrutura do projeto

- `src/mathematics/`: algoritmos matemáticos e testes correspondentes.
- `src/graphics/`: coordenadas, interação com ponteiro e exportação SVG.
- `src/components/`: Canvas, controles e painéis.
- `src/assets/fonts/`: fontes locais e licenças.
- `src/types/`: tipos geométricos e de configuração.
- `docs/`: documentação acadêmica, técnica e histórico de publicação.
- `.github/workflows/`: validação e deploy no GitHub Pages.

A apresentação HTML coletiva usada como referência visual é preservada somente na cópia local e excluída do versionamento/publicação.

## Documentação e licença

Consulte o [índice da documentação](docs/README.md), o [histórico de versões](CHANGELOG.md), o [registro da publicação v1.1.0](docs/25-publicacao-academic-edition.md) e a [correção/publicação v1.1.1](docs/30-correcao-exportacao-svg.md). Distribuído sob a [Licença MIT](LICENSE).
