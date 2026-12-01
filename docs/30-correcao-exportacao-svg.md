# Etapa 30 — Correção da exportação SVG

**Projeto:** Bézier Lab — Academic Edition  
**Versão candidata:** v1.1.1  
**Estado:** publicação da v1.1.1 em andamento.

## Diagnóstico

O exportador anterior usava a largura e a altura matemáticas do `viewBox` como `width` e `height` físicos do documento. Também definia os traços e os marcadores em unidades matemáticas fixas. Assim, uma curva pequena podia gerar um SVG com dimensões físicas minúsculas e elementos gráficos quase invisíveis ao abrir o arquivo diretamente no navegador. Curvas grandes, por sua vez, podiam produzir dimensões físicas excessivas.

Uma reprodução com os pontos `(0, 0)` e `(1, 0)` resulta, pela regra de margem anterior, em um SVG de apenas `1.24 × 1.24` unidades físicas, com traço de `0.06` unidade. Em visualização normal de navegador, o documento fica praticamente imperceptível. O problema está no tamanho físico e na espessura resultantes, não na geometria do comando `M/L`.

## Correção

- `viewBox` e os comandos da curva continuam derivados da geometria dos pontos.
- As dimensões físicas usam 1000 px no maior lado e mantêm a proporção do `viewBox`.
- Traço da curva, polígono e pontos têm tamanhos proporcionais ao quadro visual.
- A paleta usa curva `#2F5D7C`, controles `#B07D2B` e polígono `#66707B`.
- O SVG mantém fundo transparente. A prévia usa um quadriculado apenas na interface para tornar essa transparência perceptível.
- Coordenadas extremas são escaladas por um fator uniforme quando operações de extensão poderiam exceder a faixa finita de `Number`; isso mantém a geometria relativa sem gerar `NaN` ou `Infinity` no arquivo.
- A aba de exportação mostra a prévia atualizada com os pontos e com a opção de controles. Copiar, baixar e exibir o código continuam disponíveis.

## Cobertura de regressão

Os testes cobrem Bézier de graus 1, 2 e 3, coordenadas pequenas, curvas horizontais e verticais, pontos coincidentes, coordenadas extremas e exportação com e sem os elementos de controle. Eles verificam também as dimensões físicas, as cores e a ausência de valores não finitos.

## Validação

- `npm run lint`: passou.
- `npm test`: passou, 101 testes em 14 arquivos; os 97 testes da base anterior continuam passando e foram acrescentados 4 casos de regressão.
- `npm run build`: passou.
- `npm audit`: passou, zero vulnerabilidades.
- `git diff --check`: passou.
- O servidor local do Vite está disponível em `http://127.0.0.1:5173/bezier-lab/`. A abertura automatizada no Firefox não foi possível: o Firefox instalado via Snap encerrou com erro de confinamento porque `snapd.apparmor` não está ativo no ambiente.
