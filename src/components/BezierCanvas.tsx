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
const CSS_TOKEN_CACHE = new Map<string, string>();

function cssColor(name: string): string {
  const cached = CSS_TOKEN_CACHE.get(name);
  if (cached) return cached;
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  CSS_TOKEN_CACHE.set(name, value);
  return value;
}

const cssFont = cssColor;

const LEVEL_COLOR_TOKENS = ['--lv1', '--lv2', '--lv3'];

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

interface LabelBounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

interface LabelCandidate {
  dx: number;
  dy: number;
  align: CanvasTextAlign;
  baseline: CanvasTextBaseline;
}

interface PointObstacle {
  id: string;
  x: number;
  y: number;
  radius: number;
}

class CanvasLabelLayout {
  private readonly labels: LabelBounds[] = [];
  private readonly obstacles: PointObstacle[] = [];
  private readonly width: number;
  private readonly height: number;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
  }

  reservePoint(id: string, point: Point2D, config: CoordinateSystemConfig, radius: number): void {
    const canvasPoint = mathToCanvas(point, config);
    this.obstacles.push({ ...canvasPoint, id, radius });
  }

  draw(
    context: CanvasRenderingContext2D,
    text: string,
    anchor: Point2D,
    options: {
      font: string;
      fontSize: number;
      color: string;
      ignoreObstacleId?: string;
      candidates: readonly LabelCandidate[];
    },
  ): void {
    context.save();
    context.font = options.font;
    const padding = Math.max(2, options.fontSize * 0.18);
    const textWidth = context.measureText(text).width;
    const textHeight = options.fontSize * 1.35;
    let best: { candidate: LabelCandidate; bounds: LabelBounds; score: number } | null = null;

    for (const candidate of options.candidates) {
      const x = anchor.x + candidate.dx;
      const y = anchor.y + candidate.dy;
      const left = candidate.align === 'center' ? x - textWidth / 2 : candidate.align === 'right' ? x - textWidth : x;
      const top = candidate.baseline === 'middle' ? y - textHeight / 2 : candidate.baseline === 'bottom' ? y - textHeight : y;
      const bounds = { left: left - padding, top: top - padding, right: left + textWidth + padding, bottom: top + textHeight + padding };
      const overflow = Math.max(0, -bounds.left) + Math.max(0, -bounds.top)
        + Math.max(0, bounds.right - this.width) + Math.max(0, bounds.bottom - this.height);
      const labelCollisions = this.labels.reduce((count, label) => count + (CanvasLabelLayout.intersects(bounds, label) ? 1 : 0), 0);
      const markerCollisions = this.obstacles.reduce((count, obstacle) => {
        if (obstacle.id === options.ignoreObstacleId) return count;
        const closestX = Math.max(bounds.left, Math.min(obstacle.x, bounds.right));
        const closestY = Math.max(bounds.top, Math.min(obstacle.y, bounds.bottom));
        return count + (Math.hypot(obstacle.x - closestX, obstacle.y - closestY) < obstacle.radius + 2 ? 1 : 0);
      }, 0);
      const score = overflow * 10 + labelCollisions * 100 + markerCollisions * 100;
      if (!best || score < best.score) best = { candidate, bounds, score };
      if (score === 0) break;
    }

    if (best) {
      const { candidate, bounds } = best;
      this.labels.push(bounds);
      context.fillStyle = cssColor('--paper2');
      context.fillRect(bounds.left, bounds.top, bounds.right - bounds.left, bounds.bottom - bounds.top);
      context.fillStyle = options.color;
      context.textAlign = candidate.align;
      context.textBaseline = candidate.baseline;
      context.fillText(text, anchor.x + candidate.dx, anchor.y + candidate.dy);
    }
    context.restore();
  }

  private static intersects(a: LabelBounds, b: LabelBounds): boolean {
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  }
}

