import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { canvasToMath, mathToCanvas } from '../graphics/coordinateSystem';
import { clampCanvasPoint, findControlPointAtPosition } from '../graphics/pointerInteraction';
import type { CurveMode } from '../types/bezier';
import type { CoordinateSystemConfig, Point2D, Vector2D } from '../types/geometry';

interface BezierCanvasProps {
  scale?: number;
  mode: CurveMode;
  controlPoints: readonly Point2D[];
  previewControlPoints?: readonly Point2D[];
  previewCurveSamples?: readonly Point2D[];
  tangent: Vector2D;
  orientationRadians: number | null;
  showTangent: boolean;
  showMovingObject: boolean;
  showTrace: boolean;
  presentationMode: boolean;
  curveSamples: readonly Point2D[];
  curvePoint: Point2D;
  deCasteljauLevels: readonly (readonly Point2D[])[];
  showDeCasteljau: boolean;
  selectedPointIndex: number | null;
  t: number;
  onControlPointChange: (index: number, point: Point2D) => void;
  onSelectedPointChange: (index: number | null) => void;
}

const DEFAULT_SCALE = 40;
const POINT_DRAG_INSET = 8;
const LEVEL_COLORS = ['#f0b86a', '#a98afb', '#78d7a5', '#ed947e'];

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
  labelScale = 1,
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
  context.font = `${12 * labelScale}px Inter, ui-sans-serif, system-ui, sans-serif`;
  context.textBaseline = 'top';
  context.textAlign = 'center';
  for (let x = firstX; x <= lastX; x += gridStep) {
    if (x === 0) continue;
    const canvasX = mathToCanvas({ x, y: 0 }, config).x;
    const labelY = origin.y >= 0 && origin.y <= height ? origin.y + 8 * labelScale : 8 * labelScale;
    if (labelY < height - 14) context.fillText(formatCoordinate(x), canvasX, labelY);
  }

  context.textAlign = 'left';
  context.textBaseline = 'middle';
  for (let y = firstY; y <= lastY; y += gridStep) {
    if (y === 0) continue;
    const canvasY = mathToCanvas({ x: 0, y }, config).y;
    const labelX = origin.x >= 0 && origin.x <= width ? origin.x + 8 * labelScale : 8 * labelScale;
    if (labelX < width - 30) context.fillText(formatCoordinate(y), labelX, canvasY);
  }

  if (origin.x >= 0 && origin.x <= width && origin.y >= 0 && origin.y <= height) {
    context.fillStyle = '#f0b86a';
    context.beginPath();
    context.arc(origin.x, origin.y, 3.5, 0, Math.PI * 2);
    context.fill();
    context.textAlign = 'left';
    context.textBaseline = 'top';
    context.fillText('(0, 0)', origin.x + 8, origin.y + 8);
  }
}

function drawControlPolygon(
  context: CanvasRenderingContext2D,
  config: CoordinateSystemConfig,
  controlPoints: readonly Point2D[],
): void {
  if (controlPoints.length < 2) return;
  context.strokeStyle = '#73869b';
  context.lineWidth = 1.5;
  context.setLineDash([6, 5]);
  context.beginPath();
  controlPoints.forEach((point, index) => {
    const canvasPoint = mathToCanvas(point, config);
    if (index === 0) context.moveTo(canvasPoint.x, canvasPoint.y);
    else context.lineTo(canvasPoint.x, canvasPoint.y);
  });
  context.stroke();
  context.setLineDash([]);
}

function drawCurve(
  context: CanvasRenderingContext2D,
  config: CoordinateSystemConfig,
  samples: readonly Point2D[],
): void {
  if (samples.length < 2) return;
  context.strokeStyle = '#65c9d5';
  context.lineWidth = 3;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.beginPath();
  samples.forEach((point, index) => {
    const canvasPoint = mathToCanvas(point, config);
    if (index === 0) context.moveTo(canvasPoint.x, canvasPoint.y);
    else context.lineTo(canvasPoint.x, canvasPoint.y);
  });
  context.stroke();
}

