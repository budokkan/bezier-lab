import type { Point2D, Vector2D } from '../types/geometry';

export type AnimationMode = 'parameter' | 'spatial';

interface AnimationPanelProps {
  playing: boolean;
  loop: boolean;
  mode: AnimationMode;
  speed: number;
  duration: number;
  t: number;
  point: Point2D;
  tangent: Vector2D;
  derivativeMagnitude: number;
  orientationRadians: number | null;
  totalLength: number;
  travelledDistance: number;
  showTangent: boolean;
  showObject: boolean;
  showTrace: boolean;
  onPlay: () => void;
  onPause: () => void;
  onRestart: () => void;
  onLoopChange: (loop: boolean) => void;
  onModeChange: (mode: AnimationMode) => void;
  onSpeedChange: (speed: number) => void;
  onDurationChange: (duration: number) => void;
  onShowTangentChange: (show: boolean) => void;
  onShowObjectChange: (show: boolean) => void;
  onShowTraceChange: (show: boolean) => void;
}

function format(value: number): string {
  return Number(value.toPrecision(6)).toString();
}

export default function AnimationPanel(props: AnimationPanelProps) {
  const {
    playing, loop, mode, speed, duration, t, point, tangent, derivativeMagnitude,
    orientationRadians, totalLength, travelledDistance, showTangent, showObject, showTrace,
    onPlay, onPause, onRestart, onLoopChange, onModeChange, onSpeedChange, onDurationChange,
    onShowTangentChange, onShowObjectChange, onShowTraceChange,
  } = props;
  const orientation = orientationRadians === null ? 'indefinida (tangente nula)' : `${format(orientationRadians * 180 / Math.PI)}°`;

  return (
    <section className="workspace-panel animation-panel" aria-labelledby="animation-title">
      <div className="section-heading">
        <div><p className="eyebrow">APLICAÇÃO GRÁFICA</p><h2 id="animation-title">Percurso da curva</h2></div>
      </div>
        <div className="animation-actions">
          <button className="apply-button" type="button" onClick={onPlay} disabled={playing}>Reproduzir</button>
          <button className="restore-button" type="button" onClick={onPause} disabled={!playing}>Pausar</button>
          <button className="restore-button" type="button" onClick={onRestart}>Reiniciar</button>
          <label className="construction-toggle"><input type="checkbox" checked={loop} onChange={(event) => onLoopChange(event.target.checked)} /><span>Repetição automática</span></label>
        </div>
        <p className="animation-status" role="status">{playing ? 'Animação em andamento.' : 'Animação pausada.'}</p>
        <div className="animation-controls-grid">
          <label className="mode-select-label" htmlFor="animation-mode">Modo de progressão</label>
          <select id="animation-mode" className="mode-select" value={mode} onChange={(event) => {
            if (event.target.value === 'parameter' || event.target.value === 'spatial') onModeChange(event.target.value);
          }}>
            <option value="parameter">Uniforme em t</option>
            <option value="spatial">Aproximadamente constante</option>
          </select>
          <label className="coordinate-field animation-range"><span>Velocidade: {speed.toFixed(2)}×</span><input type="range" min="0.25" max="3" step="0.25" value={speed} onChange={(event) => onSpeedChange(Number(event.target.value))} /></label>
          <label className="coordinate-field animation-range"><span>Duração: {duration.toFixed(0)} s</span><input type="range" min="2" max="20" step="1" value={duration} onChange={(event) => onDurationChange(Number(event.target.value))} /></label>
        </div>
        <div className="animation-toggles">
          <label className="construction-toggle"><input type="checkbox" checked={showObject} onChange={(event) => onShowObjectChange(event.target.checked)} /><span>Objeto animado</span></label>
          <label className="construction-toggle"><input type="checkbox" checked={showTangent} onChange={(event) => onShowTangentChange(event.target.checked)} /><span>Vetor tangente</span></label>
          <label className="construction-toggle"><input type="checkbox" checked={showTrace} onChange={(event) => onShowTraceChange(event.target.checked)} /><span>Rastro percorrido</span></label>
        </div>
        <div className="animation-readout">
          <div><span>Posição</span><strong>({format(point.x)}, {format(point.y)})</strong></div>
          <div><span>Parâmetro t</span><strong>{t.toFixed(3)}</strong></div>
          <div><span>Vetor tangente</span><strong>({format(tangent.x)}, {format(tangent.y)})</strong></div>
          <div><span>|B′(t)|</span><strong>{format(derivativeMagnitude)}</strong></div>
          <div><span>Orientação</span><strong>{orientation}</strong></div>
          <div><span>Comprimento aproximado</span><strong>{format(totalLength)}</strong></div>
          <div><span>Distância percorrida</span><strong>{format(travelledDistance)}</strong></div>
          <div><span>Modo</span><strong>{mode === 'parameter' ? 'Uniforme em t' : 'Velocidade espacial'}</strong></div>
        </div>
        <p className="convex-note">Uma progressão uniforme em t não garante velocidade uniforme no espaço. Em segmentos lineares, as velocidades coincidem; em curvas, a rapidez pode variar. O modo espacial usa uma tabela discreta de comprimento de arco para aproximar o movimento uniforme.</p>
    </section>
  );
}