const POINT_LABEL_CANDIDATES: readonly LabelCandidate[] = [
  { dx: 10, dy: -9, align: 'left', baseline: 'bottom' },
  { dx: 10, dy: 10, align: 'left', baseline: 'top' },
  { dx: -10, dy: -9, align: 'right', baseline: 'bottom' },
  { dx: -10, dy: 10, align: 'right', baseline: 'top' },
  { dx: 0, dy: -12, align: 'center', baseline: 'bottom' },
  { dx: 0, dy: 13, align: 'center', baseline: 'top' },
];

const AXIS_LABEL_CANDIDATES: readonly LabelCandidate[] = [
  { dx: 0, dy: 0, align: 'center', baseline: 'top' },
  { dx: 0, dy: -18, align: 'center', baseline: 'bottom' },
  { dx: 9, dy: 0, align: 'left', baseline: 'middle' },
  { dx: -9, dy: 0, align: 'right', baseline: 'middle' },
];

function drawCoordinatePlane(
  context: CanvasRenderingContext2D,
  config: CoordinateSystemConfig,
  labels: CanvasLabelLayout,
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
  context.fillStyle = cssColor('--paper2');
  context.fillRect(0, 0, width, height);

  if (origin.x >= 0 && origin.x <= width && origin.y >= 0 && origin.y <= height) {
    labels.reservePoint('origin', { x: 0, y: 0 }, config, 5 * labelScale);
  }

  context.lineWidth = 1;
  context.strokeStyle = cssColor('--grid');
  context.beginPath();
  for (let x = 0; x <= width; x += 32) {
    context.moveTo(Math.round(x) + 0.5, 0);
    context.lineTo(Math.round(x) + 0.5, height);
  }
  for (let y = 0; y <= height; y += 32) {
    context.moveTo(0, Math.round(y) + 0.5);
    context.lineTo(width, Math.round(y) + 0.5);
  }
  context.stroke();

  context.strokeStyle = cssColor('--curve');
  context.lineWidth = 1.7 * labelScale;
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

  const axisFontSize = 14 * labelScale;
  const axisFont = `${axisFontSize}px ${cssFont('--sans')}`;
  for (let x = firstX; x <= lastX; x += gridStep) {
    if (x === 0) continue;
    const canvasX = mathToCanvas({ x, y: 0 }, config).x;
    const labelY = origin.y >= 0 && origin.y <= height ? origin.y + 8 * labelScale : 8 * labelScale;
    labels.draw(context, formatCoordinate(x), { x: canvasX, y: labelY }, {
      font: axisFont,
      fontSize: axisFontSize,
      color: cssColor('--ink'),
      candidates: AXIS_LABEL_CANDIDATES,
    });
  }

  const verticalAxisCandidates: readonly LabelCandidate[] = [
    { dx: 8 * labelScale, dy: 0, align: 'left', baseline: 'middle' },
    { dx: -8 * labelScale, dy: 0, align: 'right', baseline: 'middle' },
    { dx: 8 * labelScale, dy: -16 * labelScale, align: 'left', baseline: 'bottom' },
    { dx: 8 * labelScale, dy: 16 * labelScale, align: 'left', baseline: 'top' },
  ];
  for (let y = firstY; y <= lastY; y += gridStep) {
    if (y === 0) continue;
    const canvasY = mathToCanvas({ x: 0, y }, config).y;
    const labelX = origin.x >= 0 && origin.x <= width ? origin.x + 8 * labelScale : 8 * labelScale;
    labels.draw(context, formatCoordinate(y), { x: labelX, y: canvasY }, {
      font: axisFont,
      fontSize: axisFontSize,
      color: cssColor('--ink'),
      candidates: verticalAxisCandidates,
    });
  }

  if (origin.x >= 0 && origin.x <= width && origin.y >= 0 && origin.y <= height) {
    context.fillStyle = cssColor('--point');
    context.beginPath();
    context.arc(origin.x, origin.y, 4.5 * labelScale, 0, Math.PI * 2);
    context.fill();
    labels.draw(context, '(0, 0)', { x: origin.x, y: origin.y }, {
      font: axisFont,
      fontSize: axisFontSize,
      color: cssColor('--ink'),
      ignoreObstacleId: 'origin',
      candidates: POINT_LABEL_CANDIDATES,
    });
  }
}

