# Etapa 04 — Operações com vetores

## Conceitos

Um ponto `(x, y)` descreve uma posição. Um vetor `(x, y)` descreve um deslocamento ou direção. Os pares têm a mesma forma numérica, mas papéis diferentes: subtrair posições produz um vetor; somar um vetor a uma posição produz uma nova posição. A implementação representa esses papéis com `Point2D` e `Vector2D` distintos.

## Operações implementadas

Para `u = (uₓ, uᵧ)`, `v = (vₓ, vᵧ)` e escalar `k`:

| Operação | Fórmula | Exemplo |
| --- | --- | --- |
| Soma | `u + v = (uₓ + vₓ, uᵧ + vᵧ)` | `(2, −3) + (−4, 5) = (−2, 2)` |
| Subtração | `u − v = (uₓ − vₓ, uᵧ − vᵧ)` | `(7, 2) − (3, 5) = (4, −3)` |
| Escala | `ku = (kuₓ, kuᵧ)` | `2.5(−2, 4) = (−5, 10)` |
| Magnitude | `‖u‖ = √(uₓ² + uᵧ²)` | `‖(3, 4)‖ = 5` |
| Distância | `d(A, B) = ‖B − A‖` | `d((−2, −1), (1, 3)) = 5` |
| Produto escalar | `u · v = uₓvₓ + uᵧvᵧ` | `(2, 3) · (4, −1) = 5` |
| Normalização | `u / ‖u‖` | `(3, 4) / 5 = (0.6, 0.8)` |

O vetor nulo `(0, 0)` não tem direção e não pode ser dividido pela própria magnitude. `normalize` retorna um novo vetor nulo nesse caso, evitando `NaN` e mantendo um resultado finito e previsível.

## Relação com álgebra linear

Vetores formam um espaço vetorial: podem ser somados e multiplicados por escalares. O produto escalar relaciona comprimento e ângulo (`u · v = ‖u‖‖v‖ cos θ`). Pontos pertencem ao espaço afim associado: a diferença entre dois pontos é um vetor; transladar um ponto por um vetor resulta em outro ponto. Assim, a expressão `B − A` é o deslocamento de A até B.

## Funções e decisões técnicas

`src/mathematics/vectors.ts` implementa `add`, `subtract`, `scale`, `magnitude`, `distance`, `dotProduct` e `normalize`. Também oferece `displacement` (diferença entre posições) e `translate` (posição mais deslocamento), usadas para manter explícita a distinção entre ponto e vetor. As funções são puras: retornam valores novos e não alteram os argumentos. `Math.hypot` calcula comprimentos com boa estabilidade numérica.

Os tipos têm a mesma estrutura `{ x, y }`, portanto o TypeScript ainda permite atribuições estruturais entre eles; a distinção nominal no código e nas assinaturas registra o significado e reduz confusões nas interfaces matemáticas.

## Procedimentos de validação

Execute `npm test`, `npm run lint` e `npm run build`. Os testes comparam números de ponto flutuante com tolerância (`toBeCloseTo`) e cobrem as operações, normalização nula, valores negativos e conversões cartesianas. Na tela, confira que o vetor AB parte de A, termina em B e aponta para B; a distância é sempre não negativa.
