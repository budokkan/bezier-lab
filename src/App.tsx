import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react';
import AnimationPanel, { type AnimationMode } from './components/AnimationPanel';
import BezierCanvas from './components/BezierCanvas';
import CurveControls from './components/CurveControls';
import DeCasteljauPanel from './components/DeCasteljauPanel';
import MatrixPanel from './components/MatrixPanel';
import MathPanel from './components/MathPanel';
import SvgExportPanel from './components/SvgExportPanel';
import TransformationPanel, { type TransformDraft } from './components/TransformationPanel';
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
import { evaluateBezierMatrix } from './mathematics/bezierMatrix';
import {
  createArcLengthTable,
  distanceAtParameter,
  parameterAtDistance,
} from './mathematics/arcLength';
import {
  analyzeBezierDerivative,
} from './mathematics/bezierDerivative';
import {
  composeTransformations,
  reflectionXMatrix,
  reflectionYMatrix,
  rotationMatrix,
  scaleMatrix,
  transformControlPoints,
  transformPoint,
  translationMatrix,
} from './mathematics/transformations';
import type { CurveMode } from './types/bezier';
import type { Point2D } from './types/geometry';
import './App.css';

type PanelId = 'fundamentals' | 'decasteljau' | 'matrix' | 'transformations' | 'animation' | 'svg';

const FEATURE_TABS: readonly { id: PanelId; label: string }[] = [
  { id: 'fundamentals', label: 'Fundamentos e Bernstein' },
  { id: 'decasteljau', label: 'De Casteljau e comparação' },
  { id: 'matrix', label: 'Representação matricial' },
  { id: 'transformations', label: 'Transformações geométricas' },
  { id: 'animation', label: 'Animação' },
  { id: 'svg', label: 'Exportação SVG' },
];

const IDENTITY_TRANSFORM: TransformDraft = {
  dx: '0', dy: '0', angle: '0', sx: '1', sy: '1',
  reflectX: false, reflectY: false, pivot: 'origin',
};

function centroid(points: readonly Point2D[]): Point2D {
  return points.reduce((sum, point) => ({ x: sum.x + point.x / points.length, y: sum.y + point.y / points.length }), { x: 0, y: 0 });
}

