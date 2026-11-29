import type { Point2D } from '../types/geometry';
import type { CurveMode } from '../types/bezier';

interface CurveControlsProps {
  mode: CurveMode;
  controlPoints: readonly Point2D[];
  inputValues: readonly string[];
  t: number;
  hasInvalidInput: boolean;
  selectedPointIndex: number | null;
  showDeCasteljau: boolean;
  onModeChange: (mode: CurveMode) => void;
  onCoordinateChange: (index: number, value: string) => void;
  onTChange: (t: number) => void;
  onShowDeCasteljauChange: (show: boolean) => void;
  onRestore: () => void;
}

const MODES: ReadonlyArray<{ value: CurveMode; label: string }> = [
  { value: 'interpolation', label: 'Interpolação linear (LERP)' },
  { value: 'linear', label: 'Bézier linear' },
  { value: 'quadratic', label: 'Bézier quadrática' },
  { value: 'cubic', label: 'Bézier cúbica' },
];

function pointName(mode: CurveMode, index: number): string {
  if (mode === 'interpolation') return index === 0 ? 'Ponto inicial A' : 'Ponto final B';
  return `Ponto de controle P${index}`;
}

export default function CurveControls({
  mode,
  controlPoints,
  inputValues,
  t,
  hasInvalidInput,
  selectedPointIndex,
  showDeCasteljau,
  onModeChange,
  onCoordinateChange,
  onTChange,
  onShowDeCasteljauChange,
  onRestore,
}: CurveControlsProps) {
  const selectedPointLabel = selectedPointIndex === null
    ? null
    : mode === 'interpolation'
      ? (selectedPointIndex === 0 ? 'A' : 'B')
      : `P${selectedPointIndex}`;

  return (
    <section className="workspace-panel" aria-labelledby="controls-title">
      <div className="section-heading">
        <div><p className="eyebrow">CONFIGURAÇÃO</p><h2 id="controls-title">Demonstração e pontos de controle</h2></div>
        <button className="restore-button" type="button" onClick={onRestore}>Restaurar valores</button>
      </div>

      <label className="mode-select-label" htmlFor="curve-mode">Modo de visualização</label>
      <select
        id="curve-mode"
        className="mode-select"
        value={mode}
        onChange={(event) => {
          const selectedMode = MODES.find((item) => item.value === event.target.value);
          if (selectedMode) onModeChange(selectedMode.value);
        }}
      >
        {MODES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
      </select>

      <div className="construction-controls">
        <label className="construction-toggle">
          <input
            type="checkbox"
            checked={showDeCasteljau}
            onChange={(event) => onShowDeCasteljauChange(event.target.checked)}
          />
          <span>Exibir construção de De Casteljau</span>
        </label>
        {controlPoints.length > 2 && (
          <div className="level-legend" aria-label="Legenda dos níveis intermediários">
            {Array.from({ length: controlPoints.length - 2 }, (_, index) => {
              const level = index + 1;
              const label = String.fromCharCode(80 + level);
              return <span key={level}><i className={`level-swatch level-${level}`} />Nível {level}: {label}ᵢ</span>;
            })}
          </div>
        )}
      </div>

      <div className="control-points-grid">
        {controlPoints.map((_, pointIndex) => {
          const name = pointName(mode, pointIndex);
          return (
            <fieldset className="control-point-fieldset" key={`${mode}-${pointIndex}`}>
              <legend>{name}</legend>
              {(['x', 'y'] as const).map((axis, axisIndex) => {
                const valueIndex = pointIndex * 2 + axisIndex;
                const invalid = inputValues[valueIndex]?.trim() === ''
                  || !Number.isFinite(Number(inputValues[valueIndex]));
                return (
                  <label className="coordinate-field" key={axis}>
                    <span>{axis}</span>
                    <input
                      type="number"
                      step="any"
                      value={inputValues[valueIndex] ?? ''}
                      aria-label={`${name}, coordenada ${axis}`}
                      aria-invalid={invalid}
                      aria-describedby={invalid ? 'coordinate-error' : undefined}
                      onChange={(event) => onCoordinateChange(valueIndex, event.target.value)}
                    />
                  </label>
                );
              })}
            </fieldset>
          );
        })}
      </div>

      {hasInvalidInput && (
        <p className="validation-message" id="coordinate-error" role="status">
          Informe números finitos para atualizar os pontos de controle.
        </p>
      )}

      <p className="drag-hint">
        Arraste os pontos de controle no Canvas ou edite as coordenadas acima.
        {selectedPointLabel && <strong> Selecionado: {selectedPointLabel}.</strong>}
      </p>

      <div className="slider-row">
        <label htmlFor="interpolation-t">Parâmetro <strong>t</strong></label>
        <input
          id="interpolation-t"
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={t}
          onChange={(event) => onTChange(Number(event.target.value))}
          aria-valuetext={`${Math.round(t * 100)} por cento`}
        />
        <output htmlFor="interpolation-t">{t.toFixed(2)} <span>· {Math.round(t * 100)}%</span></output>
      </div>
    </section>
  );
}
