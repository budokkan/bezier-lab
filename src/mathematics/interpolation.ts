import type { Point2D } from '../types/geometry';

/**
 * Linearly interpolates between A and B using the weighted form
 * P(t) = (1-t)A + tB, avoiding the potentially overflowing difference B-A.
 * The mathematical definition accepts every real t; values in [0, 1]
 * describe the segment from A to B. The UI constrains t to [0, 1].
 */
export function lerp(a: Point2D, b: Point2D, t: number): Point2D {
  if (![a.x, a.y, b.x, b.y, t].every(Number.isFinite)) {
    throw new RangeError('LERP requer coordenadas e parâmetro finitos.');
  }
  if (t === 0) return { ...a };
  if (t === 1) return { ...b };
  const result = {
    x: (1 - t) * a.x + t * b.x,
    y: (1 - t) * a.y + t * b.y,
  };
  if (!Number.isFinite(result.x) || !Number.isFinite(result.y)) {
    throw new RangeError('LERP produziu coordenadas fora do intervalo numérico finito.');
  }
  return result;
}
