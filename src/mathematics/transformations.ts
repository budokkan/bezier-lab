import type { Point2D } from '../types/geometry';
import { multiplyMatrices } from './matrices';

export type Matrix3x3 = readonly [readonly [number, number, number], readonly [number, number, number], readonly [number, number, number]];

function asMatrix3x3(rows: number[][]): Matrix3x3 {
  return rows as unknown as Matrix3x3;
}

export function translationMatrix(dx: number, dy: number): Matrix3x3 {
  if (![dx, dy].every(Number.isFinite)) throw new RangeError('A translação requer deslocamentos finitos.');
  return [[1, 0, dx], [0, 1, dy], [0, 0, 1]];
}

export function rotationMatrix(angleRadians: number, pivot: Point2D = { x: 0, y: 0 }): Matrix3x3 {
  if (!Number.isFinite(angleRadians) || !Number.isFinite(pivot.x) || !Number.isFinite(pivot.y)) {
    throw new RangeError('A rotação requer ângulo e pivô finitos.');
  }
  const c = Math.cos(angleRadians);
  const s = Math.sin(angleRadians);
  return composeTransformations(
    translationMatrix(-pivot.x, -pivot.y),
    [[c, -s, 0], [s, c, 0], [0, 0, 1]],
    translationMatrix(pivot.x, pivot.y),
  );
}

export function scaleMatrix(sx: number, sy: number, pivot: Point2D = { x: 0, y: 0 }): Matrix3x3 {
  if (![sx, sy, pivot.x, pivot.y].every(Number.isFinite)) throw new RangeError('A escala e o pivô devem ser finitos.');
  return composeTransformations(
    translationMatrix(-pivot.x, -pivot.y),
    [[sx, 0, 0], [0, sy, 0], [0, 0, 1]],
    translationMatrix(pivot.x, pivot.y),
  );
}

/** Reflects over the horizontal X axis through the origin. */
export function reflectionXMatrix(): Matrix3x3 {
  return [[1, 0, 0], [0, -1, 0], [0, 0, 1]];
}

/** Reflects over the vertical Y axis through the origin. */
export function reflectionYMatrix(): Matrix3x3 {
  return [[-1, 0, 0], [0, 1, 0], [0, 0, 1]];
}

/** Matrices are listed in application order; column vectors imply reverse product order. */
export function composeTransformations(...transforms: readonly Matrix3x3[]): Matrix3x3 {
  return transforms.reduce<Matrix3x3>(
    (combined, next) => asMatrix3x3(multiplyMatrices(next, combined)),
    [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  );
}

export function transformPoint(matrix: Matrix3x3, point: Point2D): Point2D {
  if (![point.x, point.y, ...matrix.flatMap((row) => [...row])].every(Number.isFinite)) {
    throw new RangeError('A transformação requer valores finitos.');
  }
  const result = multiplyMatrices(matrix, [[point.x], [point.y], [1]]);
  const w = result[2]![0]!;
  if (w === 0) throw new RangeError('O ponto transformado não possui coordenadas cartesianas finitas.');
  return { x: result[0]![0]! / w, y: result[1]![0]! / w };
}

export function transformControlPoints(matrix: Matrix3x3, points: readonly Point2D[]): Point2D[] {
  return points.map((point) => transformPoint(matrix, point));
}
