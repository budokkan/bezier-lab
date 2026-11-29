# Etapa 12 — Representação matricial de curvas de Bézier

## Conceito e relação com álgebra linear

Uma curva de Bézier de grau `n` pode ser avaliada com uma multiplicação entre vetor de potências, matriz de base e matriz de pontos:

```text
B(t) = T(t) · Mₙ · G
```

Neste projeto, `T(t) = [tⁿ, …, t, 1]`, `Mₙ` é a matriz de base polinomial do grau e `G` contém os controles em linhas, cada linha com `(x, y)`. Assim, o resultado é uma linha com as coordenadas `(x(t), y(t))`. A convenção de potências decrescentes determina a ordem das linhas e colunas das matrizes abaixo.

```text
M₁ = [ -1  1 ]       M₂ = [  1 -2  1 ]       M₃ = [ -1  3 -3  1 ]
     [  1  0 ]             [ -2  2  0 ]            [  3 -6  3  0 ]
                           [  1  0  0 ]            [ -3  3  0  0 ]
                                                       [  1  0  0  0 ]
```

Para grau 2, por exemplo, `T(t)M₂ = [1 − 2t + t², 2t − 2t², t²]`, os pesos Bernstein quadráticos. O produto subsequente por `G` soma cada controle ponderado. A forma matricial torna explícita a relação entre polinômios, matrizes e coordenadas; ela expressa o mesmo polinômio geométrico avaliado pela forma de Bernstein e pela recorrência de De Casteljau.

## Exemplo manual: Bézier linear

Considere `A=(-6,-2)`, `B=(6,3)` e `t=0,5`:

```text
T = [0,5  1]
M₁ = [-1  1; 1  0]
G = [-6 -2; 6 3]
T·M₁ = [0,5  0,5]
B(0,5) = [0,5  0,5]·G = (0; 0,5)
```

Isso coincide com `A + t(B−A) = (-6,-2) + 0,5(12,5) = (0; 0,5)`.

## Funções implementadas

- `identityMatrix(size)`: cria a identidade de dimensão inteira positiva.
- `multiplyMatrices(left, right)`: multiplica matrizes retangulares quando o número de colunas da esquerda coincide com o número de linhas da direita.
- `multiplyMatrixByScalar(matrix, scalar)`: escala cada elemento.
- `transposeMatrix(matrix)`: troca linhas por colunas.
- `getBezierBasisMatrix(degree)`: retorna uma cópia da matriz para grau 1, 2 ou 3.
- `buildBezierParameterMatrix(t, degree)`: cria `T(t)` e restringe `t` a `[0,1]`.
- `buildBezierGeometryMatrix(controlPoints)`: valida e organiza os controles em `G`.
- `evaluateBezierMatrix(controlPoints, t)`: calcula os produtos na ordem `T·M·G` e retorna um novo ponto.

Os dados de entrada são somente lidos e os resultados são novos arrays/objetos. As operações matriciais rejeitam matrizes vazias, não retangulares ou não finitas e dimensões incompatíveis. A representação da curva aceita somente graus 1, 2 e 3. Não se arredondam valores durante os cálculos; a formatação reduzida ocorre apenas na interface.

## Comparação dos algoritmos

O painel de comparação exibe os resultados de Bernstein, De Casteljau e matriz, além das distâncias euclidianas par a par. Cada comparação aplica tolerância absoluta mais relativa (`1e-10 + 1e-10·escala`), como definido em `curveComparison.ts`. O resultado permanece em precisão de ponto flutuante até a camada de apresentação.

## Testes e procedimento de validação

Os testes comparam os resultados matriciais aos avaliadores anteriores para os três graus e `t` em `0`, `0,25`, `0,5`, `0,75` e `1`; também cobrem matrizes, controles coincidentes, coordenadas negativas, parâmetros inválidos e dimensões incompatíveis. Para validar no projeto, executar:

```sh
npm test -- src/mathematics/matrices.test.ts src/mathematics/bezierMatrix.test.ts
npm run build
npm run lint
```

Na interface, selecionar os modos linear, quadrático e cúbico, variar `t` e expandir “De Casteljau e comparação” e “Representação matricial”. Os três valores devem coincidir dentro da tolerância exibida.

## Decisões técnicas

As operações de matrizes são genéricas para dimensões retangulares, enquanto a matriz de Bézier limita-se aos graus pedidos. Isso mantém álgebra matricial reutilizável sem confundir qualquer matriz com uma base Bézier suportada. O Canvas continua a desenhar a curva amostrada por funções matemáticas existentes; a matriz serve como avaliador independente e é exibida para comparação. Não foram introduzidas bibliotecas gráficas ou dependências.
