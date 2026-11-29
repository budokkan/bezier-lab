# Etapa 14 — Animações e aplicações práticas

## Aplicações das curvas

Curvas de Bézier são usadas para descrever trajetórias e formas em computação gráfica, edição vetorial, motion design, interfaces e animação de objetos. Os pontos de controle ajustam a geometria sem obrigar a armazenar uma lista densa de pixels. Neste laboratório, a mesma curva selecionada no Canvas conduz um objeto gráfico simples, uma nave desenhada com primitivas do Canvas 2D.

## Derivada, tangente e orientação

Para controles `P₀,…,Pₙ`, a derivada é outra curva de Bézier de grau `n−1`, cujos controles são `Dᵢ = n(Pᵢ₊₁−Pᵢ)`. Logo:

```text
B′(t) = Σ b(i,n−1,t) Dᵢ
      = n Σ b(i,n−1,t) (Pᵢ₊₁−Pᵢ)
```

O valor `B′(t)` é um vetor tangente, expresso em unidades de coordenada por unidade de parâmetro. Sua magnitude `|B′(t)|` mede a taxa de variação da posição em relação a `t`. O ângulo `atan2(y,x)` orienta o objeto em radianos na matemática e é convertido para graus na interface. Quando a tangente é nula — inclusive dentro do limiar de erro de arredondamento relativo à escala da derivada — o ângulo é `null`: nenhum rumo é inventado; o objeto é mostrado como marcador circular neutro.

### Exemplo manual: curva linear

Para `A=(-2,4)` e `B=(6,1)`, `B′(t)=B−A=(8,−3)` para qualquer `t`. A magnitude é `√(8²+(−3)²)=√73`; a orientação é `atan2(−3,8)`, aproximadamente `−20,56°`. Se os controles coincidirem, a derivada é `(0,0)`, a magnitude é zero e a orientação fica indefinida.

## Comprimento de arco e velocidade

O comprimento de uma curva é aproximado por segmentos entre amostras igualmente espaçadas em `t`:

```text
L ≈ Σ distance(P(tᵢ), P(tᵢ₊₁))
```

`createArcLengthTable` armazena parâmetros, pontos e comprimento acumulado; `approximateArcLength` retorna a soma. `parameterAtDistance` localiza o intervalo pela distância acumulada e interpola `t`; `positionAtDistance` interpola também a posição; `distanceAtParameter` estima a distância para um `t` informado. Distâncias para conversão são limitadas ao intervalo `[0,L]`. Quando `L=0`, `t=0` e a posição inicial são retornados sem divisão por zero.

No modo uniforme em `t`, o parâmetro avança linearmente com o tempo. Isso não garante velocidade espacial uniforme, porque `|B′(t)|` varia. No modo espacial, o progresso temporal vira distância percorrida entre `0` e `L`, que a tabela remapeia para `t`; a velocidade é aproximadamente constante, limitada pela resolução das amostras. A tabela de 360 intervalos e as amostras de desenho são memorizadas pelas referências dos controles, não reconstruídas a cada quadro.

## Animação e arquitetura

O ciclo `requestAnimationFrame` vive em um efeito React com um único identificador ativo e cancelamento no cleanup. Tempo decorrido, duração e multiplicador de velocidade controlam o progresso. Repetição automática volta ao início; sem repetição, a animação pausa ao concluir. Play, pause e restart são controles independentes. Editar `t` pelo slider pausa a animação e reposiciona o progresso; mudança de modo pausa e reinicia previsivelmente em `t=0`. Os campos dos controles continuam editáveis durante a execução e fazem a tabela de arco ser recalculada apenas quando os pontos mudam.

As funções de derivada e comprimento permanecem em `src/mathematics/`. O Canvas desenha objeto, tangente opcional e rastro opcional em `src/components/BezierCanvas.tsx`. `AnimationPanel` apresenta parâmetros e medidas. Não são utilizadas bibliotecas externas de animação.

## Validação, limitações e decisões

Executar `npm test -- src/mathematics/bezierDerivative.test.ts src/mathematics/arcLength.test.ts`, seguido de `npm run build` e `npm run lint`. Visualmente, testar modos linear, quadrático e cúbico, comparar as duas velocidades, parar e reiniciar, modificar `t`, ligar/desligar objeto, tangente e rastro e usar controles coincidentes.

A aproximação depende do número de intervalos e o remapeamento linear entre amostras não é uma parametrização exata por comprimento. A qualidade da velocidade constante é, portanto, aproximada. Curvas constantes não têm deslocamento nem orientação. A animação usa o relógio do navegador; timers podem ser limitados quando a aba fica em segundo plano. A implementação não altera graus nem cria superfícies 3D.
