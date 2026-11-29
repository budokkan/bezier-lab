# Etapa 08 — Curva de Bézier cúbica

## Conceito e equação

A curva cúbica usa quatro pontos de controle. `P₀` e `P₃` são seus extremos; `P₁` e `P₂` orientam as tangentes e influenciam o percurso. O polígono formado pelos quatro pontos ajuda a visualizar essa influência.

```text
B(t) = (1 − t)³P₀ + 3(1 − t)²tP₁ + 3(1 − t)t²P₂ + t³P₃
```

Os quatro coeficientes são os polinômios de Bernstein de grau 3. Para `t` no intervalo `[0,1]`, eles são não negativos e somam 1; logo, a curva é uma combinação convexa dos controles.

## Exemplo manual

Com `P₀ = (−7, −3)`, `P₁ = (−4, 6)`, `P₂ = (4, −6)`, `P₃ = (7, 3)` e `t = 0.5`, os pesos são `1/8`, `3/8`, `3/8`, `1/8`:

```text
B(0.5) = 1/8(−7, −3) + 3/8(−4, 6) + 3/8(4, −6) + 1/8(7, 3)
       = (−0.875, −0.375) + (−1.5, 2.25) + (1.5, −2.25) + (0.875, 0.375)
       = (0, 0)
```

## Implementação e computação gráfica

`cubicBezier(p0, p1, p2, p3, t)` usa `evaluateBezier` e a base geral de Bernstein. `sampleBezier` calcula pontos uniformes, incluindo os extremos. A camada gráfica desenha esses pontos como uma polilinha 2D e mantém o polígono de controle tracejado, os rótulos e a grade cartesiana. Não usa `bezierCurveTo`.

A expressão é uma combinação linear ponderada de posições com pesos dependentes de `t`. A avaliação matemática fica separada da projeção em pixels, que continua no módulo de coordenadas.

## Validação e decisões técnicas

Os testes verificam o exemplo em `t=0.5`, extremos, comparação com a avaliação geral, pontos negativos e ausência de alteração dos controles. Execute `npm test`, `npm run build` e `npm run lint`. Na verificação visual, confira que B(t) acompanha a curva quando `t` muda e que os quatro controles e o polígono tracejado permanecem identificados.
