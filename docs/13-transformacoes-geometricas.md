# Etapa 13 — Transformações geométricas

## Pontos e vetores

Uma posição `P=(x,y)` localiza um ponto; um vetor `v=(x,y)` representa deslocamento ou direção. Ambos usam duas coordenadas, mas têm papéis afins diferentes: a diferença de pontos produz um vetor (`B−A`), somar um vetor a um ponto produz uma posição (`A+v`) e a diferença de vetores continua sendo vetor. Para aplicar a mesma matriz homogênea a ambos, o vetor seria representado com coordenada homogênea `w=0`; nesta etapa, o Canvas transforma posições e os vetores usados como deslocamentos podem ser obtidos pelas diferenças dos controles.

## Coordenadas homogêneas

Um ponto cartesiano `(x,y)` é representado por coluna `(x,y,1)ᵀ`. A transformação é uma matriz `3×3`:

```text
[ x' ]   [ a b tx ] [ x ]
[ y' ] = [ c d ty ] [ y ]
[  1 ]   [ 0 0  1 ] [ 1 ]
```

Translação, rotação, escala e reflexão são todas operações lineares nesse espaço homogêneo. O resultado é convertido de volta a `(x',y')`. A implementação também divide por `w` para uma matriz homogênea geral e rejeita `w=0`.

### Matrizes elementares

```text
Translação: [1 0 dx]     Rotação: [cos θ  −sin θ  0]     Escala: [sx  0  0]
            [0 1 dy]               [sin θ   cos θ  0]             [ 0 sy  0]
            [0 0  1]               [  0       0    1]             [ 0  0  1]

Reflexão em X: [ 1  0 0]     Reflexão em Y: [-1  0 0]
               [ 0 -1 0]                    [ 0  1 0]
               [ 0  0 1]                    [ 0  0 1]
```

Para girar ou escalar ao redor do pivô `C`, compõe-se `T(C)·R·T(−C)` ou `T(C)·S·T(−C)`. O painel permite escolher a origem ou o centroide aritmético dos controles. Ângulos são informados em graus na interface e convertidos para radianos na camada matemática.

## Composição adotada e exemplo

`composeTransformations(A, B, C)` recebe transformações na ordem de aplicação e retorna `C·B·A`, pois os pontos são colunas. No laboratório, aplica-se primeiro a reflexão em X (se marcada), depois em Y, depois escala ao redor do pivô, rotação ao redor do pivô e por fim translação. Essa ordem está refletida na matriz composta apresentada.

Exemplo: refletir `(2,−3)` no eixo X resulta em `(2,3)`; escalar igualmente por 2 ao redor da origem resulta em `(4,6)`; transladar por `(−1,2)` resulta em `(3,8)`. Mudar a ordem de operações pode produzir resultado diferente.

## Funções implementadas

- `translationMatrix(dx, dy)`, `rotationMatrix(angleRadians, pivot)` e `scaleMatrix(sx, sy, pivot)` geram matrizes homogêneas.
- `reflectionXMatrix()` e `reflectionYMatrix()` refletem nos eixos cartesianos que passam pela origem.
- `composeTransformations(...transforms)` compõe na ordem de aplicação documentada.
- `transformPoint(matrix, point)` transforma uma posição sem alterar a entrada e valida valores finitos e coordenada homogênea.
- `transformControlPoints(matrix, points)` cria uma lista nova com todos os controles transformados.

## Prévia, aplicação e invariância afim

O painel mantém os controles editáveis como geometria original e calcula a prévia em cada renderização a partir das opções atuais. No Canvas, original e prévia têm cores distintas; os eventos de arraste continuam selecionando somente os controles originais. “Aplicar transformação” copia os controles da prévia para o estado original e repõe os parâmetros da transformação à identidade. “Restaurar identidade” limpa apenas as opções da prévia.

Para uma transformação afim `F` e curva `B(t)`, vale `F(B(t)) = B_F(t)`, onde `B_F` é a Bézier cujos controles são `F(Pᵢ)`. Isso decorre da preservação de combinações afins: `F(Σ bᵢPᵢ)=Σ bᵢF(Pᵢ)` quando `Σ bᵢ=1`. O painel compara as duas formas com a distância euclidiana e a tolerância absoluta/relativa já adotada no projeto. Essa verificação também é coberta em graus 1, 2 e 3 nos testes.

## Validação e decisões

Os testes cobrem cada transformação, pivôs, composição, coordenadas negativas, não mutação dos controles e invariância em vários valores de `t`. Validar com `npm test -- src/mathematics/transformations.test.ts`, `npm run build` e `npm run lint`. Na validação visual, variar translação, ângulo, escalas, reflexões e pivô; confirmar que a geometria original continua visível e arrastável antes da aplicação, que a matriz e coordenadas acompanham os controles e que aplicar fixa a geometria sem diferença visual.

Foram escolhidas matrizes homogêneas 3×3 e colunas de coordenadas porque permitem compor todas as operações usando uma única convenção. A reflexão é sempre sobre o eixo global selecionado; o pivô selecionável afeta rotação e escala, conforme a interface informa. Os cálculos usam radianos internamente, graus para leitura humana, preservam precisão até renderização e não necessitam dependências externas.
