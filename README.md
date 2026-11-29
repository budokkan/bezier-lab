# Bézier Lab

Laboratório interativo de álgebra linear e computação gráfica. A aplicação usa React, TypeScript, Vite e Canvas 2D para explorar coordenadas cartesianas, operações vetoriais, LERP, curvas de Bézier de grau 1 a 3 e polinômios de Bernstein.

## Demonstrações disponíveis

- **Interpolação linear (LERP):** vetor entre A e B, segmento, distância e ponto interpolado.
- **Bézier linear:** dois pontos de controle.
- **Bézier quadrática:** três pontos de controle.
- **Bézier cúbica:** quatro pontos de controle.
- **Pesos de Bernstein:** valores, contribuições e soma dos pesos para o parâmetro `t`.
- **De Casteljau:** níveis de interpolação, resultado e comparação numérica com Bernstein.
- **Forma matricial:** avaliação de Bézier dos graus 1 a 3 com `T · M · G` e comparação entre Bernstein, De Casteljau e matrizes.
- **Transformações afins:** translação, rotação, escala e reflexões 2D em coordenadas homogêneas, com pivô na origem ou no centroide e prévia reversível.

Em todos os modos, é possível alterar coordenadas e `t`. Cada modo mantém seus próprios pontos ao alternar entre demonstrações. Os controles podem ser editados nos campos numéricos ou arrastados no Canvas com mouse, toque ou caneta digital. A construção de De Casteljau pode ser ligada ou desligada sem ocultar a curva principal. O Canvas desenha a curva a partir de pontos calculados pelas funções matemáticas, sem usar `quadraticCurveTo` ou `bezierCurveTo`.

## Desenvolvimento e validação

Requisitos: Node.js compatível com Vite 8 e Vitest 4.

```sh
npm install
npm run dev
```

Validação automatizada:

```sh
npm run build
npm run lint
npm test
npm audit
npm audit --omit=dev
```

Os testes Vitest cobrem operações vetoriais, conversões cartesianas, LERP, polinômios de Bernstein, curvas de Bézier, níveis de De Casteljau e seleção geométrica dos pontos no Canvas.

## Organização do código

- `src/mathematics/`: funções puras de vetores, interpolação, Bernstein, Bézier, De Casteljau, matrizes, transformações e comparação numérica.
- `src/graphics/`: conversão de coordenadas e seleção de pontos em pixels CSS.
- `src/components/`: Canvas, controles dos modos, painel matemático e comparação de algoritmos.
- `src/types/`: tipos geométricos e modos de curva.
- `docs/`: explicações matemáticas e decisões de implementação das etapas.

## Documentação das etapas

- [Etapa 03 — Sistema de coordenadas](docs/03-sistema-de-coordenadas.md)
- [Etapa 04 — Operações vetoriais](docs/04-operacoes-vetoriais.md)
- [Etapa 05 — Interpolação linear](docs/05-interpolacao-linear.md)
- [Etapa 05.1 — Segurança das dependências](docs/05.1-seguranca-dependencias.md)
- [Etapa 06 — Bézier linear](docs/06-bezier-linear.md)
- [Etapa 07 — Bézier quadrática](docs/07-bezier-quadratica.md)
- [Etapa 08 — Bézier cúbica](docs/08-bezier-cubica.md)
- [Etapa 09 — Polinômios de Bernstein](docs/09-polinomios-de-bernstein.md)
- [Etapa 10 — Algoritmo de De Casteljau](docs/10-algoritmo-de-casteljau.md)
- [Etapa 11 — Manipulação de pontos de controle](docs/11-manipulacao-pontos-controle.md)
- [Etapa 12 — Representação matricial](docs/12-representacao-matricial.md)
- [Etapa 13 — Transformações geométricas](docs/13-transformacoes-geometricas.md)
