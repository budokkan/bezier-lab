import type { Point2D } from '../types/geometry';

export interface SvgViewBox {
  width: number;
  height: number;
  minimumX: number;
  maximumY: number;
  /** Uniform coordinate divisor used only when finite inputs exceed safe arithmetic. */
  coordinateScale?: number;
}

export const DEFAULT_SVG_MAX_SIDE_PX = 1000;

function validateControlPoints(points: readonly Point2D[]): void {
  if (points.length < 2 || points.length > 4) {
    throw new RangeError('A exportação SVG aceita curvas de Bézier dos graus 1 a 3.');
  }
  if (points.some(({ x, y }) => !Number.isFinite(x) || !Number.isFinite(y))) {
    throw new RangeError('As coordenadas SVG devem ser finitas.');
  }
}

function format(value: number): string {
  const rounded = Number(value.toPrecision(12));
  return Object.is(rounded, -0) ? '0' : String(rounded);
}

export function calculateSvgViewBox(points: readonly Point2D[], paddingRatio = 0.12): SvgViewBox {
  validateControlPoints(points);
  if (!Number.isFinite(paddingRatio) || paddingRatio < 0) throw new RangeError('A margem deve ser finita e não negativa.');
  const maxMagnitude = Math.max(1, ...points.flatMap(({ x, y }) => [Math.abs(x), Math.abs(y)]));
  const directExtentsAreSafe = points.every(({ x, y }) => Math.abs(x) <= Number.MAX_VALUE / 4 && Math.abs(y) <= Number.MAX_VALUE / 4);
  const coordinateScale = directExtentsAreSafe ? 1 : maxMagnitude;
  const xs = points.map(({ x }) => x / coordinateScale);
  const ys = points.map(({ y }) => y / coordinateScale);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const padding = Math.max(1, maxX - minX, maxY - minY) * paddingRatio;
  const width = Math.max(1, maxX - minX) + 2 * padding;
  const height = Math.max(1, maxY - minY) + 2 * padding;
  return { width, height, minimumX: minX - padding, maximumY: maxY + padding, coordinateScale };
}

function svgCoordinates(point: Point2D, viewBox: SvgViewBox): Point2D {
  const scale = viewBox.coordinateScale ?? 1;
  return { x: point.x / scale - viewBox.minimumX, y: viewBox.maximumY - point.y / scale };
}

function physicalDimensions(viewBox: SvgViewBox, maxSidePx: number): { width: number; height: number } {
  if (!Number.isFinite(maxSidePx) || maxSidePx <= 0) throw new RangeError('O tamanho visual deve ser positivo e finito.');
  const longestSide = Math.max(viewBox.width, viewBox.height);
  return {
    width: maxSidePx * (viewBox.width / longestSide),
    height: maxSidePx * (viewBox.height / longestSide),
  };
}

/** Creates native SVG path commands for the selected Bézier degree. */
export function createBezierSvgPath(points: readonly Point2D[], viewBox = calculateSvgViewBox(points)): string {
  validateControlPoints(points);
  if (![viewBox.width, viewBox.height, viewBox.minimumX, viewBox.maximumY].every(Number.isFinite)
    || viewBox.width <= 0 || viewBox.height <= 0
    || (viewBox.coordinateScale !== undefined && (!Number.isFinite(viewBox.coordinateScale) || viewBox.coordinateScale <= 0))) {
    throw new RangeError('O viewBox deve conter dimensões positivas e coordenadas finitas.');
  }
  const coordinates = points.map((point) => svgCoordinates(point, viewBox));
  const pair = (point: Point2D) => `${format(point.x)} ${format(point.y)}`;
  const start = `M ${pair(coordinates[0]!)}`;
  if (points.length === 2) return `${start} L ${pair(coordinates[1]!)}`;
  if (points.length === 3) return `${start} Q ${pair(coordinates[1]!)} ${pair(coordinates[2]!)}`;
  return `${start} C ${pair(coordinates[1]!)} ${pair(coordinates[2]!)} ${pair(coordinates[3]!)}`;
}

/** Exports the native vector path; optional control guides are editor annotations. */
export function createBezierSvg(points: readonly Point2D[], includeControlPoints = false): string {
  validateControlPoints(points);
  const viewBox = calculateSvgViewBox(points);
  const width = format(viewBox.width);
  const height = format(viewBox.height);
  const physical = physicalDimensions(viewBox, DEFAULT_SVG_MAX_SIDE_PX);
  const visualScale = Math.max(viewBox.width, viewBox.height) / DEFAULT_SVG_MAX_SIDE_PX;
  const strokeWidth = format(2 * visualScale);
  const markerRadius = format(4 * visualScale);
  const dashLength = format(6 * visualScale);
  const dashGap = format(4 * visualScale);
  const path = createBezierSvgPath(points, viewBox);
  const guides = includeControlPoints
    ? `<polyline points="${points.map((point) => {
      const coordinate = svgCoordinates(point, viewBox);
      return `${format(coordinate.x)},${format(coordinate.y)}`;
    }).join(' ')}" fill="none" stroke="#66707B" stroke-width="${strokeWidth}" stroke-dasharray="${dashLength} ${dashGap}" />\n  ${points.map((point, index) => {
      const coordinate = svgCoordinates(point, viewBox);
      return `<circle cx="${format(coordinate.x)}" cy="${format(coordinate.y)}" r="${markerRadius}" fill="#B07D2B"><title>P${index}</title></circle>`;
    }).join('\n  ')}`
    : '';
  const degree = points.length - 1;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${format(physical.width)}px" height="${format(physical.height)}px" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="curve-title">
  <title id="curve-title">Curva de Bézier de grau ${degree}</title>
  ${guides ? `${guides}\n  ` : ''}<path d="${path}" fill="none" stroke="#2F5D7C" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" />
</svg>`;
}
