import type { Point2D } from '../types/geometry';
import type { CurveComparison } from '../mathematics/curveComparison';
import type { Matrix3x3 } from '../mathematics/transformations';

export interface TransformDraft {
  dx: string;
  dy: string;
  angle: string;
  sx: string;
  sy: string;
  reflectX: boolean;
  reflectY: boolean;
  pivot: 'origin' | 'centroid';
}

interface TransformationPanelProps {
  draft: TransformDraft;
  matrix: Matrix3x3;
  transformedPoints: readonly Point2D[];
  transformedCurvePoint: Point2D;
  transformedDirectPoint: Point2D;
  invariance: CurveComparison;
  valid: boolean;
  onChange: (key: keyof TransformDraft, value: string | boolean) => void;
  onApply: () => void;
  onReset: () => void;
}

const INPUTS: ReadonlyArray<{ key: 'dx' | 'dy' | 'angle' | 'sx' | 'sy'; label: string; unit: string }> = [
  { key: 'dx', label: 'Deslocamento x', unit: 'un.' },
  { key: 'dy', label: 'Deslocamento y', unit: 'un.' },
  { key: 'angle', label: 'Rotação', unit: 'graus' },
  { key: 'sx', label: 'Escala x', unit: '×' },
  { key: 'sy', label: 'Escala y', unit: '×' },
];

function format(value: number): string {
  return Number(value.toPrecision(7)).toString();
}

export default function TransformationPanel({
  draft, matrix, transformedPoints, transformedCurvePoint, transformedDirectPoint, invariance,
  valid, onChange, onApply, onReset,
}: TransformationPanelProps) {
  return (
    <section className="math-panel transform-panel" aria-labelledby="transform-title">
      <div className="section-heading"><div><p className="eyebrow">TRANSFORMAÇÕES AFINS</p><h2 id="transform-title">Laboratório de transformações</h2></div></div>
      <p className="de-casteljau-explanation">A prévia aplica uma matriz homogênea 3×3 aos controles. A geometria original continua editável; “Aplicar” substitui os controles pela prévia.</p>
      <div className="transform-grid">
        {INPUTS.map(({ key, label, unit }) => (
          <label className="coordinate-field transform-field" key={key}>
            <span>{label} <small>{unit}</small></span>
            <input type="number" step="any" value={draft[key]} aria-label={label}
              aria-invalid={draft[key].trim() === '' || !Number.isFinite(Number(draft[key]))}
              onChange={(event) => onChange(key, event.target.value)} />
          </label>
        ))}
      </div>
      <div className="transform-options">
        <label className="construction-toggle"><input type="checkbox" checked={draft.reflectX} onChange={(event) => onChange('reflectX', event.target.checked)} /><span>Refletir no eixo X</span></label>
        <label className="construction-toggle"><input type="checkbox" checked={draft.reflectY} onChange={(event) => onChange('reflectY', event.target.checked)} /><span>Refletir no eixo Y</span></label>
        <label className="mode-select-label" htmlFor="transform-pivot">Pivô de rotação e escala</label>
        <select id="transform-pivot" className="mode-select" value={draft.pivot} onChange={(event) => onChange('pivot', event.target.value)}>
          <option value="origin">Origem (0, 0)</option><option value="centroid">Centroide dos controles</option>
        </select>
      </div>
      {!valid && <p className="validation-message" role="status">Corrija os valores: use números finitos para calcular a prévia.</p>}
      <div className="transform-actions">
        <button className="restore-button" type="button" onClick={onReset}>Restaurar identidade</button>
        <button className="apply-button" type="button" onClick={onApply} disabled={!valid}>Aplicar transformação</button>
      </div>
      <div className="transform-results">
        <div><h3>Matriz composta</h3><table aria-label="Matriz homogênea composta"><tbody>{matrix.map((row, rowIndex) => <tr key={rowIndex}>{row.map((value, columnIndex) => <td key={columnIndex}>{format(value)}</td>)}</tr>)}</tbody></table></div>
        <div><h3>Controles transformados</h3><ul>{transformedPoints.map((point, index) => <li key={index}>P{index}: ({format(point.x)}, {format(point.y)})</li>)}</ul></div>
      </div>
      <div className="formula-block invariance-block">
        <span>INVARIÂNCIA AFIM</span>
        <p>F(B(t)) = ({format(transformedDirectPoint.x)}, {format(transformedDirectPoint.y)})</p>
        <p>B<sub>F</sub>(t) = ({format(transformedCurvePoint.x)}, {format(transformedCurvePoint.y)})</p>
        <p>Distância = {format(invariance.distance)} · tolerância = {format(invariance.tolerance)}</p>
      </div>
      <p className={`equivalence-status ${invariance.equivalent ? 'is-equivalent' : 'is-different'}`}>
        {invariance.equivalent ? '✓ A curva transformada e a curva dos controles transformados coincidem.' : '! A invariância afim excedeu a tolerância numérica.'}
      </p>
    </section>
  );
}