function drawControlPolygon(
  context: CanvasRenderingContext2D,
  config: CoordinateSystemConfig,
  controlPoints: readonly Point2D[],
): void {
  if (controlPoints.length < 2) return;
  context.strokeStyle = cssColor('--faint');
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
  labelScale: number,
): void {
  if (samples.length < 2) return;
  context.strokeStyle = cssColor('--curve');
  context.lineWidth = 3.2 * labelScale;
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
  labels: CanvasLabelLayout,
  labelScale: number,
): void {
  if (points.length < 2) return;
  context.strokeStyle = cssColor('--lv2');
  context.lineWidth = 1.5 * labelScale;
  context.setLineDash([4, 4]);
  context.beginPath();
  points.forEach((point, index) => {
    const canvasPoint = mathToCanvas(point, config);
    if (index === 0) context.moveTo(canvasPoint.x, canvasPoint.y);
    else context.lineTo(canvasPoint.x, canvasPoint.y);
  });
  context.stroke();
  context.setLineDash([]);
  context.strokeStyle = cssColor('--lv2');
  context.lineWidth = 2 * labelScale;
  context.beginPath();
  samples.forEach((point, index) => {
    const canvasPoint = mathToCanvas(point, config);
    if (index === 0) context.moveTo(canvasPoint.x, canvasPoint.y);
    else context.lineTo(canvasPoint.x, canvasPoint.y);
  });
  context.stroke();
  points.forEach((point, index) => drawPoint(
    context, config, point, `F(P${index})`, cssColor('--lv2'), 4.5 * labelScale,
    labels, `preview-${index}`, false, labelScale,
  ));
}

function drawTrace(
  context: CanvasRenderingContext2D,
  config: CoordinateSystemConfig,
  samples: readonly Point2D[],
  currentPoint: Point2D,
  t: number,
  labelScale: number,
): void {
  if (samples.length < 2 || t <= 0) return;
  const lastIndex = Math.min(samples.length - 1, Math.floor(t * (samples.length - 1)));
  const tracePoints = samples.slice(0, lastIndex + 1);
  tracePoints.push(currentPoint);
  context.strokeStyle = cssColor('--point');
  context.lineWidth = 2.5 * labelScale;
  context.lineCap = 'round';
  context.setLineDash([5, 4]);
  context.beginPath();
  tracePoints.forEach((point, index) => {
    const canvasPoint = mathToCanvas(point, config);
    if (index === 0) context.moveTo(canvasPoint.x, canvasPoint.y);
    else context.lineTo(canvasPoint.x, canvasPoint.y);
  });
  context.stroke();
  context.setLineDash([]);
}

function drawTangentArrow(
  context: CanvasRenderingContext2D,
  config: CoordinateSystemConfig,
  point: Point2D,
  tangent: Vector2D,
  labels: CanvasLabelLayout,
  labelScale: number,
): void {
  const length = Math.hypot(tangent.x, tangent.y);
  if (length === 0) return;
  const origin = mathToCanvas(point, config);
  const end = { x: origin.x + tangent.x / length * 62 * labelScale, y: origin.y - tangent.y / length * 62 * labelScale };
  const angle = Math.atan2(end.y - origin.y, end.x - origin.x);
  context.strokeStyle = cssColor('--lv3');
  context.lineWidth = 2 * labelScale;
  context.beginPath();
  context.moveTo(origin.x, origin.y);
  context.lineTo(end.x, end.y);
  context.moveTo(end.x, end.y);
  context.lineTo(end.x - 10 * labelScale * Math.cos(angle - Math.PI / 6), end.y - 10 * labelScale * Math.sin(angle - Math.PI / 6));
  context.moveTo(end.x, end.y);
  context.lineTo(end.x - 10 * labelScale * Math.cos(angle + Math.PI / 6), end.y - 10 * labelScale * Math.sin(angle + Math.PI / 6));
  context.stroke();
  const fontSize = 13 * labelScale;
  labels.draw(context, "B′(t)", end, {
    font: `600 ${fontSize}px ${cssFont('--sans')}`,
    fontSize,
    color: cssColor('--lv3'),
    candidates: [
      { dx: 7, dy: -7, align: 'left', baseline: 'bottom' },
      { dx: -7, dy: -7, align: 'right', baseline: 'bottom' },
      { dx: 7, dy: 7, align: 'left', baseline: 'top' },
      { dx: -7, dy: 7, align: 'right', baseline: 'top' },
      { dx: 0, dy: -12, align: 'center', baseline: 'bottom' },
    ],
  });
}

