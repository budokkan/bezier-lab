import type { Point2D } from '../types/geometry';
import { distance, magnitude } from './vectors';

export const CURVE_COMPARISON_ABSOLUTE_TOLERANCE = 1e-10;
export const CURVE_COMPARISON_RELATIVE_TOLERANCE = 1e-10;

export interface CurveComparison {
  distance: number;
  tolerance: number;
  equivalent: boolean;
}

/** Compares two evaluations using an absolute-plus-relative distance tolerance. */
export function compareCurveEvaluations(
  first: Point2D,
  second: Point2D,
  controlPoints: readonly Point2D[],
): CurveComparison {
  const allPoints = [first, second, ...controlPoints];
  if (allPoints.some((point) => !Number.isFinite(point.x) || !Number.isFinite(point.y))) {
    throw new RangeError('A comparação requer coordenadas finitas.');
  }

  const difference = distance(first, second);
  const scale = Math.max(1, ...allPoints.map((point) => magnitude(point)));
  const tolerance = CURVE_COMPARISON_ABSOLUTE_TOLERANCE
    + CURVE_COMPARISON_RELATIVE_TOLERANCE * scale;

  return { distance: difference, tolerance, equivalent: difference <= tolerance };
}