function drawPreviewGeometry(
  context: CanvasRenderingContext2D,
  config: CoordinateSystemConfig,
  points: readonly Point2D[],
  samples: readonly Point2D[],
): void {
  if (points.length < 2) return;
  context.strokeStyle = '#ed947e';
  context.lineWidth = 1.5;
  context.setLineDash([4, 4]);
  context.beginPath();
  points.forEach((point, index) => {
    const canvasPoint = mathToCanvas(point, config);
    if (index === 0) context.moveTo(canvasPoint.x, canvasPoint.y);
    else context.lineTo(canvasPoint.x, canvasPoint.y);
  });
  context.stroke();
  context.setLineDash([]);
  context.strokeStyle = '#ed947e';
  context.lineWidth = 2;
  context.beginPath();
  samples.forEach((point, index) => {
    const canvasPoint = mathToCanvas(point, config);
    if (index === 0) context.moveTo(canvasPoint.x, canvasPoint.y);
    else context.lineTo(canvasPoint.x, canvasPoint.y);
  });
  context.stroke();
  points.forEach((point, index) => drawPoint(context, config, point, `F(P${index})`, '#ed947e', 4));
}

function drawTrace(
  context: CanvasRenderingContext2D,
  config: CoordinateSystemConfig,
  samples: readonly Point2D[],
  currentPoint: Point2D,
  t: number,
): void {
  if (samples.length < 2 || t <= 0) return;
  const lastIndex = Math.min(samples.length - 1, Math.floor(t * (samples.length - 1)));
  const tracePoints = samples.slice(0, lastIndex + 1);
  tracePoints.push(currentPoint);
  context.strokeStyle = '#f0b86a';
  context.lineWidth = 3.5;
  context.lineCap = 'round';
  context.beginPath();
  tracePoints.forEach((point, index) => {
    const canvasPoint = mathToCanvas(point, config);
    if (index === 0) context.moveTo(canvasPoint.x, canvasPoint.y);
    else context.lineTo(canvasPoint.x, canvasPoint.y);
  });
  context.stroke();
}

function drawTangentArrow(
  context: CanvasRenderingContext2D,
  config: CoordinateSystemConfig,
  point: Point2D,
  tangent: Vector2D,
): void {
  const length = Math.hypot(tangent.x, tangent.y);
  if (length === 0) return;
  const origin = mathToCanvas(point, config);
  const end = { x: origin.x + tangent.x / length * 54, y: origin.y - tangent.y / length * 54 };
  const angle = Math.atan2(end.y - origin.y, end.x - origin.x);
  context.strokeStyle = '#a98afb';
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(origin.x, origin.y);
  context.lineTo(end.x, end.y);
  context.moveTo(end.x, end.y);
  context.lineTo(end.x - 9 * Math.cos(angle - Math.PI / 6), end.y - 9 * Math.sin(angle - Math.PI / 6));
  context.moveTo(end.x, end.y);
  context.lineTo(end.x - 9 * Math.cos(angle + Math.PI / 6), end.y - 9 * Math.sin(angle + Math.PI / 6));
  context.stroke();
  context.fillStyle = '#d3c1ff';
  context.font = '600 11px Inter, ui-sans-serif, system-ui, sans-serif';
  context.textAlign = 'left';
  context.textBaseline = 'bottom';
  context.fillText("B′(t)", end.x + 4, end.y - 4);
}

function drawMovingObject(
  context: CanvasRenderingContext2D,
  config: CoordinateSystemConfig,
  point: Point2D,
  orientationRadians: number | null,
): void {
  const center = mathToCanvas(point, config);
  context.save();
  context.translate(center.x, center.y);
  if (orientationRadians === null) {
    context.fillStyle = '#f0b86a';
    context.beginPath();
    context.arc(0, 0, 6, 0, Math.PI * 2);
    context.fill();
  } else {
    context.rotate(-orientationRadians);
    context.fillStyle = '#f0b86a';
    context.strokeStyle = '#fff0d1';
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(12, 0);
    context.lineTo(-7, -6);
    context.lineTo(-3, 0);
    context.lineTo(-7, 6);
    context.closePath();
    context.fill();
    context.stroke();
  }
  context.restore();
}

function drawDirectionArrow(
  context: CanvasRenderingContext2D,
  config: CoordinateSystemConfig,
  start: Point2D,
  end: Point2D,
): void {
  const a = mathToCanvas(start, config);
  const b = mathToCanvas(end, config);
  const angle = Math.atan2(b.y - a.y, b.x - a.x);
  const headLength = 11;
  context.strokeStyle = '#f0b86a';
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(b.x, b.y);
  context.lineTo(b.x - headLength * Math.cos(angle - Math.PI / 6), b.y - headLength * Math.sin(angle - Math.PI / 6));
  context.moveTo(b.x, b.y);
  context.lineTo(b.x - headLength * Math.cos(angle + Math.PI / 6), b.y - headLength * Math.sin(angle + Math.PI / 6));
  context.stroke();
  context.fillStyle = '#f0b86a';
  context.font = '600 11px Inter, ui-sans-serif, system-ui, sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText('AB', (a.x + b.x) / 2 - Math.sin(angle) * 13, (a.y + b.y) / 2 + Math.cos(angle) * 13);
}

