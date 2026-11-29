import type { Point2D } from '../types/geometry';
import { multiplyMatrices, type Matrix } from './matrices';

export type BezierDegree = 1 | 2 | 3;

const BASIS_MATRICES: Record<BezierDegree, Matrix> = {
  1: [[-1, 1], [1, 0]],
  2: [[1, -2, 1], [-2, 2, 0], [1, 0, 0]],
  3: [[-1, 3, -3, 1], [3, -6, 3, 0], [-3, 3, 0, 0], [1, 0, 0, 0]],
};

export function getBezierBasisMatrix(degree: BezierDegree): Matrix {
  return BASIS_MATRICES[degree].map((row) => [...row]);
}

/** Builds T=[t^n,...,t,1], matching the basis matrix convention. */
export function buildBezierParameterMatrix(t: number, degree: BezierDegree): number[][] {
  if (!Number.isFinite(t) || t < 0 || t > 1) throw new RangeError('O parâmetro t deve pertencer a [0, 1].');
  return [Array.from({ length: degree + 1 }, (_, index) => t ** (degree - index))];
}

export function buildBezierGeometryMatrix(controlPoints: readonly Point2D[]): number[][] {
  if (controlPoints.length < 2 || controlPoints.length > 4) {
    throw new RangeError('A forma matricial aceita curvas de Bézier de grau 1, 2 ou 3.');
  }
  if (controlPoints.some(({ x, y }) => !Number.isFinite(x) || !Number.isFinite(y))) {
    throw new RangeError('Os pontos de controle devem conter coordenadas finitas.');
  }
  return controlPoints.map(({ x, y }) => [x, y]);
}

export function evaluateBezierMatrix(controlPoints: readonly Point2D[], t: number): Point2D {
  const degree = (controlPoints.length - 1) as BezierDegree;
  if (degree < 1 || degree > 3) throw new RangeError('A forma matricial aceita grau 1, 2 ou 3.');
  const parameter = buildBezierParameterMatrix(t, degree);
  const basisProduct = multiplyMatrices(parameter, getBezierBasisMatrix(degree));
  const result = multiplyMatrices(basisProduct, buildBezierGeometryMatrix(controlPoints));
  return { x: result[0]![0]!, y: result[0]![1]! };
}
