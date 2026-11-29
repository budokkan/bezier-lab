import type { Point2D, Vector2D } from '../types/geometry';
import { bernsteinWeights, validateDegree, validateParameter } from './bernstein';
import { displacement, magnitude, scale } from './vectors';

function validateControls(controlPoints: readonly Point2D[]): void {
  if (controlPoints.length < 2) throw new RangeError('A derivada requer ao menos dois pontos de controle.');
  validateDegree(controlPoints.length - 1);
  if (controlPoints.some(({ x, y }) => !Number.isFinite(x) || !Number.isFinite(y))) {
    throw new RangeError('Os pontos de controle devem possuir coordenadas finitas.');
  }
}

/** Returns the degree-scaled control vectors of the derivative curve. */
export function calculateBezierDerivativeControlPoints(
  controlPoints: readonly Point2D[],
): Vector2D[] {
  validateControls(controlPoints);
  const degree = controlPoints.length - 1;
  const result = Array.from({ length: degree }, (_, index) =>
    scale(displacement(controlPoints[index]!, controlPoints[index + 1]!), degree));
  if (result.some(({ x, y }) => !Number.isFinite(x) || !Number.isFinite(y))) {
    throw new RangeError('Os vetores da derivada excedem o intervalo numérico finito.');
  }
  return result;
}

/** Evaluates B'(t) = n Σ b(i,n−1,t)(P[i+1] − P[i]) in coordinate units per t. */
export function evaluateBezierDerivative(controlPoints: readonly Point2D[], t: number): Vector2D {
  validateControls(controlPoints);
  validateParameter(t);
  const derivativeControls = calculateBezierDerivativeControlPoints(controlPoints);
  const weights = bernsteinWeights(derivativeControls.length - 1, t);
  return derivativeControls.reduce((sum, vector, index) => ({
    x: sum.x + weights[index]! * vector.x,
    y: sum.y + weights[index]! * vector.y,
  }), { x: 0, y: 0 });
}

/** Alias clarifying that the derivative vector is tangent to the curve. */
export function calculateBezierTangent(controlPoints: readonly Point2D[], t: number): Vector2D {
  return evaluateBezierDerivative(controlPoints, t);
}

export function calculateDerivativeMagnitude(controlPoints: readonly Point2D[], t: number): number {
  return magnitude(evaluateBezierDerivative(controlPoints, t));
}

export interface BezierDerivativeAnalysis {
  tangent: Vector2D;
  magnitude: number;
  orientationRadians: number | null;
}

/** Computes tangent metrics together, using a scale-relative zero threshold for orientation. */
export function analyzeBezierDerivative(controlPoints: readonly Point2D[], t: number): BezierDerivativeAnalysis {
  const tangent = evaluateBezierDerivative(controlPoints, t);
  const derivativeScale = Math.max(...calculateBezierDerivativeControlPoints(controlPoints).map(magnitude));
  const numericalZeroThreshold = Number.EPSILON * derivativeScale * controlPoints.length * 8;
  const tangentMagnitude = magnitude(tangent);
  return {
    tangent,
    magnitude: tangentMagnitude,
    orientationRadians: tangentMagnitude <= numericalZeroThreshold ? null : Math.atan2(tangent.y, tangent.x),
  };
}

/** Returns the orientation in radians, or null because a zero tangent has no direction. */
export function calculateTangentAngle(controlPoints: readonly Point2D[], t: number): number | null {
  return analyzeBezierDerivative(controlPoints, t).orientationRadians;
}
