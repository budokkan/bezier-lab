# Changelog

Todas as mudanças notáveis do Bézier Lab são registradas aqui.

## [1.1.1] — 2026-12-01

Correção da exportação SVG, com dimensões físicas adequadas para visualização direta e prévia integrada.

### Corrigido e aprimorado

- Dimensões físicas do SVG separadas do `viewBox`: maior lado de 1000 px, com proporção preservada.
- Traços e marcadores proporcionais à escala visual, com a paleta definida para curva e elementos de controle.
- Coordenadas extremas e curvas degeneradas tratadas sem valores não finitos.
- Prévia SVG atualizada em tempo real na aba de exportação; copiar, baixar e visualizar o código foram preservados.
- Regressões cobertas por testes para curvas lineares, quadráticas, cúbicas, horizontais, verticais, coincidentes e com/sem controles.

### Preservação e validação

- Algoritmos em `src/mathematics/` preservados; layout geral não alterado.
- 101 testes aprovados em 14 arquivos, incluindo os 97 da versão anterior.
- Lint, build, auditoria de dependências e `git diff --check` aprovados; auditoria encontrou zero vulnerabilidades.
- Validação manual no Firefox confirmou exportações lineares e cúbicas. A abertura automatizada no Firefox não estava disponível no ambiente de execução por uma falha de confinamento do pacote Snap.
- Ver [documentação da correção e publicação](docs/30-correcao-exportacao-svg.md).

## [1.1.0] — 2026-11-30

Academic Edition: reformulação editorial da interface e reorganização da bancada matemática, sem alterações nos algoritmos.

### Incluído e aprimorado

- Nova identidade acadêmica com fundo quadriculado, superfícies claras, azul petróleo, dourado ocre e fontes Bitter, DM Sans e Crimson Text.
- Fontes WOFF2 locais e licenças SIL OFL preservadas, sem requisições a serviços de fontes externos.
- Layout desktop em duas colunas com Canvas sticky, controles e resultados próximos da curva e adaptação para tablet e celular.
- Navegação acessível por abas e teclado, preservando os estados dos painéis.
- Melhorias de legibilidade, distribuição de rótulos no Canvas, matrizes e modo de apresentação.
- Organização das transformações geométricas, animação e exportação SVG na bancada de trabalho.
- Limpeza de assets padrão sem uso, estilos/componentes obsoletos e arquivos da produção de vídeo cancelada. Exclusões registradas em [docs/22-limpeza-organizacao.md](docs/22-limpeza-organizacao.md).
- Documentação das etapas de reformulação, refinamento visual e reorganização ergonômica.
- Versão alinhada a `1.1.0`; build preserva a base `/bezier-lab/` do GitHub Pages.

### Preservação e validação

- Algoritmos matemáticos e 97 testes automatizados em 14 arquivos preservados.
- Apresentação HTML coletiva mantida apenas como referência local; não faz parte do versionamento nem da publicação.
- Resultados e limitações da publicação registrados em [docs/25-publicacao-academic-edition.md](docs/25-publicacao-academic-edition.md).

## [1.0.0] — 2026-11-29

Primeira versão do Bézier Lab, publicada no GitHub Pages.

### Incluído

- Laboratório interativo de álgebra linear e computação gráfica com Canvas 2D.
- Operações vetoriais, LERP, curvas de Bézier de graus 1 a 3, Bernstein e De Casteljau.
- Avaliação matricial, transformações geométricas, derivadas, animação e comprimento de arco aproximado.
- Exportação SVG, controles interativos e modo de apresentação.
- Documentação acadêmica e validação automatizada com Vitest.
- Build configurado para servir em `/bezier-lab/` e workflow de GitHub Actions para validar e publicar no GitHub Pages.
- Aplicação disponível em <https://budokkan.github.io/bezier-lab/>.

### Segurança

- Vitest atualizado para a linha 4 para corrigir vulnerabilidades identificadas em dependências de desenvolvimento. Consulte [segurança das dependências](docs/05.1-seguranca-dependencias.md) para versões e validações registradas.

### Licença

- Mantida a licença MIT existente.
