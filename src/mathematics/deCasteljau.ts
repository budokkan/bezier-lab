import type { Point2D } from '../types/geometry';
import { validateDegree, validateParameter } from './bernstein';
import { lerp } from './interpolation';

function validateControlPoints(controlPoints: readonly Point2D[]): void {
  if (controlPoints.length < 2) {
    throw new RangeError('O algoritmo de De Casteljau precisa de ao menos dois pontos de controle.');
  }
  validateDegree(controlPoints.length - 1);
  for (const point of controlPoints) {
    if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) {
      throw new RangeError('As coordenadas dos pontos de controle devem ser finitas.');
    }
  }
}

/**
 * Returns the original controls followed by each successive interpolation
 * level. Each new level has one fewer point, and the final level is B(t).
 */
export function deCasteljauLevels(
  controlPoints: readonly Point2D[],
  t: number,
): Point2D[][] {
  validateControlPoints(controlPoints);
  validateParameter(t);

  const levels: Point2D[][] = [controlPoints.map((point) => ({ ...point }))];
  let currentLevel = levels[0]!;

  while (currentLevel.length > 1) {
    const nextLevel = currentLevel.slice(0, -1).map((point, index) =>
      lerp(point, currentLevel[index + 1]!, t));
    levels.push(nextLevel);
    currentLevel = nextLevel;
  }

  return levels;
}

/** Evaluates a Bézier curve using successive linear interpolations. */
export function evaluateDeCasteljau(
  controlPoints: readonly Point2D[],
  t: number,
): Point2D {
  const levels = deCasteljauLevels(controlPoints, t);
  return { ...levels[levels.length - 1]![0]! };
}
