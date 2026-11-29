# Etapa 06 — Curva de Bézier linear

## Conceito

Uma curva de Bézier linear coincide com a interpolação linear entre dois pontos. Seus pontos de controle são `P₀` e `P₁`; o grau é 1 e a curva é um segmento orientado.

```text
B(t) = (1 − t)P₀ + tP₁
     = P₀ + t(P₁ − P₀),  0 ≤ t ≤ 1
```

O vetor `P₁ − P₀` é um deslocamento, enquanto `P₀` e `P₁` são posições. Em `t=0` e `t=1`, a curva passa pelos respectivos pontos de controle.

## Exemplo manual

Com `P₀ = (−6, −2)`, `P₁ = (6, 3)` e `t = 0.5`:

```text
B(0.5) = 0.5(−6, −2) + 0.5(6, 3)
       = (−3, −1) + (3, 1.5)
       = (0, 0.5)
```

A demonstração LERP preserva a notação histórica `A`, `B` e `P(t)`, incluindo o vetor `AB` e a distância entre os extremos. O modo Bézier linear identifica seus extremos como `P₀`, `P₁` e `B(t)`.

## Implementação e computação gráfica

`linearBezier(p0, p1, t)` em `src/mathematics/bezier.ts` valida coordenadas e domínio, depois reutiliza `lerp`. A amostragem linear também usa LERP para os valores igualmente espaçados de `t`. O Canvas projeta cada amostra por `mathToCanvas` e liga os pontos com segmentos; a curva não é delegada a uma primitiva de Bézier do Canvas.

Essa combinação afim de dois pontos é o caso de grau 1 da base de Bernstein. O Canvas mantém a transformação de origem, escala uniforme, eixo Y invertido, grade e densidade de pixels existentes.

## Validação e decisões

Os testes comparam a implementação linear específica à formulação geral de Bernstein, verificam extremos, ponto médio, coordenadas negativas e ausência de mutação. Execute `npm test`, `npm run build` e `npm run lint`. No navegador, alterne entre LERP e Bézier linear, edite os dois pontos e confira a curva e B(t) em `t=0`, `0.5` e `1`.