function drawPoint(
  context: CanvasRenderingContext2D,
  config: CoordinateSystemConfig,
  point: Point2D,
  label: string,
  color: string,
  radius: number,
  selected = false,
  labelScale = 1,
): void {
  const canvasPoint = mathToCanvas(point, config);
  if (selected) {
    context.strokeStyle = '#f7fbff';
    context.lineWidth = 2;
    context.beginPath();
    context.arc(canvasPoint.x, canvasPoint.y, radius + 5, 0, Math.PI * 2);
    context.stroke();
  }
  context.fillStyle = color;
  context.beginPath();
  context.arc(canvasPoint.x, canvasPoint.y, radius, 0, Math.PI * 2);
  context.fill();
  context.font = `600 ${12 * labelScale}px Inter, ui-sans-serif, system-ui, sans-serif`;
  context.textAlign = 'left';
  context.textBaseline = 'bottom';
  context.fillStyle = '#e9f0f6';
  context.fillText(
    `${label} (${formatCoordinate(point.x)}, ${formatCoordinate(point.y)})`,
    canvasPoint.x + 9 * labelScale,
    canvasPoint.y - 7 * labelScale,
  );
}

function drawDeCasteljauConstruction(
  context: CanvasRenderingContext2D,
  config: CoordinateSystemConfig,
  levels: readonly (readonly Point2D[])[],
): void {
  for (let levelIndex = 1; levelIndex < levels.length - 1; levelIndex += 1) {
    const level = levels[levelIndex]!;
    const color = LEVEL_COLORS[(levelIndex - 1) % LEVEL_COLORS.length]!;
    const prefix = String.fromCharCode(80 + levelIndex);

    context.strokeStyle = color;
    context.lineWidth = 2;
    context.setLineDash([]);
    context.beginPath();
    level.forEach((point, index) => {
      const canvasPoint = mathToCanvas(point, config);
      if (index === 0) context.moveTo(canvasPoint.x, canvasPoint.y);
      else context.lineTo(canvasPoint.x, canvasPoint.y);
    });
    context.stroke();

    level.forEach((point, index) => {
      drawPoint(context, config, point, `${prefix}${index}`, color, 4);
    });
  }
}

function drawCurveGeometry(
  context: CanvasRenderingContext2D,
  config: CoordinateSystemConfig,
  mode: CurveMode,
  controlPoints: readonly Point2D[],
  curveSamples: readonly Point2D[],
  curvePoint: Point2D,
  levels: readonly (readonly Point2D[])[],
  showDeCasteljau: boolean,
  selectedPointIndex: number | null,
  t: number,
  labelScale: number,
): void {
  drawControlPolygon(context, config, controlPoints);
  if (showDeCasteljau) drawDeCasteljauConstruction(context, config, levels);
  drawCurve(context, config, curveSamples);

  if (mode === 'interpolation') {
    drawDirectionArrow(context, config, controlPoints[0]!, controlPoints[1]!);
  }

  controlPoints.forEach((point, index) => {
    const label = mode === 'interpolation' ? (index === 0 ? 'A' : 'B') : `P${index}`;
    drawPoint(context, config, point, label, '#f0b86a', 5, selectedPointIndex === index, labelScale);
  });
  drawPoint(
    context,
    config,
    curvePoint,
    mode === 'interpolation' ? `P(${t.toFixed(2)})` : `B(${t.toFixed(2)})`,
    '#f0719b',
    6,
    false,
    labelScale,
  );
}

