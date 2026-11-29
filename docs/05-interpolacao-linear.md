# Etapa 05 — Interpolação linear (LERP)

## Conceito e domínio

Interpolar linearmente entre as posições A e B escolhe uma combinação ponderada delas:

```text
P(t) = (1 − t)A + tB
```

Para `0 ≤ t ≤ 1`, os pesos são não negativos e somam 1. O resultado percorre o segmento: `P(0) = A`, `P(0.5)` é o ponto médio e `P(1) = B`. A expressão matemática também aceita qualquer `t` real; fora de `[0, 1]`, o ponto extrapola a reta. A função `lerp` não restringe nem valida `t`, permitindo extrapolação para valores reais fora do intervalo; a demonstração limita o controle a `[0, 1]` com passo `0.01`.

## Exemplo resolvido

Considere `A = (−6, −2)` e `B = (6, 3)`. Primeiro, o deslocamento é `AB = B − A = (12, 5)`. Para `t = 0.5`:

```text
P(0.5) = A + 0.5(B − A)
       = (−6, −2) + 0.5(12, 5)
       = (−6, −2) + (6, 2.5)
       = (0, 0.5)
```

A distância entre os extremos é `√(12² + 5²) = √169 = 13`. Como `t = 0.5`, a distância de A até P é `0.5 · 13 = 6.5`.

Outros valores: `P(0) = (−6, −2)`, `P(0.25) = (−3, −0.75)`, `P(0.75) = (3, 1.75)` e `P(1) = (6, 3)`.

## Relação com álgebra linear e pontos/vetores

A fórmula é uma combinação linear afim de posições, com coeficientes cuja soma vale 1. Uma forma equivalente explicita as entidades: `P(t) = A + t(B − A)`. `B − A` é vetor; `t(B − A)` é vetor escalado; somá-lo à posição A produz uma posição. Essa forma evita somar pontos diretamente e é a que `lerp` usa, reutilizando `displacement`, `scale` e `translate`.

LERP é o bloco elementar das curvas de Bézier. Uma curva de grau maior é construída interpolando repetidamente entre pontos de controle. Esta etapa fica restrita ao segmento entre dois pontos; não implementa curvas quadráticas/cúbicas nem o algoritmo de De Casteljau.

## Interface e funções

`src/mathematics/interpolation.ts` exporta `lerp(a, b, t)`, função pura que retorna um novo `Point2D`. O Canvas projeta A, B e P(t) na grade já existente, mostra o segmento e a seta AB e preserva a leitura do cursor. O painel apresenta coordenadas, vetor, distância, t, a fórmula e a substituição atual.

O slider tem mínimo 0, máximo 1, incremento 0.01 e início 0.50. É um controle HTML nativo, operável por teclado e identificado por rótulo. Os campos de coordenadas aceitam números finitos; enquanto um campo está vazio ou inválido, a interface sinaliza o erro e conserva o último valor válido até a correção. “Restaurar valores” repõe A, B e t aos valores iniciais.

## Decisões e validação

Os cálculos estão em módulos puros; React guarda os valores editáveis e o Canvas cuida da projeção e do desenho. O slider restringe a demonstração ao segmento, embora a função matemática aceite extrapolação. Testes Vitest cobrem `t = 0`, `0.25`, `0.5`, `0.75` e `1`, extremos coincidentes, coordenadas negativas e conversões do sistema de coordenadas.

Execute `npm test`, `npm run lint` e `npm run build`. Na validação visual manual, compare a posição de P com os extremos ao mover o slider, confira que em 50% P é o ponto médio, edite cada coordenada, experimente apagar um campo e use “Restaurar valores”. Redimensione a janela e verifique grade, eixos, origem, coordenadas do cursor e nitidez em tela de alta densidade.
