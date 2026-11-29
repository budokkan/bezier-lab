import type { Point2D } from '../types/geometry';
import { displacement, scale, translate } from './vectors';

/**
 * Linearly interpolates between A and B using P(t) = (1-t)A + tB.
 * The mathematical definition accepts every real t; values in [0, 1]
 * describe the segment from A to B. The UI constrains t to [0, 1].
 */
export function lerp(a: Point2D, b: Point2D, t: number): Point2D {
  return translate(a, scale(displacement(a, b), t));
}
