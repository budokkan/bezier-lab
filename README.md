# Bézier Lab

Laboratório acadêmico interativo de álgebra linear e computação gráfica. O projeto torna visíveis as operações que constroem curvas de Bézier, conectando fórmulas, geometria e implementação em uma aplicação React, TypeScript, Vite e Canvas 2D.

**Aplicação:** <https://budokkan.github.io/bezier-lab/> — **Repositório:** <https://github.com/budokkan/bezier-lab>

## Contexto acadêmico

O Bézier Lab foi desenvolvido como recurso didático para estudar coordenadas cartesianas, vetores, interpolação, polinômios de Bernstein, curvas de Bézier e transformações geométricas. Os painéis expõem valores intermediários e fórmulas para que o comportamento geométrico possa ser relacionado diretamente à álgebra.

## Funcionalidades

- LERP e curva de Bézier linear, quadrática e cúbica.
- Pesos de Bernstein, construção de De Casteljau e avaliação matricial.
- Transformações afins 2D em coordenadas homogêneas.
- Derivada, tangente, animação e comprimento de arco aproximado.
- Exportação SVG e modo de apresentação.
- Canvas cartesiano responsivo, com edição de coordenadas e controles por mouse, toque, caneta ou teclado.

## Arquitetura

- `src/mathematics/`: funções matemáticas puras para vetores, interpolação, curvas, matrizes e transformações.
- `src/graphics/`: conversão de coordenadas, geometria de interação e exportação SVG.
- `src/components/`: Canvas, controles e painéis da interface.
- `src/types/`: tipos geométricos e de configuração.
- `docs/`: material acadêmico, validação e instruções de publicação.

O Canvas usa as funções matemáticas do projeto para calcular os pontos desenhados; não delega a avaliação das curvas às primitivas `quadraticCurveTo` ou `bezierCurveTo`.

## Requisitos e instalação

Requer Node.js `^20.19.0` ou `>=22.12.0` (Node 22 LTS recomendado) e npm.

```sh
git clone https://github.com/budokkan/bezier-lab.git
cd bezier-lab
npm ci
npm run dev
```

O servidor local informa a URL para abrir no navegador. Para gerar e inspecionar a versão de produção localmente:

```sh
npm run build
npm run preview
```

## Testes e qualidade

```sh
npm run lint
npm test
npm run build
npm audit
npm audit --omit=dev
```

O Vitest cobre operações vetoriais e matriciais, conversões cartesianas, LERP, Bernstein, curvas, derivadas, arco, transformações, invariância afim, exportação SVG e interação geométrica. O workflow do GitHub Actions executa lint, testes e build antes de publicar.

## Documentação

Consulte o [índice da documentação](docs/README.md) para navegar por todas as etapas. A publicação é descrita em [GitHub Pages](docs/17-publicacao-github.md).

## Publicação

O site é compilado com a base `/bezier-lab/` e publicado no GitHub Pages por GitHub Actions a partir da branch `main`. Para habilitar, em **Settings → Pages → Build and deployment**, selecione **GitHub Actions** como origem. Os detalhes e a validação da publicação estão em [docs/17-publicacao-github.md](docs/17-publicacao-github.md).

## Licença

Distribuído sob a [Licença MIT](LICENSE).
