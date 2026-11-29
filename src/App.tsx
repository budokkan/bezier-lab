import { useState } from 'react';
import BezierCanvas from './components/BezierCanvas';
import { lerp } from './mathematics/interpolation';
import { displacement, distance } from './mathematics/vectors';
import type { Point2D } from './types/geometry';
import './App.css';

const INITIAL_A: Point2D = { x: -6, y: -2 };
const INITIAL_B: Point2D = { x: 6, y: 3 };

function formatNumber(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return Object.is(rounded, -0) ? '0' : String(rounded);
}

function App() {
  const [pointA, setPointA] = useState<Point2D>(INITIAL_A);
  const [pointB, setPointB] = useState<Point2D>(INITIAL_B);
  const [inputValues, setInputValues] = useState({
    ax: String(INITIAL_A.x), ay: String(INITIAL_A.y),
    bx: String(INITIAL_B.x), by: String(INITIAL_B.y),
  });
  const [t, setT] = useState(0.5);

  const vectorAB = displacement(pointA, pointB);
  const lengthAB = distance(pointA, pointB);
  const interpolatedPoint = lerp(pointA, pointB, t);

  function updateCoordinate(key: keyof typeof inputValues, value: string) {
    setInputValues((current) => ({ ...current, [key]: value }));
    if (value.trim() === '') return;
    const numericValue = Number(value);
    if (!Number.isFinite(numericValue)) return;

    if (key === 'ax' || key === 'ay') {
      setPointA((current) => ({ ...current, [key === 'ax' ? 'x' : 'y']: numericValue }));
    } else {
      setPointB((current) => ({ ...current, [key === 'bx' ? 'x' : 'y']: numericValue }));
    }
  }

  function restoreValues() {
    setPointA(INITIAL_A);
    setPointB(INITIAL_B);
    setInputValues({ ax: '-6', ay: '-2', bx: '6', by: '3' });
    setT(0.5);
  }

  const coordinateInput = (label: string, key: keyof typeof inputValues) => {
    const invalid = inputValues[key].trim() === '' || !Number.isFinite(Number(inputValues[key]));
    return (
      <label className="coordinate-field">
        <span>{label}</span>
        <input
          type="number"
          step="any"
          value={inputValues[key]}
          aria-invalid={invalid}
          aria-describedby={invalid ? 'coordinate-error' : undefined}
          onChange={(event) => updateCoordinate(key, event.target.value)}
        />
      </label>
    );
  };

  const hasInvalidInput = Object.values(inputValues).some(
    (value) => value.trim() === '' || !Number.isFinite(Number(value)),
  );

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#inicio" aria-label="Bézier Lab, início">
          <span className="brand-mark" aria-hidden="true">B</span>
          <span>Bézier <strong>Lab</strong></span>
        </a>
        <div className="stage-label">
          <span className="status-dot" aria-hidden="true" />
          ETAPAS 04–05 <span className="stage-divider">/</span> VETORES · LERP
        </div>
      </header>
      <div className="page-content" id="inicio">
        <section className="intro" aria-labelledby="page-title">
          <p className="eyebrow">ÁLGEBRA LINEAR · COMPUTAÇÃO GRÁFICA</p>
          <h1 id="page-title">Do vetor ao ponto interpolado.</h1>
          <p className="intro-copy">
            Explore o deslocamento entre dois pontos e acompanhe P(t) percorrer
            o segmento. Ajuste as coordenadas ou mova o controle de progresso.
          </p>
        </section>

        <BezierCanvas pointA={pointA} pointB={pointB} interpolatedPoint={interpolatedPoint} />

        <section className="workspace-panel" aria-labelledby="controls-title">
          <div className="section-heading">
            <div><p className="eyebrow">PARÂMETROS</p><h2 id="controls-title">Pontos e interpolação</h2></div>
            <button className="restore-button" type="button" onClick={restoreValues}>Restaurar valores</button>
          </div>
          <div className="points-inputs">
            <fieldset className="point-fieldset point-a-fields">
              <legend>Ponto inicial A</legend>
              {coordinateInput('x', 'ax')}
              {coordinateInput('y', 'ay')}
            </fieldset>
            <fieldset className="point-fieldset point-b-fields">
              <legend>Ponto final B</legend>
              {coordinateInput('x', 'bx')}
              {coordinateInput('y', 'by')}
            </fieldset>
          </div>
          {hasInvalidInput && <p className="validation-message" id="coordinate-error" role="status">Informe um número válido para atualizar as coordenadas.</p>}
          <div className="slider-row">
            <label htmlFor="interpolation-t">Parâmetro <strong>t</strong></label>
            <input
              id="interpolation-t"
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={t}
              onChange={(event) => setT(Number(event.target.value))}
              aria-valuetext={`${Math.round(t * 100)} por cento`}
            />
            <output htmlFor="interpolation-t">{t.toFixed(2)} <span>· {Math.round(t * 100)}%</span></output>
          </div>
        </section>

        <section className="math-panel" aria-labelledby="math-title" aria-live="polite">
          <div className="section-heading">
            <div><p className="eyebrow">LEITURA MATEMÁTICA</p><h2 id="math-title">Interpolação linear</h2></div>
          </div>
          <div className="math-values">
            <div className="math-value"><span>A</span><strong>({formatNumber(pointA.x)}, {formatNumber(pointA.y)})</strong></div>
            <div className="math-value"><span>B</span><strong>({formatNumber(pointB.x)}, {formatNumber(pointB.y)})</strong></div>
            <div className="math-value"><span>Vetor AB</span><strong>({formatNumber(vectorAB.x)}, {formatNumber(vectorAB.y)})</strong></div>
            <div className="math-value"><span>Distância |AB|</span><strong>{formatNumber(lengthAB)}</strong></div>
            <div className="math-value"><span>Parâmetro t</span><strong>{t.toFixed(2)}</strong></div>
            <div className="math-value result-value"><span>P(t)</span><strong>({formatNumber(interpolatedPoint.x)}, {formatNumber(interpolatedPoint.y)})</strong></div>
          </div>
          <div className="formula-block">
            <span>FÓRMULA</span>
            <p>P(t) = (1 − t)A + tB</p>
            <span>SUBSTITUIÇÃO ATUAL</span>
            <p>P({t.toFixed(2)}) = ({formatNumber(pointA.x)}, {formatNumber(pointA.y)}) + {t.toFixed(2)} · ({formatNumber(vectorAB.x)}, {formatNumber(vectorAB.y)}) = ({formatNumber(interpolatedPoint.x)}, {formatNumber(interpolatedPoint.y)})</p>
          </div>
        </section>

        <section className="concept-strip" aria-label="Resumo das operações vetoriais e da interpolação">
          <article><span className="concept-number">04</span><div><h3>Vetor de deslocamento</h3><p>AB = B − A indica direção e distância entre as posições.</p></div></article>
          <article><span className="concept-number">05</span><div><h3>Interpolação linear</h3><p>t entre 0 e 1 percorre o segmento de A até B.</p></div></article>
          <article><span className="concept-number">∞</span><div><h3>Próximo passo</h3><p>Combinações lineares como base das curvas de Bézier.</p></div></article>
        </section>
      </div>
      <footer className="page-footer">
        <span>LABORATÓRIO DE COMPUTAÇÃO GRÁFICA</span>
        <span>VETORES <span className="footer-separator">·</span> INTERPOLAÇÃO 2D</span>
      </footer>
    </main>
  );
}

export default App;