function drawMovingObject(
  context: CanvasRenderingContext2D,
  config: CoordinateSystemConfig,
  point: Point2D,
  orientationRadians: number | null,
  labelScale: number,
): void {
  const center = mathToCanvas(point, config);
  context.save();
  context.translate(center.x, center.y);
  if (orientationRadians === null) {
    context.fillStyle = cssColor('--point');
    context.beginPath();
    context.arc(0, 0, 7 * labelScale, 0, Math.PI * 2);
    context.fill();
  } else {
    context.rotate(-orientationRadians);
    context.fillStyle = cssColor('--point');
    context.strokeStyle = cssColor('--paper2');
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(14 * labelScale, 0);
    context.lineTo(-8 * labelScale, -7 * labelScale);
    context.lineTo(-4 * labelScale, 0);
    context.lineTo(-8 * labelScale, 7 * labelScale);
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
  labels: CanvasLabelLayout,
  labelScale: number,
): void {
  const a = mathToCanvas(start, config);
  const b = mathToCanvas(end, config);
  const angle = Math.atan2(b.y - a.y, b.x - a.x);
  const headLength = 12 * labelScale;
  context.strokeStyle = cssColor('--point');
  context.lineWidth = 2 * labelScale;
  context.beginPath();
  context.moveTo(b.x, b.y);
  context.lineTo(b.x - headLength * Math.cos(angle - Math.PI / 6), b.y - headLength * Math.sin(angle - Math.PI / 6));
  context.moveTo(b.x, b.y);
  context.lineTo(b.x - headLength * Math.cos(angle + Math.PI / 6), b.y - headLength * Math.sin(angle + Math.PI / 6));
  context.stroke();
  const fontSize = 13 * labelScale;
  const labelAnchor = {
    x: (a.x + b.x) / 2 - Math.sin(angle) * 16 * labelScale,
    y: (a.y + b.y) / 2 + Math.cos(angle) * 16 * labelScale,
  };
  labels.draw(context, 'AB', labelAnchor, {
    font: `600 ${fontSize}px ${cssFont('--sans')}`,
    fontSize,
    color: cssColor('--point'),
    candidates: [
      { dx: 0, dy: 0, align: 'center', baseline: 'middle' },
      { dx: 0, dy: -12, align: 'center', baseline: 'bottom' },
      { dx: 0, dy: 12, align: 'center', baseline: 'top' },
      { dx: -10, dy: 0, align: 'right', baseline: 'middle' },
      { dx: 10, dy: 0, align: 'left', baseline: 'middle' },
    ],
  });
}

function drawPoint(
  context: CanvasRenderingContext2D,
  config: CoordinateSystemConfig,
  point: Point2D,
  label: string,
  color: string,
  radius: number,
  labels: CanvasLabelLayout,
  markerId: string,
  selected = false,
  labelScale = 1,
): void {
  const canvasPoint = mathToCanvas(point, config);
  if (selected) {
    context.strokeStyle = cssColor('--ink');
    context.lineWidth = 2;
    context.beginPath();
    context.arc(canvasPoint.x, canvasPoint.y, radius + 5, 0, Math.PI * 2);
    context.stroke();
  }
  context.fillStyle = color;
  context.beginPath();
  context.arc(canvasPoint.x, canvasPoint.y, radius, 0, Math.PI * 2);
  context.fill();
  const fontSize = 14 * labelScale;
  labels.draw(context, `${label} (${formatCoordinate(point.x)}, ${formatCoordinate(point.y)})`, canvasPoint, {
    font: `600 ${fontSize}px ${cssFont('--sans')}`,
    fontSize,
    color: cssColor('--ink'),
    ignoreObstacleId: markerId,
    candidates: POINT_LABEL_CANDIDATES.map((candidate) => ({
      ...candidate,
      dx: candidate.dx * labelScale,
      dy: candidate.dy * labelScale,
    })),
  });
}

function drawDeCasteljauConstruction(
  context: CanvasRenderingContext2D,
  config: CoordinateSystemConfig,
  levels: readonly (readonly Point2D[])[],
  labels: CanvasLabelLayout,
  labelScale: number,
): void {
  for (let levelIndex = 1; levelIndex < levels.length - 1; levelIndex += 1) {
    const level = levels[levelIndex]!;
    const color = cssColor(LEVEL_COLOR_TOKENS[(levelIndex - 1) % LEVEL_COLOR_TOKENS.length]!);
    const prefix = String.fromCharCode(80 + levelIndex);

    context.strokeStyle = color;
    context.lineWidth = 2 * labelScale;
    context.setLineDash([]);
    context.beginPath();
    level.forEach((point, index) => {
      const canvasPoint = mathToCanvas(point, config);
      if (index === 0) context.moveTo(canvasPoint.x, canvasPoint.y);
      else context.lineTo(canvasPoint.x, canvasPoint.y);
    });
    context.stroke();

    level.forEach((point, index) => {
      drawPoint(context, config, point, `${prefix}${index}`, color, 4.5 * labelScale, labels, `level-${levelIndex}-${index}`, false, labelScale);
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
  labels: CanvasLabelLayout,
  labelScale: number,
): void {
  drawControlPolygon(context, config, controlPoints);
  if (showDeCasteljau) drawDeCasteljauConstruction(context, config, levels, labels, labelScale);
  drawCurve(context, config, curveSamples, labelScale);

  if (mode === 'interpolation') {
    drawDirectionArrow(context, config, controlPoints[0]!, controlPoints[1]!, labels, labelScale);
  }

  controlPoints.forEach((point, index) => {
    const label = mode === 'interpolation' ? (index === 0 ? 'A' : 'B') : `P${index}`;
    drawPoint(context, config, point, label, cssColor('--point'), 6 * labelScale, labels, `control-${index}`, selectedPointIndex === index, labelScale);
  });
  drawPoint(
    context,
    config,
    curvePoint,
    mode === 'interpolation' ? `P(${t.toFixed(2)})` : `B(${t.toFixed(2)})`,
    cssColor('--curve'),
    7 * labelScale,
    labels,
    'curve-point',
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
    const labelScale = presentationMode ? 1.5 : 1;
    const labels = new CanvasLabelLayout(size.width, size.height);
    controlPoints.forEach((point, index) => labels.reservePoint(`control-${index}`, point, config, 6 * labelScale));
    labels.reservePoint('curve-point', curvePoint, config, 7 * labelScale);
    if (showDeCasteljau) {
      for (let levelIndex = 1; levelIndex < levels.length - 1; levelIndex += 1) {
        levels[levelIndex]!.forEach((point, pointIndex) =>
          labels.reservePoint(`level-${levelIndex}-${pointIndex}`, point, config, 4.5 * labelScale));
      }
    }
    previewControlPoints?.forEach((point, index) =>
      labels.reservePoint(`preview-${index}`, point, config, 4.5 * labelScale));
    drawCoordinatePlane(context, config, labels, labelScale);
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
      labels,
      labelScale,
    );
    if (showTrace) drawTrace(context, config, curveSamples, curvePoint, t, labelScale);
    if (showTangent && orientationRadians !== null) drawTangentArrow(context, config, curvePoint, tangent, labels, labelScale);
    if (showMovingObject) drawMovingObject(context, config, curvePoint, orientationRadians, labelScale);
    if (previewControlPoints && previewCurveSamples) {
      drawPreviewGeometry(context, config, previewControlPoints, previewCurveSamples, labels, labelScale);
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
