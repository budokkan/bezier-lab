# Etapa 11 — Manipulação de pontos de controle

## Interação com o Canvas

O Canvas usa Pointer Events para mouse, toque e caneta digital. No `pointerdown`, a posição do ponteiro é medida em pixels CSS a partir do retângulo do Canvas. A função pura `findControlPointAtPosition` projeta os controles com `mathToCanvas`, mede a distância euclidiana e seleciona o controle mais próximo dentro de um raio de 18 pixels CSS.

Quando controles coincidem, um clique seleciona um e cliques subsequentes no mesmo local alternam entre os controles sobrepostos. Isso torna pontos coincidentes selecionáveis, em vez de sempre capturar o primeiro.

Depois da seleção, o Canvas captura o ponteiro. Cada `pointermove` converte a posição relativa para coordenadas matemáticas com `canvasToMath`, atualiza o ponto ativo, os campos numéricos, a curva, os níveis e os painéis em tempo real. A posição é limitada à área visível com margem de 8 pixels CSS, mantendo o centro do controle dentro da tela.

`pointerup`, `pointercancel` e `lostpointercapture` encerram a captura e o estado de arraste. A captura mantém o movimento associado ao Canvas mesmo quando o ponteiro sai do elemento. `touch-action: none` na área do Canvas evita que um gesto de arraste vire rolagem da página durante a manipulação.

## Conversão e densidade de pixels

O Canvas usa dimensões CSS para geometria lógica e aplica `devicePixelRatio` somente ao bitmap interno. Eventos de ponteiro e o raio de seleção também usam pixels CSS; por isso a escala de alta densidade não multiplica a posição nem o raio. A conversão de volta ao plano cartesiano continua centralizando a origem e invertendo o eixo vertical como nas etapas anteriores.

Os pontos editáveis continuam disponíveis em campos numéricos acessíveis. Se um campo está vazio ou contém valor inválido, mantém-se a última coordenada matemática válida até a correção; um arraste do respectivo ponto grava novas coordenadas nos dois campos daquele ponto.

## Arquitetura

`BezierCanvas` cuida dos eventos, captura do ponteiro, renderização e conversões. `pointerInteraction.ts` contém as operações geométricas puras de hit testing e limitação do ponto em pixels. O componente raiz mantém coordenadas por modo e as atualiza imutavelmente. Os módulos de Bernstein e De Casteljau recalculam a geometria resultante; os componentes de painel mostram os valores.

O controle selecionado recebe um contorno visual e a seção de configuração indica seu nome. A opção de construção controla somente os níveis intermediários; a curva principal permanece visível.

## Decisões e limitações

- O raio de seleção é 18 pixels CSS e a margem durante o arraste é 8 pixels CSS.
- Se dois pontos estão sobrepostos, a seleção cíclica é usada para que ambos possam ser movidos.
- O arraste não altera o parâmetro `t`, não usa snapping e não introduz animação.
- A geometria fora dos limites pode ser informada pelos campos numéricos; durante o arraste, o centro do ponto é limitado ao Canvas.
- Os campos numéricos permanecem como alternativa acessível ao ponteiro. Não há arraste por teclado nesta etapa.

## Testes e validação

Testes unitários cobrem ponto mais próximo, raio de seleção, controles coincidentes, margem visível, De Casteljau e suas propriedades matemáticas. Esses testes não simulam eventos de navegador nem substituem a validação manual de mouse, touch e caneta.

Para validação visual e manual, execute `npm run dev`; alterne a construção, mova `t`, arraste cada ponto em mouse e toque, teste os controles coincidentes, arraste além dos limites, cancele o gesto e confirme a continuidade da edição pelos campos numéricos. Repita em tela estreita e em display de alta densidade. Confirme que a curva, o painel Bernstein e os níveis se atualizam durante o movimento.
