# Etapa 07 — Curva de Bézier quadrática

## Conceito e equação

A curva quadrática usa três pontos de controle e tem grau 2. O primeiro e o último pontos pertencem à curva; o ponto intermediário influencia sua direção e curvatura.

```text
B(t) = (1 − t)²P₀ + 2(1 − t)tP₁ + t²P₂,  0 ≤ t ≤ 1
```

Os três coeficientes são os polinômios de Bernstein de grau 2. São não negativos no domínio e somam 1, então B(t) é combinação convexa dos pontos de controle.

## Exemplo manual

Para `P₀ = (−6, 0)`, `P₁ = (0, 6)`, `P₂ = (6, 0)` e `t = 0.5`, os pesos são `(0.5)² = 0.25`, `2(0.5)(0.5) = 0.5` e `(0.5)² = 0.25`:

```text
B(0.5) = 0.25(−6, 0) + 0.5(0, 6) + 0.25(6, 0)
       = (−1.5, 0) + (0, 3) + (1.5, 0)
       = (0, 3)
```

## Implementação e relação com álgebra linear

`quadraticBezier(p0, p1, p2, t)` delega à avaliação geral `evaluateBezier`, que combina os pontos de controle com os pesos calculados por `bernsteinWeights`. A amostragem percorre `[0,1]` com intervalos uniformes, incluindo exatamente `P₀` e `P₂`. O Canvas exibe o polígono de controle tracejado e desenha as amostras, sem usar `quadraticCurveTo`.

Cada ponto contribui com um vetor ponderado. A soma dos três vetores resulta na posição B(t); os coeficientes totalizam 1, característica que torna a soma convexa.

## Validação e decisões técnicas

O teste do exemplo verifica `B(0.5) = (0,3)` com tolerância de ponto flutuante. Outros testes cobrem extremos, colinearidade, pontos coincidentes, coordenadas negativas, equivalência com a avaliação geral e não mutação. Execute `npm test`, `npm run build` e `npm run lint`; confira visualmente o ponto médio e os extremos no modo quadrático.
