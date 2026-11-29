# Etapa 03 — Sistema de coordenadas

## Objetivo da etapa

Esta etapa estabelece a ponte entre o plano cartesiano usado pela matemática e o espaço de pixels usado pelo HTML Canvas. A interface apresenta uma malha cartesiana responsiva e permite consultar as coordenadas matemáticas correspondentes à posição do cursor. Nenhuma curva de Bézier é construída nesta etapa.

## Conceitos matemáticos utilizados

Um ponto bidimensional é representado pelo par ordenado `(x, y)`. No plano cartesiano, a origem é `(0, 0)`, o eixo X cresce para a direita e o eixo Y cresce para cima. A escala `s` define quantos pixels representam uma unidade matemática.

O Canvas tem sua origem no canto superior esquerdo. Suas coordenadas X crescem para a direita, assim como no plano cartesiano, mas suas coordenadas Y crescem para baixo. Por isso a conversão inverte o sentido vertical.

## Fórmulas de conversão

Para uma área de Canvas com largura `width`, altura `height` e escala `scale`:

```text
screenX = width / 2 + x * scale
screenY = height / 2 - y * scale
```

A operação inversa é:

```text
x = (screenX - width / 2) / scale
y = (height / 2 - screenY) / scale
```

As fórmulas posicionam a origem matemática no centro do Canvas. A escala é aplicada igualmente nos dois eixos, preservando as proporções.

## Representação matricial

Usando coordenadas homogêneas, a transformação de um ponto cartesiano para a tela pode ser escrita como:

```text
┌ screenX ┐   ┌ scale    0       width/2  ┐ ┌ x ┐
│ screenY │ = │ 0       -scale   height/2 │ │ y │
└    1    ┘   └ 0        0       1        ┘ └ 1 ┘
```

A matriz combina escala, reflexão do eixo Y e translação da origem para o centro da área. A matriz inversa desfaz essas operações na ordem inversa: desloca o centro até a origem da tela, remove a escala e reverte a orientação vertical.

## Canvas e plano cartesiano

| Aspecto | Plano cartesiano | Canvas |
| --- | --- | --- |
| Origem | Centro, por convenção desta visualização | Canto superior esquerdo |
| Eixo X | Cresce para a direita | Cresce para a direita |
| Eixo Y | Cresce para cima | Cresce para baixo |
| Unidade | Unidade matemática | Pixel físico ou lógico |

O desenho usa as dimensões CSS do Canvas como coordenadas lógicas. A resolução interna é multiplicada pelo `devicePixelRatio` da tela e o contexto aplica a mesma transformação; assim, o desenho permanece nítido em telas de alta densidade sem alterar as fórmulas matemáticas.

## Arquivos criados e modificados

- `src/types/geometry.ts`: define `Point2D` e `CoordinateSystemConfig`.
- `src/graphics/coordinateSystem.ts`: contém as funções puras `mathToCanvas` e `canvasToMath`.
- `src/components/BezierCanvas.tsx`: mede o contêiner, configura a densidade de pixels, desenha a grade, os eixos, a origem e os rótulos, além de converter a posição do cursor.
- `src/App.tsx`: apresenta a identidade visual inicial e integra o componente.
- `src/App.css` e `src/index.css`: definem layout, tema escuro, responsividade, tipografia e estados de foco.

## Decisões técnicas

- A matemática fica isolada em funções puras, sem dependência do DOM ou do React.
- `width`, `height` e `scale` são explícitos na configuração das conversões; o componente usa escala inicial de 40 pixels por unidade.
- As conversões rejeitam coordenadas ou dimensões não finitas, escala não positiva e resultados que excedam a faixa numérica de ponto flutuante.
- O espaçamento da grade escolhe passos de 1, 2 ou 5 vezes uma potência de dez, mantendo os intervalos legíveis em áreas de diferentes dimensões.
- `ResizeObserver` acompanha o tamanho do contêiner. A resolução do bitmap acompanha `window.devicePixelRatio` e as coordenadas dos ponteiros continuam em pixels CSS.
- O Canvas tem um rótulo acessível; a posição do cursor aparece no rodapé sem anúncio contínuo por leitor de tela.
- Não foram adicionadas dependências.

## Procedimentos de validação

1. Execute `npm run build` para verificar os tipos TypeScript e gerar a aplicação de produção.
2. Execute `npm run lint` para verificar as regras ESLint.
3. Verifique as conversões com configuração `{ width: 800, height: 600, scale: 40 }`:
   - `(0, 0)` deve mapear para `(400, 300)`.
   - `(2, 3)` deve mapear para `(480, 180)`.
   - `(-2, -3)` deve mapear para `(320, 420)`.
   - Converter os pontos resultantes de volta deve recuperar os pontos originais, salvo tolerância de ponto flutuante.
4. No navegador, redimensione a janela e mova o cursor pelo Canvas. Confirme a centralização dos eixos, a nitidez da grade, a leitura das coordenadas e a adaptação do layout em telas estreitas.
