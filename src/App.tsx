import { useState } from 'react';
import BezierCanvas from './components/BezierCanvas';
import CurveControls from './components/CurveControls';
import DeCasteljauPanel from './components/DeCasteljauPanel';
import MathPanel from './components/MathPanel';
import { bernsteinWeights } from './mathematics/bernstein';
import { compareCurveEvaluations } from './mathematics/curveComparison';
import {
  cubicBezier,
  DEFAULT_BEZIER_SEGMENTS,
  evaluateBezier,
  linearBezier,
  quadraticBezier,
  sampleBezier,
} from './mathematics/bezier';
import { deCasteljauLevels, evaluateDeCasteljau } from './mathematics/deCasteljau';
import { lerp } from './mathematics/interpolation';
import type { CurveMode } from './types/bezier';
import type { Point2D } from './types/geometry';
import './App.css';

const DEFAULT_CONTROL_POINTS = {
  interpolation: [{ x: -6, y: -2 }, { x: 6, y: 3 }],
  linear: [{ x: -6, y: -2 }, { x: 6, y: 3 }],
  quadratic: [{ x: -6, y: 0 }, { x: 0, y: 6 }, { x: 6, y: 0 }],
  cubic: [{ x: -7, y: -3 }, { x: -4, y: 6 }, { x: 4, y: -6 }, { x: 7, y: 3 }],
} satisfies Record<CurveMode, Point2D[]>;

function copyPoints(mode: CurveMode): Point2D[] {
  return DEFAULT_CONTROL_POINTS[mode].map((point) => ({ ...point }));
}

function pointInputs(mode: CurveMode): string[] {
  return DEFAULT_CONTROL_POINTS[mode].flatMap((point) => [String(point.x), String(point.y)]);
}

function createControlPointState(): Record<CurveMode, Point2D[]> {
  return {
    interpolation: copyPoints('interpolation'),
    linear: copyPoints('linear'),
    quadratic: copyPoints('quadratic'),
    cubic: copyPoints('cubic'),
  };
}

function createInputState(): Record<CurveMode, string[]> {
  return {
    interpolation: pointInputs('interpolation'),
    linear: pointInputs('linear'),
    quadratic: pointInputs('quadratic'),
    cubic: pointInputs('cubic'),
  };
}

function evaluateMode(mode: CurveMode, points: readonly Point2D[], t: number): Point2D {
  const p0 = points[0]!;
  const p1 = points[1]!;
  switch (mode) {
    case 'interpolation': return lerp(p0, p1, t);
    case 'linear': return linearBezier(p0, p1, t);
    case 'quadratic': return quadraticBezier(p0, p1, points[2]!, t);
    case 'cubic': return cubicBezier(p0, p1, points[2]!, points[3]!, t);
  }
}

