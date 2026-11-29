# Etapa 10 — Algoritmo de De Casteljau

## Fundamentação matemática

De Casteljau avalia uma curva de Bézier por interpolações lineares sucessivas. Seja o nível inicial `P(i,0) = Pᵢ`, formado pelos `n+1` pontos de controle. Para cada nível `k`, interpolam-se pares adjacentes do nível anterior usando o mesmo `t`:

```text
P(i,k) = (1 − t)P(i,k−1) + tP(i+1,k−1)
```

O nível `k` tem `n+1−k` pontos. O nível final `k=n` tem um único ponto, `B(t)`. Para `t=0`, cada nível seleciona seus pontos à esquerda e o resultado é `P₀`; para `t=1`, seleciona os pontos à direita e o resultado é `Pₙ`.

## Exemplo quadrático resolvido

Com `P₀=(−6,0)`, `P₁=(0,6)`, `P₂=(6,0)` e `t=0.5`:

```text
Nível 0: P₀=(−6,0), P₁=(0,6), P₂=(6,0)
Nível 1: Q₀=lerp(P₀,P₁,0.5)=(−3,3)
         Q₁=lerp(P₁,P₂,0.5)=(3,3)
Nível 2: B(0.5)=lerp(Q₀,Q₁,0.5)=(0,3)
```

## Exemplo cúbico resolvido

Para os controles iniciais `P₀=(−7,−3)`, `P₁=(−4,6)`, `P₂=(4,−6)`, `P₃=(7,3)` e `t=0.5`:

```text
Nível 1: Q₀=(−5.5,1.5), Q₁=(0,0), Q₂=(5.5,−1.5)
Nível 2: R₀=(−2.75,0.75), R₁=(2.75,−0.75)
Nível 3: B(0.5)=(0,0)
```

Cada cálculo é uma aplicação de LERP entre dois pontos, que é uma combinação convexa quando `0≤t≤1`.

## Implementação

`src/mathematics/deCasteljau.ts` exporta:

- `deCasteljauLevels(points,t)`: retorna cópias do nível de controles e de cada nível interpolado, com um ponto a menos por nível.
- `evaluateDeCasteljau(points,t)`: retorna uma cópia do único ponto no último nível.

As duas funções reutilizam `lerp`, validam ao menos dois pontos, graus suportados, coordenadas finitas e `t∈[0,1]`; os argumentos não são alterados. Os tipos ficam no domínio matemático e não dependem do Canvas ou do React.

## Comparação com Bernstein

Bernstein calcula diretamente `B(t)=Σᵢ b(i,n,t)Pᵢ`. De Casteljau obtém o mesmo valor por uma árvore triangular de interpolações. A interface calcula ambos sem arredondamento, apresenta a distância euclidiana e marca equivalência com tolerância `εabs + εrel·S`, usando `εabs=εrel=10⁻¹⁰` e `S` como a maior norma euclidiana entre controles e resultados. Portanto, o painel informa aproximação numérica dentro de uma tolerância, não igualdade bit a bit.

## Complexidade, estabilidade e limitações

Para grau `n`, o algoritmo faz `n(n+1)/2` interpolações: tempo `O(n²)`. Como a demonstração retém todos os níveis, o espaço também é `O(n²)`; isso permite exibi-los. O algoritmo é numericamente estável para o domínio do segmento, pois combina sucessivamente pontos por LERP. O módulo compartilha o limite de grau 1024 usado pela base de Bernstein, embora a aplicação visual use apenas graus 1, 2 e 3.

## Validação

Os testes verificam curva linear, o exemplo quadrático com `Q₀`, `Q₁` e `B(0.5)`, a curva cúbica inicial, extremos, pontos coincidentes/colineares, coordenadas negativas, níveis e quantidade de pontos, validação, ausência de mutação e equivalência com Bernstein. Execute `npm test`, `npm run build`, `npm run lint`, `npm audit` e `npm audit --omit=dev`.

No Canvas, a opção “Exibir construção de De Casteljau” mostra segmentos e pontos intermediários em cores por nível, sem ocultar a curva amostrada. As coordenadas de cada nível podem ser abertas no painel dedicado.
