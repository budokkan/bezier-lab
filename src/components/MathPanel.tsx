import type { Point2D } from '../types/geometry';
import type { CurveMode } from '../types/bezier';
import { displacement, distance } from '../mathematics/vectors';

interface MathPanelProps {
  mode: CurveMode;
  controlPoints: readonly Point2D[];
  t: number;
  weights: readonly number[];
  curvePoint: Point2D;
}

const MODE_DETAILS: Record<CurveMode, { title: string; equation: string; symbol: string }> = {
  interpolation: {
    title: 'Interpolação linear (LERP)',
    equation: 'P(t) = (1 − t)A + tB',
    symbol: 'P',
  },
  linear: {
    title: 'Curva de Bézier linear',
    equation: 'B(t) = (1 − t)P₀ + tP₁',
    symbol: 'B',
  },
  quadratic: {
    title: 'Curva de Bézier quadrática',
    equation: 'B(t) = (1 − t)²P₀ + 2(1 − t)tP₁ + t²P₂',
    symbol: 'B',
  },
  cubic: {
    title: 'Curva de Bézier cúbica',
    equation: 'B(t) = (1 − t)³P₀ + 3(1 − t)²tP₁ + 3(1 − t)t²P₂ + t³P₃',
    symbol: 'B',
  },
};

function formatNumber(value: number): string {
  const roundedForDisplay = Number(value.toFixed(4));
  return Object.is(roundedForDisplay, -0) ? '0' : String(roundedForDisplay);
}

function pointLabel(mode: CurveMode, index: number): string {
  if (mode === 'interpolation') return index === 0 ? 'A' : 'B';
  return `P${index}`;
}

export default function MathPanel({ mode, controlPoints, t, weights, curvePoint }: MathPanelProps) {
  const details = MODE_DETAILS[mode];
  const weightSum = weights.reduce((sum, weight) => sum + weight, 0);
  const vectorAB = mode === 'interpolation' ? displacement(controlPoints[0]!, controlPoints[1]!) : null;
  const lengthAB = mode === 'interpolation' ? distance(controlPoints[0]!, controlPoints[1]!) : null;
  const contributions = controlPoints.map((point, index) => ({
    label: pointLabel(mode, index),
    weight: weights[index] ?? 0,
    x: (weights[index] ?? 0) * point.x,
    y: (weights[index] ?? 0) * point.y,
  }));
  const expandedExpression = contributions
    .map(({ label, weight }) => `${formatNumber(weight)}·${label}`)
    .join(' + ');

  return (
    <section className="math-panel" aria-labelledby="math-title" aria-live="polite">
      <div className="section-heading">
        <div><p className="eyebrow">LEITURA MATEMÁTICA</p><h2 id="math-title">{details.title}</h2></div>
      </div>

      <div className="math-values">
        <div className="math-value"><span>Grau</span><strong>{controlPoints.length - 1}</strong></div>
        <div className="math-value"><span>Pontos de controle</span><strong>{controlPoints.length}</strong></div>
        <div className="math-value"><span>Parâmetro t</span><strong>{t.toFixed(2)}</strong></div>
        <div className="math-value result-value"><span>{details.symbol}(t)</span><strong>({formatNumber(curvePoint.x)}, {formatNumber(curvePoint.y)})</strong></div>
        {controlPoints.map((point, index) => (
          <div className="math-value" key={`coordinate-${index}`}>
            <span>Coordenadas de {pointLabel(mode, index)}</span>
            <strong>({formatNumber(point.x)}, {formatNumber(point.y)})</strong>
          </div>
        ))}
        {vectorAB && lengthAB !== null && (
          <>
            <div className="math-value"><span>Vetor AB</span><strong>({formatNumber(vectorAB.x)}, {formatNumber(vectorAB.y)})</strong></div>
            <div className="math-value"><span>Distância |AB|</span><strong>{formatNumber(lengthAB)}</strong></div>
          </>
        )}
      </div>

      <div className="formula-block">
        <span>EQUAÇÃO DA CURVA</span>
        <p>{details.equation}</p>
        <span>SUBSTITUIÇÃO ATUAL ({details.symbol}({t.toFixed(2)}))</span>
        <p>{mode === 'interpolation'
          ? `(${formatNumber(1 - t)})A + (${formatNumber(t)})B = (${formatNumber(curvePoint.x)}, ${formatNumber(curvePoint.y)})`
          : `${expandedExpression} = (${formatNumber(curvePoint.x)}, ${formatNumber(curvePoint.y)})`}</p>
      </div>

      <div className="bernstein-heading">
        <div><h3>Pesos e contribuições de Bernstein</h3><p>b(i,n,t) = C(n,i)tⁱ(1−t)ⁿ⁻ⁱ</p></div>
        <div className="weight-sum" aria-label={`Soma dos pesos: ${formatNumber(weightSum)}`}>
          <span>Σ pesos</span><strong>{formatNumber(weightSum)} ≈ 1</strong>
        </div>
      </div>
      <div className="contribution-list">
        {contributions.map(({ label, weight, x, y }, index) => (
          <div className="contribution-row" key={label}>
            <div className="contribution-title">
              <strong>b{index} = {formatNumber(weight)}</strong>
              <span>{label} contribuição ({formatNumber(x)}, {formatNumber(y)})</span>
            </div>
            <div
              className="contribution-track"
              role="img"
              aria-label={`Peso de ${label}: ${(weight * 100).toFixed(2)} por cento`}
            >
              <span style={{ width: `${Math.min(1, Math.max(0, weight)) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
      <p className="convex-note">
        Para t em [0,1], cada peso é não negativo e a soma é 1. Assim, {details.symbol}(t)
        {' '}é uma combinação convexa dos pontos de controle.
      </p>
    </section>
  );
}
