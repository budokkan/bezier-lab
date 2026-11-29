import BezierCanvas from './components/BezierCanvas';
import './App.css';

function App() {
  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#inicio" aria-label="Bézier Lab, início">
          <span className="brand-mark" aria-hidden="true">B</span>
          <span>Bézier <strong>Lab</strong></span>
        </a>
        <div className="stage-label">
          <span className="status-dot" aria-hidden="true" />
          ETAPA 03 <span className="stage-divider">/</span> SISTEMA DE COORDENADAS
        </div>
      </header>
      <div className="page-content" id="inicio">
        <section className="intro" aria-labelledby="page-title">
          <p className="eyebrow">ÁLGEBRA LINEAR · COMPUTAÇÃO GRÁFICA</p>
          <h1 id="page-title">O espaço onde a matemática ganha forma.</h1>
          <p className="intro-copy">
            Explore a relação entre o plano cartesiano e a tela. Cada ponto matemático
            encontra sua posição no Canvas por uma transformação de escala e origem.
          </p>
        </section>
        <BezierCanvas />
        <section className="concept-strip" aria-label="Resumo do sistema de coordenadas">
          <article>
            <span className="concept-number">01</span>
            <div><h3>Origem central</h3><p>O ponto (0, 0) fica no centro do plano.</p></div>
          </article>
          <article>
            <span className="concept-number">02</span>
            <div><h3>Eixo Y invertido</h3><p>No Canvas, valores positivos descem na tela.</p></div>
          </article>
          <article>
            <span className="concept-number">03</span>
            <div><h3>Escala uniforme</h3><p>Uma unidade matemática equivale a 40 pixels.</p></div>
          </article>
        </section>
      </div>
      <footer className="page-footer">
        <span>LABORATÓRIO DE COMPUTAÇÃO GRÁFICA</span>
        <span>PLANO CARTESIANO <span className="footer-separator">·</span> CANVAS 2D</span>
      </footer>
    </main>
  );
}

export default App;
