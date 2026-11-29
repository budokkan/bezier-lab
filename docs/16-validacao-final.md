# Etapa 16 — Validação final e homologação técnica

## Parecer executivo

**APROVADO COM RESSALVAS — apto com ressalvas para publicação do código-fonte; não homologado ainda para GitHub Pages.** Build, lint, testes e auditorias de dependências passaram. Uma sessão real de Firefox headless confirmou os fluxos principais de Canvas, teclado, animação, troca de curva, edição, painéis, transformação de apresentação e geração SVG. A gravação do arquivo SVG não foi confirmada nesse Firefox headless: nem uma transferência mínima de texto por Blob foi persistida pelo ambiente. A versão/rota de produção do GitHub Pages e as verificações em larguras menores que 500 px também continuam pendentes.

Não houve commit, push ou publicação.

## Objetivo, escopo e metodologia

Esta auditoria verificou arquitetura, matemática, interface, ciclo de animação, exportação SVG, segurança e preparação para publicação, sem adicionar funcionalidades. Foram lidos os módulos, componentes, testes, configurações, documentação, README e estado do Git; executaram-se os comandos definidos abaixo e uma sessão temporária de Firefox através do `geckodriver` já disponível no ambiente. Não foram instaladas ferramentas nem dependências. O script WebDriver usado para a sessão ficou em `/tmp` e não foi adicionado ao projeto.

No início da etapa, o branch era `main`, com alterações locais não commitadas das etapas 14 e 15. Essas alterações foram mantidas. As correções desta auditoria foram sobrepostas ao mesmo working tree.

## Arquitetura — APROVADO COM RESSALVAS

- `src/mathematics/` contém funções puras e independentes de React/DOM para vetores, curvas, derivadas, comprimento, matrizes e transformações.
- `src/graphics/` contém conversões, interação geométrica e exportação SVG.
- `src/components/` separa Canvas, controles e painéis. `App.tsx` coordena o estado e a composição da demonstração; por concentrar todos os modos e controles, é o ponto de maior acoplamento, mas a auditoria não identificou motivo para uma refatoração estrutural nesta entrega.
- Build TypeScript e ESLint passaram; não foram encontrados `TODO`, `FIXME`, chamadas `console` ou uso do tipo TypeScript `any`. O texto `step="any"` em campos numéricos não é uso do tipo `any`.
- Não foram identificados imports não usados pelo lint. Há arquivos estáticos sem referências encontradas na aplicação: `src/assets/hero.png`, `src/assets/react.svg`, `src/assets/vite.svg` e `public/icons.svg`. Foram mantidos por não afetarem a execução; podem ser removidos em uma limpeza futura caso não sejam recursos reservados.

## Auditoria matemática — APROVADO COM RESSALVAS

| Área | Resultado e evidência |
| --- | --- |
| Coordenadas | `mathToCanvas` e `canvasToMath` implementam centro no Canvas e inversão do eixo Y. A auditoria acrescentou validação de coordenadas/dimensões finitas, escala positiva e resultado finito. Os testes cobrem origem, coordenadas positivas e negativas, ida e volta e configurações inválidas. |
| Vetores e LERP | Operações vetoriais são puras; `normalize` devolve o vetor nulo sem inventar direção. A forma ponderada de LERP evita o overflow intermediário de `B−A` para extremos finitos opostos. Foram acrescentados testes para esse caso e entradas/resultados não finitos. |
| Bernstein | `b(i,n,t)=C(n,i)tⁱ(1−t)ⁿ⁻ⁱ`; a soma dos pesos é testada em graus 0, 1, 2, 3, 8, 32 e 1024, em `t=0,37`. |
| Bézier e De Casteljau | Avaliações e comparações cobrem graus 1, 2 e 3, extremos, parâmetros internos, coordenadas negativas, controles coincidentes e entradas inválidas. |
| Matrizes | `T=[tⁿ,…,t,1]` é compatível com as matrizes de base. O teste verifica `T·M` contra os pesos Bernstein nos graus 1–3 e cinco valores de `t`. |
| Transformações e invariância | Matrizes homogêneas usam coordenadas coluna e composição documentada. Testes cobrem transformações, pivôs e a igualdade `F(B(t))=B_F(t)` nos três graus. |
| Derivada e tangente | Os controles derivados são `n(Pᵢ₊₁−Pᵢ)`. A orientação é indefinida para tangentes nulas ou numericamente nulas; testes cobrem curvas e pontos coincidentes, limites, ângulo e magnitude. |
| Comprimento de arco | Comprimento é soma de segmentos entre 360 intervalos no uso da interface. Testes cobrem linha, acumulação, conversão/interpolação, limites e comprimento zero. Não é comprimento analítico nem tem limite de erro garantido. |
| Comparação numérica | A equivalência usa distância euclidiana e tolerância absoluta mais relativa. Os valores não são arredondados antes da comparação. |

