# Etapa 21 — Reformulação visual do Bézier Lab

## Motivação e referência

A edição Academic Edition aproxima a interface do material acadêmico do seminário, reforçando a leitura do plano, dos controles e das demonstrações matemáticas. A referência analisada foi `apresentacao/referencia/Apresentacao_Curvas_de_Bezier.html`. O HTML da apresentação permaneceu sem alterações.

O CSS da referência usa uma grade de 32 px, superfícies claras, bordas finas, Bitter nos títulos, DM Sans nos controles e Crimson Text nas fórmulas. As famílias e os valores de cor foram extraídos diretamente do arquivo. A aplicação mantém fontes locais e não busca fontes em serviços externos.

## Paleta e tipografia

| Token | Valor | Aplicação |
| --- | --- | --- |
| `--paper` | `#ECEFF1` | fundo da página |
| `--paper2` | `#F6F7F8` | canvas, controles e painéis |
| `--grid` | `#DDE3E7` | grade de 32 px |
| `--line` | `#C9D1D7` | bordas e divisores |
| `--ink` | `#232830` | texto principal |
| `--muted` | `#66707B` | texto secundário e eixos |
| `--faint` | `#9AA3AD` | elementos auxiliares |
| `--curve` | `#2F5D7C` | curva e ações principais |
| `--point` | `#B07D2B` | pontos de controle e marcador móvel |
| `--lv1` | `#6E8B74` | primeiro nível de De Casteljau |
| `--lv2` | `#A46D76` | segundo nível e prévia transformada |
| `--lv3` | `#7A6A9B` | terceiro nível e tangente |

Os tokens ficam em `src/index.css`. O Canvas lê os mesmos valores computados pelo CSS. Títulos usam Bitter; conteúdo e controles, DM Sans; fórmulas e matrizes, Crimson Text; código SVG, DejaVu Sans Mono ou Consolas. Os WOFF2 foram extraídos da referência e os avisos SIL Open Font License 1.1 estão em `src/assets/fonts/`.

## Organização visual

Em telas largas, o canvas ocupa a coluna principal, com controles dos pontos e animação ao lado. Resultados e painéis de fundamentos, De Casteljau, matrizes, transformações e SVG ficam abaixo em painéis expansíveis. Em telas estreitas, os elementos se empilham. O modo apresentação amplia o canvas e a tipografia, mantendo painéis e controles acessíveis; a tela cheia continua disponível.

O cabeçalho apresenta a identidade do laboratório, o subtítulo acadêmico, link do GitHub, controles de apresentação e a versão publicada `v1.0.0`. A edição em avaliação não foi publicada nem recebeu novo número de release.

## Componentes e comparação

| Antes | Depois |
| --- | --- |
| Interface escura, gradiente e painéis com contraste alto | Papel cinza claro, grade discreta de 32 px e contornos suaves |
| Canvas escuro com cores neon para curva e marcadores | Plano claro com tokens da apresentação, eixos sutis, curva azul petróleo e controles ocre |
| Canvas centralizado em uma coluna estreita | Canvas prioritário em layout de duas colunas, responsivo para telas menores |
| Fórmulas e matrizes em caixas escuras e tipografia monoespaçada | Fórmulas serifadas com filete azul e matrizes com notação editorial |
| Cabeçalho de produto | Cabeçalho de laboratório com identificação acadêmica, GitHub, versão e apresentação |

As linhas tracejadas separam o polígono de controle e a prévia transformada da curva original. Rótulos e marcadores continuam identificando as construções auxiliares; os níveis usam a paleta lv1–lv3. Nenhum cálculo ou coordenada foi alterado.

## Funcionalidades e escopo preservados

Interpolação linear, curvas Bézier de graus 1 a 3, Bernstein, De Casteljau, comparação e representação matricial, transformações afins e invariância, edição e arraste dos pontos, derivadas e tangente, animação por parâmetro ou comprimento de arco, métricas de velocidade e distância, exportação SVG, modo apresentação e tela cheia permanecem ligados aos mesmos componentes e algoritmos.

`src/mathematics/` permaneceu intacto. O roteiro acadêmico não contém referências numéricas a linhas de código, portanto não foi necessário atualizar intervalos. A produção do vídeo demonstrativo foi cancelada na etapa 22; os arquivos de produção listados naquele relatório foram removidos, enquanto a apresentação HTML e a pasta de referência foram preservadas.

## Validação

- `npm run lint`: aprovado.
- `npm test`: 14 arquivos e 97 testes aprovados.
- `npm run build`: aprovado; bundles e quatro fontes locais gerados.
- `git diff --check`: aprovado antes da última alteração simples do Canvas; repetido na verificação final.
- `npm audit`: aprovado; `found 0 vulnerabilities` (executado com acesso de rede autorizado, após falha de DNS no sandbox).
- Resoluções 1920 × 1080, 1280 × 720, 768 × 1024 e 390 × 844: não capturadas. O Firefox disponível é um launcher Snap que aborta porque o serviço AppArmor/snap-confine não está ativo neste ambiente. Não foi possível observar a aplicação ou erros do console via navegador automatizado.

## Evidências e execução local

O servidor Vite está iniciado para avaliação em `http://127.0.0.1:5173/bezier-lab/`. Nenhuma captura foi fabricada. A revisão visual manual no navegador do usuário deve cobrir as quatro resoluções e os estados de curva, construção, matriz, transformação, animação e apresentação.

## Versionamento e publicação

Branch de trabalho: `design/academic-edition`. A tag `v1.0.0` permanece presente e inalterada. Não houve commit, push, alteração de release ou publicação.
