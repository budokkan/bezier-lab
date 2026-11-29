import { useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { canvasToMath, mathToCanvas } from '../graphics/coordinateSystem';
import type { CoordinateSystemConfig, Point2D } from '../types/geometry';

interface BezierCanvasProps {
  scale?: number;
}

const DEFAULT_SCALE = 40;

function getGridStep(scale: number): number {
  const target = 56 / scale;
  const magnitude = 10 ** Math.floor(Math.log10(target));
  const normalized = target / magnitude;
  const factor = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;

  return factor * magnitude;
}

function formatCoordinate(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return Object.is(rounded, -0) ? '0' : String(rounded);
}

function drawCoordinatePlane(
  context: CanvasRenderingContext2D,
  config: CoordinateSystemConfig,
): void {
  const { width, height, scale } = config;
  const origin = mathToCanvas({ x: 0, y: 0 }, config);
  const gridStep = getGridStep(scale);
  const gridSpacing = gridStep * scale;
  const firstX = Math.ceil((-width / 2) / gridSpacing) * gridStep;
  const lastX = Math.floor((width / 2) / gridSpacing) * gridStep;
  const firstY = Math.ceil((-height / 2) / gridSpacing) * gridStep;
  const lastY = Math.floor((height / 2) / gridSpacing) * gridStep;

  context.clearRect(0, 0, width, height);
  context.fillStyle = '#0c1422';
  context.fillRect(0, 0, width, height);

  context.lineWidth = 1;
  context.strokeStyle = '#1b2a3d';
  context.beginPath();
  for (let x = firstX; x <= lastX; x += gridStep) {
    const canvasX = mathToCanvas({ x, y: 0 }, config).x;
    context.moveTo(Math.round(canvasX) + 0.5, 0);
    context.lineTo(Math.round(canvasX) + 0.5, height);
  }
  for (let y = firstY; y <= lastY; y += gridStep) {
    const canvasY = mathToCanvas({ x: 0, y }, config).y;
    context.moveTo(0, Math.round(canvasY) + 0.5);
    context.lineTo(width, Math.round(canvasY) + 0.5);
  }
  context.stroke();

  context.strokeStyle = '#65c9d5';
  context.lineWidth = 1.5;
  context.beginPath();
  if (origin.y >= 0 && origin.y <= height) {
    context.moveTo(0, Math.round(origin.y) + 0.5);
    context.lineTo(width, Math.round(origin.y) + 0.5);
  }
  if (origin.x >= 0 && origin.x <= width) {
    context.moveTo(Math.round(origin.x) + 0.5, 0);
    context.lineTo(Math.round(origin.x) + 0.5, height);
  }
  context.stroke();

  context.fillStyle = '#d9e5ef';
  context.font = '12px Inter, ui-sans-serif, system-ui, sans-serif';
  context.textBaseline = 'top';
  context.textAlign = 'center';
  for (let x = firstX; x <= lastX; x += gridStep) {
    if (x === 0) continue;
    const canvasX = mathToCanvas({ x, y: 0 }, config).x;
    const labelY = origin.y >= 0 && origin.y <= height ? origin.y + 8 : 8;
    if (labelY < height - 14) context.fillText(formatCoordinate(x), canvasX, labelY);
  }

  context.textAlign = 'left';
  context.textBaseline = 'middle';
  for (let y = firstY; y <= lastY; y += gridStep) {
    if (y === 0) continue;
    const canvasY = mathToCanvas({ x: 0, y }, config).y;
    const labelX = origin.x >= 0 && origin.x <= width ? origin.x + 8 : 8;
    if (labelX < width - 30) context.fillText(formatCoordinate(y), labelX, canvasY);
  }

  if (origin.x >= 0 && origin.x <= width && origin.y >= 0 && origin.y <= height) {
    context.fillStyle = '#f0b86a';
    context.beginPath();
    context.arc(origin.x, origin.y, 3.5, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#f0b86a';
    context.textAlign = 'left';
    context.textBaseline = 'top';
    context.fillText('(0, 0)', origin.x + 8, origin.y + 8);
  }
}

export default function BezierCanvas({ scale = DEFAULT_SCALE }: BezierCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [cursor, setCursor] = useState<Point2D | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      setSize({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      });
    });

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context || size.width <= 0 || size.height <= 0) return;

    const pixelRatio = window.devicePixelRatio || 1;
    canvas.width = Math.round(size.width * pixelRatio);
    canvas.height = Math.round(size.height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    drawCoordinatePlane(context, { width: size.width, height: size.height, scale });
  }, [scale, size]);

  function handlePointerMove(event: MouseEvent<HTMLCanvasElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    setCursor(canvasToMath(
      { x: event.clientX - bounds.left, y: event.clientY - bounds.top },
      { width: bounds.width, height: bounds.height, scale },
    ));
  }

  return (
    <section className="canvas-panel" aria-labelledby="canvas-heading">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">VISUALIZAÇÃO 2D</p>
          <h2 id="canvas-heading">Sistema de coordenadas</h2>
        </div>
        <span className="scale-indicator">1 un. = {scale} px</span>
      </div>
      <div className="canvas-frame" ref={containerRef}>
        <canvas
          ref={canvasRef}
          aria-label="Plano cartesiano interativo. Mova o cursor para consultar coordenadas matemáticas."
          onMouseMove={handlePointerMove}
          onMouseLeave={() => setCursor(null)}
        />
      </div>
      <div className="canvas-footer" aria-live="polite">
        <span className="footer-hint">Mova o cursor sobre o plano</span>
        <span className="cursor-coordinate">
          {cursor
            ? `x: ${formatCoordinate(cursor.x)} · y: ${formatCoordinate(cursor.y)}`
            : 'x: — · y: —'}
        </span>
      </div>
    </section>
  );
}
