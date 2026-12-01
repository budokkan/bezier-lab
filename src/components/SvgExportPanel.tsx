import { useMemo, useState } from 'react';
import type { Point2D } from '../types/geometry';
import { createBezierSvg } from '../graphics/svgExport';

interface SvgExportPanelProps {
  controlPoints: readonly Point2D[];
}

export default function SvgExportPanel({ controlPoints }: SvgExportPanelProps) {
  const [includeControls, setIncludeControls] = useState(false);
  const [status, setStatus] = useState('');
  const svg = useMemo(() => createBezierSvg(controlPoints, includeControls), [controlPoints, includeControls]);
  const previewUrl = useMemo(() => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`, [svg]);

  async function copySvg() {
    try {
      await navigator.clipboard.writeText(svg);
      setStatus('Código SVG copiado.');
    } catch {
      setStatus('Não foi possível copiar. Selecione o código e copie manualmente.');
    }
  }

  function downloadSvg() {
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'curva-bezier.svg';
    document.body.append(link);
    link.click();
    window.setTimeout(() => {
      link.remove();
      URL.revokeObjectURL(url);
    }, 1000);
    setStatus('Download de curva-bezier.svg iniciado.');
  }

  return (
    <section className="math-panel svg-export-panel" aria-labelledby="svg-export-title">
      <div className="section-heading"><div><p className="eyebrow">GRÁFICOS VETORIAIS</p><h2 id="svg-export-title">Exportação SVG</h2></div></div>
      <p className="de-casteljau-explanation">O SVG utiliza os comandos nativos M/L, Q ou C. O laboratório calcula a mesma geometria com seus avaliadores matemáticos.</p>
      <label className="construction-toggle svg-control-toggle"><input type="checkbox" checked={includeControls} onChange={(event) => setIncludeControls(event.target.checked)} /><span>Incluir polígono e pontos de controle</span></label>
      <div className="svg-preview" aria-label="Prévia da exportação SVG">
        <img src={previewUrl} alt={`Prévia da curva de Bézier com ${controlPoints.length} pontos de controle`} />
      </div>
      <textarea className="svg-code" aria-label="Código SVG gerado" readOnly value={svg} rows={7} />
      <div className="transform-actions">
        <button className="restore-button" type="button" onClick={() => void copySvg()}>Copiar SVG</button>
        <button className="apply-button" type="button" onClick={downloadSvg}>Baixar .svg</button>
      </div>
      <p className="validation-message" role="status" aria-live="polite">{status}</p>
    </section>
  );
}