export default function BezierCanvas({
  scale = DEFAULT_SCALE,
  mode,
  controlPoints,
  previewControlPoints,
  previewCurveSamples,
  tangent,
  orientationRadians,
  showTangent,
  showMovingObject,
  showTrace,
  presentationMode,
  curveSamples,
  curvePoint,
  deCasteljauLevels: levels,
  showDeCasteljau,
  selectedPointIndex,
  t,
  onControlPointChange,
  onSelectedPointChange,
}: BezierCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [cursor, setCursor] = useState<Point2D | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{ pointerId: number; pointIndex: number; mode: CurveMode } | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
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
    const config = { width: size.width, height: size.height, scale };
    const labelScale = presentationMode ? 1.35 : 1;
    drawCoordinatePlane(context, config, labelScale);
    drawCurveGeometry(
      context,
      config,
      mode,
      controlPoints,
      curveSamples,
      curvePoint,
      levels,
      showDeCasteljau,
      selectedPointIndex,
      t,
      labelScale,
    );
    if (showTrace) drawTrace(context, config, curveSamples, curvePoint, t);
    if (showTangent && orientationRadians !== null) drawTangentArrow(context, config, curvePoint, tangent);
    if (showMovingObject) drawMovingObject(context, config, curvePoint, orientationRadians);
    if (previewControlPoints && previewCurveSamples) {
      drawPreviewGeometry(context, config, previewControlPoints, previewCurveSamples);
    }
  }, [controlPoints, curvePoint, curveSamples, levels, mode, orientationRadians, presentationMode, previewControlPoints, previewCurveSamples, scale, selectedPointIndex, showDeCasteljau, showMovingObject, showTangent, showTrace, size, t, tangent]);

  useEffect(() => {
    const drag = dragRef.current;
    if (!drag || drag.mode === mode) return;
    dragRef.current = null;
    setIsDragging(false);
    const canvas = canvasRef.current;
    if (canvas?.hasPointerCapture(drag.pointerId)) canvas.releasePointerCapture(drag.pointerId);
  }, [mode]);

  function getCanvasPosition(event: ReactPointerEvent<HTMLCanvasElement>): {
    bounds: DOMRect;
    config: CoordinateSystemConfig;
    point: Point2D;
  } {
    const bounds = event.currentTarget.getBoundingClientRect();
    return {
      bounds,
      config: { width: bounds.width, height: bounds.height, scale },
      point: { x: event.clientX - bounds.left, y: event.clientY - bounds.top },
    };
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (dragRef.current && dragRef.current.pointerId !== event.pointerId) return;
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    const { config, point } = getCanvasPosition(event);
    const pointIndex = findControlPointAtPosition(
      point,
      controlPoints,
      config,
      selectedPointIndex,
    );
    if (pointIndex === null) {
      onSelectedPointChange(null);
      return;
    }

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { pointerId: event.pointerId, pointIndex, mode };
    setIsDragging(true);
    onSelectedPointChange(pointIndex);
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLCanvasElement>) {
    const { config, point } = getCanvasPosition(event);
    const drag = dragRef.current;
    if (drag?.pointerId === event.pointerId) {
      if (drag.mode !== mode) return;
      const boundedPoint = clampCanvasPoint(point, config, POINT_DRAG_INSET);
      const mathPoint = canvasToMath(boundedPoint, config);
      onControlPointChange(drag.pointIndex, mathPoint);
      setCursor(mathPoint);
      return;
    }
    setCursor(canvasToMath(point, config));
  }

  function finishPointer(event: ReactPointerEvent<HTMLCanvasElement>) {
    const drag = dragRef.current;
    if (drag?.pointerId !== event.pointerId) return;
    dragRef.current = null;
    setIsDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  const heading = mode === 'interpolation' ? 'Interpolação e vetor AB' : 'Curva e polígono de controle';

  return (
    <section className="canvas-panel" aria-labelledby="canvas-heading">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">VISUALIZAÇÃO 2D</p>
          <h2 id="canvas-heading">{heading}</h2>
        </div>
        <span className="scale-indicator">1 un. = {scale} px</span>
      </div>
      <div className="canvas-frame" ref={containerRef}>
        <canvas
          ref={canvasRef}
          className={isDragging ? 'is-dragging' : undefined}
          role="img"
          aria-label={`${heading}. Curva e controles originais; ponto em t=${t.toFixed(2)}${showMovingObject ? ', objeto móvel' : ''}${showTangent ? ', vetor tangente' : ''}${showTrace ? ', rastro percorrido' : ''}.`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishPointer}
          onPointerCancel={finishPointer}
          onLostPointerCapture={finishPointer}
          onPointerLeave={() => { if (!dragRef.current) setCursor(null); }}
        />
      </div>
      <div className="canvas-footer">
        <span className="footer-hint">{isDragging ? 'Arraste para mover o ponto' : 'Arraste os pontos de controle'}</span>
        <span className="canvas-legend"><i className="legend-original" />Original <i className="legend-preview" />Prévia F</span>
        <span className="cursor-coordinate">
          {cursor ? `x: ${formatCoordinate(cursor.x)} · y: ${formatCoordinate(cursor.y)}` : 'x: — · y: —'}
        </span>
      </div>
    </section>
  );
}