function isTransformValid(draft: TransformDraft): boolean {
  return [draft.dx, draft.dy, draft.angle, draft.sx, draft.sy]
    .every((value) => value.trim() !== '' && Number.isFinite(Number(value)));
}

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
  const [transformDraft, setTransformDraft] = useState<TransformDraft>({ ...IDENTITY_TRANSFORM });
  const [openPanel, setOpenPanel] = useState<PanelId>('fundamentals');
  const [isPlaying, setIsPlaying] = useState(false);
  const [loopAnimation, setLoopAnimation] = useState(true);
  const [animationMode, setAnimationMode] = useState<AnimationMode>('parameter');
  const [animationSpeed, setAnimationSpeed] = useState(1);
  const [animationDuration, setAnimationDuration] = useState(8);
  const [showTangent, setShowTangent] = useState(true);
  const [showMovingObject, setShowMovingObject] = useState(true);
  const [showTrace, setShowTrace] = useState(false);
  const [isPresentation, setIsPresentation] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [presentationNotice, setPresentationNotice] = useState('');
  const progressRef = useRef(0);
  const appShellRef = useRef<HTMLElement>(null);

  const controlPoints = pointsByMode[mode];
  const inputValues = inputsByMode[mode];
  const curvePoint = evaluateMode(mode, controlPoints, t);
  const bernsteinPoint = evaluateBezier(controlPoints, t);
  const casteljauLevels = deCasteljauLevels(controlPoints, t);
  const casteljauPoint = evaluateDeCasteljau(controlPoints, t);
  const curveComparison = compareCurveEvaluations(bernsteinPoint, casteljauPoint, controlPoints);
  const matrixPoint = evaluateBezierMatrix(controlPoints, t);
  const matrixComparison = compareCurveEvaluations(bernsteinPoint, matrixPoint, controlPoints);
  const casteljauMatrixComparison = compareCurveEvaluations(casteljauPoint, matrixPoint, controlPoints);
  const weights = bernsteinWeights(controlPoints.length - 1, t);
  const samples = useMemo(() => mode === 'interpolation'
    ? Array.from({ length: DEFAULT_BEZIER_SEGMENTS + 1 }, (_, index) =>
      lerp(controlPoints[0]!, controlPoints[1]!, index / DEFAULT_BEZIER_SEGMENTS))
    : sampleBezier(controlPoints, DEFAULT_BEZIER_SEGMENTS), [controlPoints, mode]);
  const hasInvalidInput = inputValues.some(
    (value) => value.trim() === '' || !Number.isFinite(Number(value)),
  );
  const transformValid = isTransformValid(transformDraft);
  const pivot = useMemo(() => transformDraft.pivot === 'centroid' ? centroid(controlPoints) : { x: 0, y: 0 }, [controlPoints, transformDraft.pivot]);
  const transformMatrix = useMemo(() => transformValid
    ? composeTransformations(
      ...(transformDraft.reflectX ? [reflectionXMatrix()] : []),
      ...(transformDraft.reflectY ? [reflectionYMatrix()] : []),
      scaleMatrix(Number(transformDraft.sx), Number(transformDraft.sy), pivot),
      rotationMatrix(Number(transformDraft.angle) * Math.PI / 180, pivot),
      translationMatrix(Number(transformDraft.dx), Number(transformDraft.dy)),
    )
    : composeTransformations(), [pivot, transformDraft, transformValid]);
  const transformedPoints = useMemo(() => transformValid ? transformControlPoints(transformMatrix, controlPoints) : controlPoints, [controlPoints, transformMatrix, transformValid]);
  const transformedCurvePoint = evaluateMode(mode, transformedPoints, t);
  const transformedDirectPoint = transformValid ? transformPoint(transformMatrix, curvePoint) : curvePoint;
  const invarianceComparison = compareCurveEvaluations(transformedCurvePoint, transformedDirectPoint, transformedPoints);
  const transformedSamples = useMemo(() => mode === 'interpolation'
    ? Array.from({ length: DEFAULT_BEZIER_SEGMENTS + 1 }, (_, index) => lerp(transformedPoints[0]!, transformedPoints[1]!, index / DEFAULT_BEZIER_SEGMENTS))
    : sampleBezier(transformedPoints, DEFAULT_BEZIER_SEGMENTS), [mode, transformedPoints]);
  const hasTransformPreview = transformValid && (
    Number(transformDraft.dx) !== 0 || Number(transformDraft.dy) !== 0
    || Number(transformDraft.angle) !== 0 || Number(transformDraft.sx) !== 1
    || Number(transformDraft.sy) !== 1 || transformDraft.reflectX || transformDraft.reflectY
  );
  const arcLengthTable = useMemo(() => createArcLengthTable(controlPoints, 360), [controlPoints]);
  const derivativeAnalysis = analyzeBezierDerivative(controlPoints, t);
  const { tangent, magnitude: derivativeMagnitude, orientationRadians } = derivativeAnalysis;
  const travelledDistance = distanceAtParameter(arcLengthTable, t);

  useEffect(() => {
    if (!isPlaying) return undefined;
    let frameId = 0;
    let previousTimestamp: number | null = null;
    const frame = (timestamp: number) => {
      if (previousTimestamp !== null) {
        const delta = Math.max(0, timestamp - previousTimestamp);
        let nextProgress = progressRef.current + delta * animationSpeed / (animationDuration * 1000);
        const completed = nextProgress >= 1;
        if (completed) {
          if (loopAnimation) nextProgress %= 1;
          else nextProgress = 1;
        }
        progressRef.current = nextProgress;
        const nextT = animationMode === 'parameter'
          ? nextProgress
          : parameterAtDistance(arcLengthTable, nextProgress * arcLengthTable.totalLength);
        setT(nextT);
        if (completed && !loopAnimation) {
          setIsPlaying(false);
          return;
        }
      }
      previousTimestamp = timestamp;
      frameId = window.requestAnimationFrame(frame);
    };
    frameId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(frameId);
  }, [animationDuration, animationMode, animationSpeed, arcLengthTable, isPlaying, loopAnimation]);

  useEffect(() => {
    const updateFullscreen = () => setIsFullscreen(document.fullscreenElement !== null);
    document.addEventListener('fullscreenchange', updateFullscreen);
    return () => document.removeEventListener('fullscreenchange', updateFullscreen);
  }, []);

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
    setIsPlaying(false);
    progressRef.current = 0;
    setT(0);
    setMode(nextMode);
    setSelectedPointIndex(null);
  }

  function handleTChange(nextT: number) {
    setIsPlaying(false);
    setT(nextT);
    progressRef.current = animationMode === 'parameter'
      ? nextT
      : arcLengthTable.totalLength === 0
        ? 0
        : distanceAtParameter(arcLengthTable, nextT) / arcLengthTable.totalLength;
  }

  function restoreCurrentMode() {
    const restoredPoints = copyPoints(mode);
    const restoredArcLength = createArcLengthTable(restoredPoints, 360);
    setPointsByMode((current) => ({ ...current, [mode]: restoredPoints }));
    setInputsByMode((current) => ({ ...current, [mode]: pointInputs(mode) }));
    setT(0.5);
    progressRef.current = animationMode === 'parameter'
      ? 0.5
      : restoredArcLength.totalLength === 0
        ? 0
        : distanceAtParameter(restoredArcLength, 0.5) / restoredArcLength.totalLength;
    setIsPlaying(false);
    setSelectedPointIndex(null);
    setTransformDraft({ ...IDENTITY_TRANSFORM });
  }

  function updateTransformDraft(key: keyof TransformDraft, value: string | boolean) {
    setTransformDraft((current) => ({ ...current, [key]: value }));
  }

  function applyTransform() {
    if (!transformValid) return;
    setPointsByMode((current) => ({ ...current, [mode]: transformedPoints.map((point) => ({ ...point })) }));
    setInputsByMode((current) => ({
      ...current,
      [mode]: transformedPoints.flatMap((point) => [String(point.x), String(point.y)]),
    }));
    setTransformDraft({ ...IDENTITY_TRANSFORM });
    setSelectedPointIndex(null);
  }

  function handleFeatureTabKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>, currentIndex: number) {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIndex = (currentIndex + 1) % FEATURE_TABS.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIndex = (currentIndex - 1 + FEATURE_TABS.length) % FEATURE_TABS.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = FEATURE_TABS.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    const nextPanel = FEATURE_TABS[nextIndex]!;
    setOpenPanel(nextPanel.id);
    document.getElementById(`panel-tab-${nextPanel.id}`)?.focus();
  }

  function playAnimation() {
    if (progressRef.current >= 1) {
      progressRef.current = 0;
      setT(0);
    }
    setIsPlaying(true);
  }

  function restartAnimation() {
    setIsPlaying(false);
    progressRef.current = 0;
    setT(0);
  }

  function changeAnimationMode(nextMode: AnimationMode) {
    setIsPlaying(false);
    progressRef.current = 0;
    setT(0);
    setAnimationMode(nextMode);
  }

  function toggleFullscreen() {
    const target = appShellRef.current;
    if (!target) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => setPresentationNotice('O navegador não permitiu sair da tela cheia.'));
    } else {
      void target.requestFullscreen().then(() => setPresentationNotice('')).catch(() => {
        setPresentationNotice('Tela cheia indisponível; o modo apresentação continua ativo.');
      });
    }
  }

  const featurePanels: Record<PanelId, ReactNode> = {
    fundamentals: <MathPanel mode={mode} controlPoints={controlPoints} t={t} weights={weights} curvePoint={curvePoint} />,
    decasteljau: <DeCasteljauPanel levels={casteljauLevels} t={t} bernsteinPoint={bernsteinPoint} deCasteljauPoint={casteljauPoint} matrixPoint={matrixPoint} comparison={curveComparison} matrixComparison={matrixComparison} casteljauMatrixComparison={casteljauMatrixComparison} />,
    matrix: <MatrixPanel controlPoints={controlPoints} t={t} result={matrixPoint} />,
    transformations: <TransformationPanel draft={transformDraft} matrix={transformMatrix} transformedPoints={transformedPoints} transformedCurvePoint={transformedCurvePoint} transformedDirectPoint={transformedDirectPoint} invariance={invarianceComparison} valid={transformValid} onChange={updateTransformDraft} onApply={applyTransform} onReset={() => setTransformDraft({ ...IDENTITY_TRANSFORM })} />,
    animation: <AnimationPanel
      playing={isPlaying}
      loop={loopAnimation}
      mode={animationMode}
      speed={animationSpeed}
      duration={animationDuration}
      t={t}
      point={curvePoint}
      tangent={tangent}
      derivativeMagnitude={derivativeMagnitude}
      orientationRadians={orientationRadians}
      totalLength={arcLengthTable.totalLength}
      travelledDistance={travelledDistance}
      showTangent={showTangent}
      showObject={showMovingObject}
      showTrace={showTrace}
      onPlay={playAnimation}
      onPause={() => setIsPlaying(false)}
      onRestart={restartAnimation}
      onLoopChange={setLoopAnimation}
      onModeChange={changeAnimationMode}
      onSpeedChange={setAnimationSpeed}
      onDurationChange={setAnimationDuration}
      onShowTangentChange={setShowTangent}
      onShowObjectChange={setShowMovingObject}
      onShowTraceChange={setShowTrace}
    />,
    svg: <SvgExportPanel controlPoints={controlPoints} />,
  };

  return (
    <main className={`app-shell${isPresentation ? ' is-presentation' : ''}`} ref={appShellRef}>
      <header className="topbar">
        <a className="brand" href="#inicio" aria-label="Bézier Lab, início">
          <span className="brand-mark" aria-hidden="true">B</span>
          <span className="brand-copy">
            <span className="brand-title">Bézier Lab</span>
            <span className="brand-subtitle">Laboratório de Álgebra Linear<br />e Computação Gráfica</span>
          </span>
        </a>
        <div className="stage-label">
          <span className="status-dot" aria-hidden="true" />
          ETAPAS 04–15 <span className="stage-divider">/</span> CURVAS DE BÉZIER
        </div>
        <div className="presentation-actions">
          <a className="github-link" href="https://github.com/budokkan/bezier-lab" target="_blank" rel="noreferrer">GitHub ↗</a>
          <button className="restore-button" type="button" aria-pressed={isPresentation} onClick={() => setIsPresentation((current) => !current)}>
            {isPresentation ? 'Sair da apresentação' : 'Modo apresentação'}
          </button>
          <button className="restore-button fullscreen-button" type="button" onClick={toggleFullscreen}>
            {isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
          </button>
          <span className="version-note">Bézier Lab — Academic Edition · v1.1.0</span>
        </div>
      </header>

      <div className="page-content" id="inicio">
        <section className="intro" aria-labelledby="page-title">
          <p className="eyebrow">ÁLGEBRA LINEAR · COMPUTAÇÃO GRÁFICA</p>
          <h1 id="page-title">Dos pesos de Bernstein à curva.</h1>
          <p className="intro-copy">
            Explore a álgebra linear das curvas de Bézier: compare métodos, transforme
            controles e anime objetos gráficos ao longo da curva.
          </p>
        </section>

        <div className="primary-layout">
          <div className="primary-stage">
            <BezierCanvas
              mode={mode}
              controlPoints={controlPoints}
              previewControlPoints={hasTransformPreview ? transformedPoints : undefined}
              previewCurveSamples={hasTransformPreview ? transformedSamples : undefined}
              curveSamples={samples}
              curvePoint={curvePoint}
              tangent={tangent}
              orientationRadians={orientationRadians}
              showTangent={showTangent}
              showMovingObject={showMovingObject}
              showTrace={showTrace}
              presentationMode={isPresentation}
              deCasteljauLevels={casteljauLevels}
              showDeCasteljau={showDeCasteljau}
              selectedPointIndex={selectedPointIndex}
              t={t}
              onControlPointChange={handleControlPointDrag}
              onSelectedPointChange={setSelectedPointIndex}
            />
          </div>
          <aside className="lab-sidebar" aria-label="Controles e resultados da curva">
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
              onTChange={handleTChange}
              onShowDeCasteljauChange={setShowDeCasteljau}
              onRestore={restoreCurrentMode}
            />
            {presentationNotice && <p className="validation-message presentation-notice" role="status">{presentationNotice}</p>}

            <section className="feature-navigation" aria-label="Funcionalidades matemáticas">
              <div className="panel-tabs" role="tablist" aria-label="Selecionar funcionalidade">
                {FEATURE_TABS.map(({ id, label }, index) => (
                  <button
                    aria-controls={`panel-content-${id}`}
                    aria-selected={openPanel === id}
                    className="feature-tab"
                    id={`panel-tab-${id}`}
                    key={id}
                    onClick={() => setOpenPanel(id)}
                    onKeyDown={(event) => handleFeatureTabKeyDown(event, index)}
                    role="tab"
                    tabIndex={openPanel === id ? 0 : -1}
                    type="button"
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="feature-panel-stack">
                {FEATURE_TABS.map(({ id }) => (
                  <div
                    aria-labelledby={`panel-tab-${id}`}
                    className="feature-panel"
                    hidden={openPanel !== id}
                    id={`panel-content-${id}`}
                    key={id}
                    role="tabpanel"
                    tabIndex={0}
                  >
                    {featurePanels[id]}
                  </div>
                ))}
              </div>
            </section>
          </aside>
        </div>

        <section className="concept-strip" aria-label="Conceitos das curvas de Bézier">
          <article><span className="concept-number">01</span><div><h3>Pontos de controle</h3><p>Definem a forma e o grau da curva.</p></div></article>
          <article><span className="concept-number">02</span><div><h3>Pesos de Bernstein</h3><p>Distribuem a contribuição de cada ponto conforme t.</p></div></article>
          <article><span className="concept-number">03</span><div><h3>Invariância afim</h3><p>Transformar a curva equivale a transformar seus controles.</p></div></article>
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
