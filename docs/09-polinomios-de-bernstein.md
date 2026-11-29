# Etapa 09 — Polinômios de Bernstein

## Definição

Para grau inteiro `n ≥ 0`, índice inteiro `0 ≤ i ≤ n` e parâmetro `0 ≤ t ≤ 1`, o polinômio de Bernstein é:

```text
b(i,n,t) = C(n,i) tⁱ (1 − t)ⁿ⁻ⁱ
C(n,i) = n! / (i!(n − i)!)
```

Para cada `n`, os pesos satisfazem `b(i,n,t) ≥ 0` e `Σᵢ₌₀ⁿ b(i,n,t) = 1`. Em `t=0`, o peso `i=0` vale 1 e os demais valem 0; em `t=1`, somente o peso `i=n` vale 1. O tratamento utiliza também a convenção algébrica `0⁰ = 1` decorrente da avaliação das potências nos extremos.

## Exemplo de grau 3

Para `n=3` e `t=0.5`:

```text
b(0,3,0.5) = 1/8
b(1,3,0.5) = 3/8
b(2,3,0.5) = 3/8
b(3,3,0.5) = 1/8
soma       = 1
```

Com pontos de controle `P₀...Pₙ`, a curva é `B(t) = Σᵢ b(i,n,t)Pᵢ`. Os pesos formam uma partição da unidade e, em `[0,1]`, fazem da posição resultante uma combinação convexa dos controles. Essa propriedade dá a contenção da curva no fecho convexo do polígono de controle.

## Relação com álgebra linear e computação gráfica

Os polinômios de Bernstein fornecem os coeficientes escalares de uma combinação linear de pontos. Eles não alteram a posição dos pontos por si só: definem quanto cada ponto de controle contribui para B(t). A computação gráfica amostra essa posição em diversos valores de `t` e projeta cada amostra para os pixels da tela.

## Funções implementadas

`src/mathematics/bernstein.ts` contém:

- `binomialCoefficient(n, i)`: calcula `C(n,i)` por produto multiplicativo, sem fatoriais.
- `bernsteinPolynomial(i, n, t)`: calcula um peso pela fórmula definida acima.
- `bernsteinWeights(n, t)`: devolve os `n+1` pesos em ordem de índice.
- `validateParameter`, `validateIndex` e `validateDegree`: rejeitam parâmetros não finitos/fora de `[0,1]`, índices que não sejam inteiros em `[0,n]` e graus inválidos.

Por decisão técnica, o grau máximo aceito é 1024: mantém o cálculo multiplicativo dos coeficientes finito e o custo de geração dos pesos limitado. Os graus usados nas curvas visuais desta aplicação são 1, 2 e 3.

`src/mathematics/bezier.ts` oferece `linearBezier`, `quadraticBezier`, `cubicBezier`, `evaluateBezier` e `sampleBezier`. A avaliação geral combina pontos com os pesos de Bernstein. A curva linear reutiliza `lerp`. A amostragem recebe número de intervalos inteiro entre 1 e 10000, retorna `segments + 1` pontos e copia os extremos para garantir sua inclusão; nenhum ponto de controle é alterado. Coordenadas não finitas são rejeitadas.

## Painel e barras de contribuição

O painel mostra grau, controles, `t`, peso de cada controle, contribuição vetorial ponderada e soma dos pesos. As barras horizontais representam diretamente `100·b(i,n,t)%`, com texto acessível para cada peso. O valor `≈ 1` explicita a partição da unidade. Os cálculos usam precisão de ponto flutuante completa; o arredondamento é feito somente na formatação da interface.

## Procedimentos de validação

`npm test` cobre coeficientes, valores nos extremos, não negatividade e soma aproximadamente unitária; entradas inválidas; curvas linear, quadrática e cúbica; extremos, controles coincidentes/colineares, coordenadas negativas; equivalência entre fórmulas específicas e geral; amostragem, inclusão dos extremos e não mutação. Tolerâncias são aplicadas com `toBeCloseTo`.

Execute também `npm run build`, `npm run lint`, `npm audit` e `npm audit --omit=dev`. Visualmente, alterne os quatro modos, percorra `t` de 0 a 1, confira coordenadas e contribuições, edite controles e restaure os valores padrão do modo selecionado.
