import type { Point2D } from '../types/geometry';
import type { CurveComparison } from '../mathematics/curveComparison';

interface DeCasteljauPanelProps {
  levels: readonly (readonly Point2D[])[];
  t: number;
  bernsteinPoint: Point2D;
  deCasteljauPoint: Point2D;
  matrixPoint: Point2D;
  comparison: CurveComparison;
  matrixComparison: CurveComparison;
  casteljauMatrixComparison: CurveComparison;
}

function formatNumber(value: number): string {
  if (value !== 0 && (Math.abs(value) < 1e-4 || Math.abs(value) >= 1e8)) {
    return value.toExponential(3);
  }
  return String(Number(value.toPrecision(8)));
}

function levelName(levelIndex: number, isFinal: boolean): string {
  if (levelIndex === 0) return 'Controles';
  if (isFinal) return 'Resultado';
  return `Nível ${levelIndex} (${String.fromCharCode(80 + levelIndex)})`;
}

function pointName(levelIndex: number, pointIndex: number, isFinal: boolean): string {
  if (isFinal) return 'B(t)';
  if (levelIndex === 0) return `P${pointIndex}`;
  return `${String.fromCharCode(80 + levelIndex)}${pointIndex}`;
}

export default function DeCasteljauPanel({
  levels,
  t,
  bernsteinPoint,
  deCasteljauPoint,
  matrixPoint,
  comparison,
  matrixComparison,
  casteljauMatrixComparison,
}: DeCasteljauPanelProps) {
  const finalLevelIndex = levels.length - 1;
  return (
    <section className="math-panel de-casteljau-panel" aria-labelledby="de-casteljau-title" aria-live="polite">
      <div className="section-heading">
        <div><p className="eyebrow">CONSTRUÇÃO RECURSIVA</p><h2 id="de-casteljau-title">Algoritmo de De Casteljau</h2></div>
      </div>
      <p className="de-casteljau-explanation">
        Em cada nível, interpolamos pares de pontos do nível anterior com o mesmo parâmetro t.
        O último ponto é B(t).
      </p>
      <div className="formula-block de-casteljau-formula">
        <span>RELAÇÃO DE RECORRÊNCIA</span>
        <p>P(i,k) = (1 − t)P(i,k−1) + tP(i+1,k−1)</p>
        <span>PARÂMETRO ATUAL: t = {t.toFixed(2)}</span>
      </div>

      <div className="comparison-grid">
        <div className="comparison-value"><span>Bernstein</span><strong>({formatNumber(bernsteinPoint.x)}, {formatNumber(bernsteinPoint.y)})</strong></div>
        <div className="comparison-value"><span>De Casteljau</span><strong>({formatNumber(deCasteljauPoint.x)}, {formatNumber(deCasteljauPoint.y)})</strong></div>
        <div className="comparison-value"><span>Matriz</span><strong>({formatNumber(matrixPoint.x)}, {formatNumber(matrixPoint.y)})</strong></div>
        <div className="comparison-value"><span>Distância euclidiana</span><strong>{formatNumber(comparison.distance)}</strong></div>
        <div className="comparison-value"><span>Distância Bernstein–matriz</span><strong>{formatNumber(matrixComparison.distance)}</strong></div>
        <div className="comparison-value"><span>Distância De Casteljau–matriz</span><strong>{formatNumber(casteljauMatrixComparison.distance)}</strong></div>
        <div className="comparison-value"><span>Tolerância abs. + rel.</span><strong>{formatNumber(comparison.tolerance)}</strong></div>
      </div>
      <p className={`equivalence-status ${comparison.equivalent && matrixComparison.equivalent && casteljauMatrixComparison.equivalent ? 'is-equivalent' : 'is-different'}`}>
        <span aria-hidden="true">{comparison.equivalent && matrixComparison.equivalent && casteljauMatrixComparison.equivalent ? '✓' : '!'}</span>
        {comparison.equivalent && matrixComparison.equivalent && casteljauMatrixComparison.equivalent
          ? 'Os três métodos são equivalentes dentro da tolerância numérica.'
          : 'Há resultados diferentes além da tolerância numérica.'}
      </p>

      <details className="levels-details">
        <summary>Ver os {levels.length} níveis e pontos intermediários</summary>
        <ol className="level-list">
          {levels.map((level, levelIndex) => {
            const isFinal = levelIndex === finalLevelIndex;
            return (
              <li className="level-row" key={levelIndex}>
                <strong>{levelName(levelIndex, isFinal)}</strong>
                <div>
                  {level.map((point, pointIndex) => (
                    <span className="level-coordinate" key={`${levelIndex}-${pointIndex}`}>
                      <b>{pointName(levelIndex, pointIndex, isFinal)}</b>
                      {' '}({formatNumber(point.x)}, {formatNumber(point.y)})
                    </span>
                  ))}
                </div>
              </li>
            );
          })}
        </ol>
      </details>
    </section>
  );
}