function App() {
  const [mode, setMode] = useState<CurveMode>('interpolation');
  const [pointsByMode, setPointsByMode] = useState<Record<CurveMode, Point2D[]>>(createControlPointState);
  const [inputsByMode, setInputsByMode] = useState<Record<CurveMode, string[]>>(createInputState);
  const [t, setT] = useState(0.5);
  const [showDeCasteljau, setShowDeCasteljau] = useState(false);
  const [selectedPointIndex, setSelectedPointIndex] = useState<number | null>(null);

  const controlPoints = pointsByMode[mode];
  const inputValues = inputsByMode[mode];
  const curvePoint = evaluateMode(mode, controlPoints, t);
  const bernsteinPoint = evaluateBezier(controlPoints, t);
  const casteljauLevels = deCasteljauLevels(controlPoints, t);
  const casteljauPoint = evaluateDeCasteljau(controlPoints, t);
  const curveComparison = compareCurveEvaluations(bernsteinPoint, casteljauPoint, controlPoints);
  const weights = bernsteinWeights(controlPoints.length - 1, t);
  const samples = mode === 'interpolation'
    ? Array.from({ length: DEFAULT_BEZIER_SEGMENTS + 1 }, (_, index) =>
      lerp(controlPoints[0]!, controlPoints[1]!, index / DEFAULT_BEZIER_SEGMENTS))
    : sampleBezier(controlPoints, DEFAULT_BEZIER_SEGMENTS);
  const hasInvalidInput = inputValues.some(
    (value) => value.trim() === '' || !Number.isFinite(Number(value)),
  );

  function handleCoordinateChange(valueIndex: number, value: string) {
    setInputsByMode((current) => ({
      ...current,
      [mode]: current[mode].map((item, index) => index === valueIndex ? value : item),
    }));
    if (value.trim() === '') return;
    const numericValue = Number(value);
    if (!Number.isFinite(numericValue)) return;

    const pointIndex = Math.floor(valueIndex / 2);
    const axis = valueIndex % 2 === 0 ? 'x' : 'y';
    setPointsByMode((current) => ({
      ...current,
      [mode]: current[mode].map((point, index) =>
        index === pointIndex ? { ...point, [axis]: numericValue } : point),
    }));
  }

  function handleControlPointDrag(index: number, point: Point2D) {
    const xIndex = index * 2;
    setPointsByMode((current) => ({
      ...current,
      [mode]: current[mode].map((controlPoint, pointIndex) =>
        pointIndex === index ? { ...point } : controlPoint),
    }));
    setInputsByMode((current) => ({
      ...current,
      [mode]: current[mode].map((value, valueIndex) => {
        if (valueIndex === xIndex) return String(point.x);
        if (valueIndex === xIndex + 1) return String(point.y);
        return value;
      }),
    }));
  }

  function handleModeChange(nextMode: CurveMode) {
    setMode(nextMode);
    setSelectedPointIndex(null);
  }

  function restoreCurrentMode() {
    setPointsByMode((current) => ({ ...current, [mode]: copyPoints(mode) }));
    setInputsByMode((current) => ({ ...current, [mode]: pointInputs(mode) }));
    setT(0.5);
    setSelectedPointIndex(null);
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#inicio" aria-label="Bézier Lab, início">
          <span className="brand-mark" aria-hidden="true">B</span>
          <span>Bézier <strong>Lab</strong></span>
        </a>
        <div className="stage-label">
          <span className="status-dot" aria-hidden="true" />
          ETAPAS 04–11 <span className="stage-divider">/</span> CURVAS DE BÉZIER
        </div>
      </header>

      <div className="page-content" id="inicio">
        <section className="intro" aria-labelledby="page-title">
          <p className="eyebrow">ÁLGEBRA LINEAR · COMPUTAÇÃO GRÁFICA</p>
          <h1 id="page-title">Dos pesos de Bernstein à curva.</h1>
          <p className="intro-copy">
            Compare interpolação linear e curvas de Bézier lineares, quadráticas
            e cúbicas. Edite os pontos de controle e acompanhe B(t) e seus pesos.
          </p>
        </section>

        <BezierCanvas
          mode={mode}
          controlPoints={controlPoints}
          curveSamples={samples}
          curvePoint={curvePoint}
          deCasteljauLevels={casteljauLevels}
          showDeCasteljau={showDeCasteljau}
          selectedPointIndex={selectedPointIndex}
          t={t}
          onControlPointChange={handleControlPointDrag}
          onSelectedPointChange={setSelectedPointIndex}
        />

        <CurveControls
          mode={mode}
          controlPoints={controlPoints}
          inputValues={inputValues}
          t={t}
          hasInvalidInput={hasInvalidInput}
          selectedPointIndex={selectedPointIndex}
          showDeCasteljau={showDeCasteljau}
          onModeChange={handleModeChange}
          onCoordinateChange={handleCoordinateChange}
          onTChange={setT}
          onShowDeCasteljauChange={setShowDeCasteljau}
          onRestore={restoreCurrentMode}
        />

        <MathPanel
          mode={mode}
          controlPoints={controlPoints}
          t={t}
          weights={weights}
          curvePoint={curvePoint}
        />

        <DeCasteljauPanel
          levels={casteljauLevels}
          t={t}
          bernsteinPoint={bernsteinPoint}
          deCasteljauPoint={casteljauPoint}
          comparison={curveComparison}
        />

        <section className="concept-strip" aria-label="Conceitos das curvas de Bézier">
          <article><span className="concept-number">01</span><div><h3>Pontos de controle</h3><p>Definem a forma e o grau da curva.</p></div></article>
          <article><span className="concept-number">02</span><div><h3>Pesos de Bernstein</h3><p>Distribuem a contribuição de cada ponto conforme t.</p></div></article>
          <article><span className="concept-number">03</span><div><h3>Combinação convexa</h3><p>Os pesos não negativos somam 1 em [0,1].</p></div></article>
        </section>
      </div>

      <footer className="page-footer">
        <span>LABORATÓRIO DE COMPUTAÇÃO GRÁFICA</span>
        <span>CURVAS DE BÉZIER <span className="footer-separator">·</span> POLINÔMIOS DE BERNSTEIN</span>
      </footer>
    </main>
  );
}

export default App;
