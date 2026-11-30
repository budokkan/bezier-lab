import type { Point2D } from '../types/geometry';
import { buildBezierGeometryMatrix, buildBezierParameterMatrix, getBezierBasisMatrix } from '../mathematics/bezierMatrix';
import { multiplyMatrices, type Matrix } from '../mathematics/matrices';

interface MatrixPanelProps {
  controlPoints: readonly Point2D[];
  t: number;
  result: Point2D;
}

function MatrixView({ label, values }: { label: string; values: Matrix }) {
  return (
    <div className="matrix-view">
      <span>{label}</span>
      <div className="matrix-brackets">
        <table aria-label={label}><tbody>{values.map((row, rowIndex) => (
          <tr key={rowIndex}>{row.map((value, columnIndex) => (
            <td key={columnIndex}>{Number(value.toPrecision(6))}</td>
          ))}</tr>
        ))}</tbody></table>
      </div>
    </div>
  );
}

export default function MatrixPanel({ controlPoints, t, result }: MatrixPanelProps) {
  const degree = (controlPoints.length - 1) as 1 | 2 | 3;
  const T = buildBezierParameterMatrix(t, degree);
  const M = getBezierBasisMatrix(degree);
  const G = buildBezierGeometryMatrix(controlPoints);
  const TM = multiplyMatrices(T, M);
  return (
    <section className="math-panel matrix-panel" aria-labelledby="matrix-title" aria-live="polite">
      <div className="section-heading"><div><p className="eyebrow">FORMA POLINOMIAL</p><h2 id="matrix-title">Avaliação matricial de Bézier</h2></div></div>
      <p className="de-casteljau-explanation">A forma matricial calcula a mesma curva por produto de três matrizes: potências do parâmetro, base e geometria.</p>
      <div className="formula-block"><span>MODELO</span><p>B(t) = T · M · G = ({result.x.toPrecision(6)}, {result.y.toPrecision(6)})</p></div>
      <div className="matrix-strip">
        <MatrixView label="T — parâmetro" values={T} />
        <span className="matrix-operator" aria-hidden="true">×</span>
        <MatrixView label="M — base" values={M} />
        <span className="matrix-operator" aria-hidden="true">×</span>
        <MatrixView label="G — controles" values={G} />
      </div>
      <div className="formula-block"><span>PRODUTO INTERMEDIÁRIO T · M</span><p>({TM[0]!.map((value) => Number(value.toPrecision(6))).join(', ')})</p></div>
      <p className="convex-note">Para esta representação, T = [tⁿ, …, t, 1]. As matrizes de base são especializadas aos graus 1, 2 e 3.</p>
    </section>
  );
}