**Limite de graus:** o avaliador Bernstein aceita grau até 1024, e os pesos têm teste nesse limite. Isso não significa que avaliação, matriz, De Casteljau, animação ou SVG tenham sido validados em todos os graus. As curvas da interface e os testes cruzados entre avaliadores cobrem graus 1, 2 e 3. A aritmética IEEE-754 ainda permite arredondamento e sub/sobrefluxo em graus ou coordenadas extremos.

## Interface, animação e segurança — APROVADO COM RESSALVAS

Foram verificadas por interação real no Firefox headless:

- Título, Canvas e backing store foram carregados; o Canvas expôs rótulo e papel acessíveis.
- O slider `t` respondeu à tecla de seta e avançou de `0,50` para `0,51`.
- Reproduzir avançou o parâmetro; pausar estabilizou o valor. Trocar de curva durante reprodução pausou e reiniciou em `t=0`.
- O painel matricial abriu e exibiu conteúdo; o painel SVG produziu caminho linear `M/L` e cúbico `M/C`, além de guias opcionais.
- Arrastar A no Canvas atualizou sua coordenada de `−6` para `−5`. Campo numérico vazio foi marcado inválido, novo valor limpou o erro e “Restaurar valores” restaurou A.
- O modo apresentação recolheu painéis secundários sem ocultar os controles essenciais. A Fullscreen API entrou e saiu com sucesso.
- Ao pedir viewport de 390 px, o Firefox headless manteve largura interna mínima de 500 px; nessa largura observada, `scrollWidth` (488 px) não excedeu a viewport (500 px). A faixa de 320–499 px não foi homologada.

O conteúdo dos painéis recolhidos agora permanece no DOM oculto, mantendo válido o destino de `aria-controls`. Foram removidos anúncios `aria-live` contínuos do cursor e dos valores atualizados a cada frame; o estado de reprodução continua anunciado. O Canvas tem nome acessível. O arraste dos pontos continua sendo por ponteiro; para uso por teclado, os mesmos pontos podem ser alterados nos campos numéricos.

O loop de animação mantém um identificador de `requestAnimationFrame` e o cleanup cancela o frame pendente. O modo visual mantém o slider e os valores derivados sincronizados nos testes acima. Não foi possível observar vazamentos de memória por inspeção automatizada; a limpeza do efeito é verificada por código, não por teste de stress longo.

## Exportação SVG — APROVADO COM RESSALVAS

Os testes unitários verificam comandos `M/L`, `M/Q` e `M/C`, coordenadas finitas, inversão de Y, `viewBox` com margem, curvas degeneradas, controles opcionais e ausência de mutação. O download usa URL temporária, remove o link inserido no DOM e revoga a URL após um atraso.

Na sessão Firefox, o status do painel confirmou que o clique iniciou o download, mas o arquivo não foi encontrado no diretório configurado. Um controle de transferência simples (`probe.txt`) também não foi persistido pela mesma configuração do Firefox headless. Portanto, **a gravação do arquivo não está validada** por esta sessão; precisa ser conferida em navegador interativo. A cópia para clipboard também depende de permissão/contexto seguro e não foi exercitada.

## Segurança — APROVADO

- `npm audit`: zero vulnerabilidades.
- `npm audit --omit=dev`: zero vulnerabilidades.
- Não foram encontrados arquivos `.env` no workspace nem padrões óbvios de tokens/credenciais nos arquivos de código examinados.
- `dist/` e `node_modules/` não são rastreados e estão cobertos pelo `.gitignore`.
- O `.gitignore` agora exclui `.env` e `.env.*`, mantendo a exceção `.env.example`. A exceção não adiciona um arquivo de ambiente ao projeto.
- Nenhuma dependência foi alterada.

