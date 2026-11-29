import type { Point2D } from '../types/geometry';
import { sampleBezier } from './bezier';
import { distance } from './vectors';

export interface ArcLengthSample {
  t: number;
  point: Point2D;
  cumulativeLength: number;
}

export interface ArcLengthTable {
  samples: readonly ArcLengthSample[];
  totalLength: number;
}

export type ArcLengthPosition = ArcLengthSample;

/** Approximates the curve by straight segments and accumulates their Euclidean lengths. */
export function createArcLengthTable(
  controlPoints: readonly Point2D[],
  segments = 300,
): ArcLengthTable {
  const points = sampleBezier(controlPoints, segments);
  const firstControl = controlPoints[0]!;
  const isConstant = controlPoints.every((point) => point.x === firstControl.x && point.y === firstControl.y);
  if (isConstant) {
    return {
      samples: points.map((_, index) => ({
        t: index / segments,
        point: { ...firstControl },
        cumulativeLength: 0,
      })),
      totalLength: 0,
    };
  }
  let accumulated = 0;
  const samples = points.map((point, index): ArcLengthSample => {
    if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) {
      throw new RangeError('A amostragem produziu coordenadas não finitas.');
    }
    if (index > 0) accumulated += distance(points[index - 1]!, point);
    if (!Number.isFinite(accumulated)) throw new RangeError('O comprimento aproximado excedeu o intervalo finito.');
    return { t: index / segments, point, cumulativeLength: accumulated };
  });
  return { samples, totalLength: accumulated };
}

export function approximateArcLength(controlPoints: readonly Point2D[], segments = 300): number {
  return createArcLengthTable(controlPoints, segments).totalLength;
}

function validateDistance(table: ArcLengthTable, targetDistance: number): void {
  if (!Number.isFinite(targetDistance) || !Number.isFinite(table.totalLength) || table.totalLength < 0) {
    throw new RangeError('A distância e a tabela de comprimento devem ser finitas e não negativas.');
  }
  if (table.samples.length < 2) throw new RangeError('A tabela precisa conter pelo menos duas amostras.');
}

function findInterval(table: ArcLengthTable, value: number, byLength: boolean): [ArcLengthSample, ArcLengthSample] {
  const key = (sample: ArcLengthSample) => byLength ? sample.cumulativeLength : sample.t;
  let low = 0;
  let high = table.samples.length - 1;
  while (low + 1 < high) {
    const middle = Math.floor((low + high) / 2);
    if (key(table.samples[middle]!) <= value) low = middle;
    else high = middle;
  }
  return [table.samples[low]!, table.samples[high]!];
}

/** Maps a travelled distance to a parameter, clamped to the curve's length. */
export function parameterAtDistance(table: ArcLengthTable, targetDistance: number): number {
  validateDistance(table, targetDistance);
  if (table.totalLength === 0) return 0;
  const clampedDistance = Math.min(table.totalLength, Math.max(0, targetDistance));
  if (clampedDistance === 0) return 0;
  if (clampedDistance === table.totalLength) return 1;
  const [start, end] = findInterval(table, clampedDistance, true);
  const span = end.cumulativeLength - start.cumulativeLength;
  if (span === 0) return end.t;
  const fraction = (clampedDistance - start.cumulativeLength) / span;
  return start.t + fraction * (end.t - start.t);
}

/** Interpolates position and parameter between neighboring arc-length samples. */
export function positionAtDistance(table: ArcLengthTable, targetDistance: number): ArcLengthPosition {
  validateDistance(table, targetDistance);
  if (table.totalLength === 0) {
    const first = table.samples[0]!;
    return { t: 0, point: { ...first.point }, cumulativeLength: 0 };
  }
  const clampedDistance = Math.min(table.totalLength, Math.max(0, targetDistance));
  if (clampedDistance === 0) {
    const first = table.samples[0]!;
    return { t: first.t, point: { ...first.point }, cumulativeLength: 0 };
  }
  if (clampedDistance === table.totalLength) {
    const last = table.samples[table.samples.length - 1]!;
    return { t: last.t, point: { ...last.point }, cumulativeLength: table.totalLength };
  }
  const [start, end] = findInterval(table, clampedDistance, true);
  const span = end.cumulativeLength - start.cumulativeLength;
  const fraction = span === 0 ? 0 : (clampedDistance - start.cumulativeLength) / span;
  return {
    t: start.t + fraction * (end.t - start.t),
    point: {
      x: start.point.x + fraction * (end.point.x - start.point.x),
      y: start.point.y + fraction * (end.point.y - start.point.y),
    },
    cumulativeLength: clampedDistance,
  };
}

/** Estimates distance travelled at t by interpolating the table in parameter space. */
export function distanceAtParameter(table: ArcLengthTable, t: number): number {
  if (!Number.isFinite(t) || t < 0 || t > 1) throw new RangeError('O parâmetro t deve pertencer a [0, 1].');
  if (table.samples.length < 2) throw new RangeError('A tabela precisa conter pelo menos duas amostras.');
  if (table.totalLength === 0 || t === 0) return 0;
  if (t === 1) return table.totalLength;
  const [start, end] = findInterval(table, t, false);
  const fraction = (t - start.t) / (end.t - start.t);
  return start.cumulativeLength + fraction * (end.cumulativeLength - start.cumulativeLength);
}
