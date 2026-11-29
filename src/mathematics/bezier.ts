import type { Point2D } from '../types/geometry';
import { bernsteinWeights, validateDegree, validateParameter } from './bernstein';
import { lerp } from './interpolation';

export const DEFAULT_BEZIER_SEGMENTS = 120;

function validateControlPoints(controlPoints: readonly Point2D[]): void {
  if (controlPoints.length === 0) {
    throw new RangeError('A curva precisa de pelo menos um ponto de controle.');
  }

  validateDegree(controlPoints.length - 1);
  for (const point of controlPoints) {
    if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) {
      throw new RangeError('As coordenadas dos pontos de controle devem ser finitas.');
    }
  }
}

/** Evaluates an arbitrary-degree Bézier curve with Bernstein basis weights. */
export function evaluateBezier(controlPoints: readonly Point2D[], t: number): Point2D {
  validateControlPoints(controlPoints);
  validateParameter(t);

  const weights = bernsteinWeights(controlPoints.length - 1, t);
  return controlPoints.reduce((result, point, index) => ({
    x: result.x + weights[index]! * point.x,
    y: result.y + weights[index]! * point.y,
  }), { x: 0, y: 0 });
}

/** Evaluates a linear Bézier curve by reusing the existing LERP operation. */
export function linearBezier(p0: Point2D, p1: Point2D, t: number): Point2D {
  validateControlPoints([p0, p1]);
  validateParameter(t);
  return lerp(p0, p1, t);
}

/** Evaluates a quadratic Bézier curve using its three control points. */
export function quadraticBezier(
  p0: Point2D,
  p1: Point2D,
  p2: Point2D,
  t: number,
): Point2D {
  return evaluateBezier([p0, p1, p2], t);
}

/** Evaluates a cubic Bézier curve using its four control points. */
export function cubicBezier(
  p0: Point2D,
  p1: Point2D,
  p2: Point2D,
  p3: Point2D,
  t: number,
): Point2D {
  return evaluateBezier([p0, p1, p2, p3], t);
}

/**
 * Samples a curve at evenly spaced parameters from 0 to 1, inclusive.
 * `segments` is the number of intervals, so the result has segments + 1 points.
 */
export function sampleBezier(
  controlPoints: readonly Point2D[],
  segments = DEFAULT_BEZIER_SEGMENTS,
): Point2D[] {
  validateControlPoints(controlPoints);
  if (!Number.isSafeInteger(segments) || segments < 1 || segments > 10000) {
    throw new RangeError('A quantidade de segmentos deve ser um inteiro entre 1 e 10000.');
  }

  const lastIndex = controlPoints.length - 1;
  return Array.from({ length: segments + 1 }, (_, index) => {
    if (index === 0) return { ...controlPoints[0]! };
    if (index === segments) return { ...controlPoints[lastIndex]! };
    return evaluateBezier(controlPoints, index / segments);
  });
}
