# Etapa 15 — Interface e experiência do usuário

## Organização e acessibilidade

A demonstração preserva o tema escuro, a grade cartesiana e as cores existentes. Os controles de modo e pontos permanecem próximos ao Canvas; a área de aplicações mantém ações de reprodução, pausa, reinício, velocidade, duração e opções de visualização. Informações de derivada, orientação e comprimento aparecem como valores associados ao mesmo `t` do slider.

Canvas identifica original e prévia com cores distintas. A orientação usa uma nave geométrica; quando a derivada é nula, um marcador neutro comunica a ausência de direção. Rótulos do Canvas aumentam no modo apresentação. Botões, seletores, caixas e ranges são elementos HTML nativos, têm rótulos, estados e foco visível por teclado. Mensagens de exportação e de tela cheia usam regiões `status`. O efeito decorativo da interface respeita `prefers-reduced-motion`.

## Exportação SVG

`src/graphics/svgExport.ts` valida os controles e gera um caminho vetorial nativo: `M` seguido de `L` para grau 1, `Q` para grau 2 ou `C` para grau 3. As coordenadas matemáticas têm eixo y para cima, enquanto o SVG tem y para baixo; a exportação converte y usando o limite superior do `viewBox`. O retângulo é calculado a partir dos controles, que contêm a curva em seu fecho convexo, com margem proporcional e dimensão mínima para casos degenerados. O painel permite inspecionar e copiar o código, baixar arquivo `.svg` e incluir ou ocultar polígono e pontos de controle.

O arquivo usa elementos `path`, `polyline` e `circle` nativos do SVG. Ele representa a geometria vetorial diretamente; a aplicação, em paralelo, calcula a curva com Bernstein, De Casteljau, matriz ou avaliação própria, não por comandos de desenho de curva do Canvas.

## Modo apresentação

“Modo apresentação” expande a área de conteúdo e o Canvas, esconde a introdução, painéis matemáticos secundários, resumo conceitual e rodapé; os controles de curva e o painel de aplicação continuam acessíveis. A ação “Tela cheia” usa a Fullscreen API quando o navegador permite. O botão de apresentação só altera o layout: não modifica pontos, `t`, transformações nem opções matemáticas. As duas ações podem ser encerradas separadamente.

## Decisões, limitações e validação

Não foram adicionadas dependências. A geometria vetorial usa as matrizes de base já implementadas e suas bases são compatíveis com `T=[tⁿ,…,t,1]`; testes comparam `T·M` aos pesos Bernstein para graus 1–3. O `viewBox` usa os limites dos controles, o que assegura margem suficiente mas pode deixar espaço extra quando controles são ocultados. A resolução do comprimento de arco é finita. O Fullscreen API pode não estar disponível ou ser recusado; nesse caso, o layout de apresentação continua ativo e uma mensagem informa a limitação.

Validação automatizada: `npm run build`, `npm run lint`, `npm test`, `npm audit`, `npm audit --omit=dev` e `git diff --check`. Validação visual sugerida: testar no navegador em desktop e celular; usar teclado para percorrer botões, ranges e seções; ampliar e sair da apresentação e da tela cheia; exportar graus 1, 2 e 3 com e sem controles; conferir curvas negativas e degeneradas; reproduzir, pausar e alterar coordenadas durante a animação. Os testes Vitest não substituem esse teste manual do navegador.