## Problemas encontrados e correções

| Gravidade | Achado | Correção ou situação |
| --- | --- | --- |
| Média | Conversões cartesianas não rejeitavam escala zero/negativa ou valores não finitos. | Corrigido com validação explícita e testes. |
| Média | LERP calculava primeiro `B−A`, que podia transbordar com coordenadas finitas extremas e opostas. | Corrigido usando combinação ponderada, validação de entrada/resultado e testes. |
| Baixa | Painéis recolhidos removiam o elemento apontado por `aria-controls`. | Conteúdo permanece no DOM com atributo `hidden`. |
| Baixa | Regiões `aria-live` anunciavam valores que mudam a cada movimento/frame. | Removido anúncio contínuo; ações de status continuam anunciadas. |
| Baixa | `.gitignore` não cobria um `.env` sem sufixo `.local`; título do documento ainda mencionava a etapa 03. | Regras de ambiente e título corrigidos. |
| Baixa / pendente | Download SVG não foi confirmado no Firefox headless, e o controle de Blob de texto também falhou. | Link DOM e limpeza tardia implementados; comportamento real requer confirmação em navegador interativo. Não foi atribuído defeito ao código somente com essa evidência inconclusiva. |

Não foram encontrados resultados reprovados nos comandos automatizados. Os arquivos estáticos sem uso aparente foram registrados, sem remoção.

## Comandos e resultados

| Comando | Resultado obtido |
| --- | --- |
| `npm run build` | APROVADO; TypeScript e Vite produziram o build. |
| `npm run lint` | APROVADO; sem erros ou avisos. |
| `npm test` | APROVADO; 97 testes em 14 arquivos. Os 94 anteriores foram preservados e 3 testes de regressão foram acrescentados. |
| `npm audit` | APROVADO; 0 vulnerabilidades. |
| `npm audit --omit=dev` | APROVADO; 0 vulnerabilidades. |
| `git diff --check` | APROVADO; sem erros de whitespace. |
| `git status` | Branch `main`, alterações locais e arquivos não rastreados das etapas 14–16; nenhum commit foi criado. |

Os resultados são da execução desta etapa; as saídas não foram inventadas nem inferidas de execuções anteriores.

## Preparação para GitHub e GitHub Pages — APROVADO COM RESSALVAS

O README já descreve funcionalidades, instalação, execução, testes e organização do código; as documentações matemáticas das etapas 03–16 estão listadas. Para Pages ainda é preciso:

1. Configurar `base` do Vite para o caminho real do repositório caso seja publicado como projeto em `usuario.github.io/nome-do-repo/`.
2. Criar/configurar workflow GitHub Actions de build e publicação, incluindo permissões e origem Pages.
3. Escolher e adicionar uma licença se o projeto for oferecido para reutilização pública.
4. Confirmar o download SVG em navegador interativo e testar tamanhos reais de 320/390 px.
5. Decidir se os quatro assets sem referências devem ser removidos.

O projeto ainda não foi publicado nem configurado para deploy; não há workflow Pages no repositório.

## Checklist manual de homologação pendente

- [ ] Em Firefox/Chrome interativos, baixar o SVG linear, quadrático e cúbico; abrir os arquivos exportados e conferir tamanho, `viewBox`, cores e controles opcionais.
- [ ] Testar copiar código SVG em contexto HTTPS e confirmar a mensagem/fallback.
- [ ] Verificar larguras de 320, 375 e 390 px; conferir scroll horizontal, campos, legenda e Canvas.
- [ ] Usar teclado para percorrer todos os botões, ranges, campos e painéis; confirmar foco visível e edição completa dos controles sem arrastar.
- [ ] Testar pausas, loop e edição prolongada da curva em aba ativa e em segundo plano; observar responsividade e consumo de recursos.
- [ ] Definir licença, `base` e workflow Pages quando houver autorização para preparar publicação.

## Evidências

- Saídas reproduzíveis dos comandos registrados acima.
- Firefox headless + geckodriver local: interações documentadas nesta página.
- Captura de viewport reduzida criada em `/tmp/bezier-lab-mobile.png`; é temporária e não foi incluída no Git.
- O script WebDriver foi temporário e não está versionado. O teste de download não produziu arquivo no Firefox headless e é reportado como não confirmado.
