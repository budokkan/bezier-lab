import { mathToCanvas } from './coordinateSystem';
import { distance } from '../mathematics/vectors';
import type { CoordinateSystemConfig, Point2D } from '../types/geometry';

/** Clamps a CSS-pixel position to the visible Canvas area with an optional inset. */
export function clampCanvasPoint(
  point: Point2D,
  config: CoordinateSystemConfig,
  inset = 0,
): Point2D {
  if (![point.x, point.y, config.width, config.height, inset].every(Number.isFinite)
    || config.width <= 0 || config.height <= 0 || inset < 0) {
    throw new RangeError('A posição, as dimensões e a margem do Canvas devem ser válidas.');
  }

  const margin = Math.min(inset, config.width / 2, config.height / 2);
  return {
    x: Math.min(config.width - margin, Math.max(margin, point.x)),
    y: Math.min(config.height - margin, Math.max(margin, point.y)),
  };
}

/**
 * Finds the nearest control point within a CSS-pixel hit radius. When points
 * overlap exactly, repeated selection cycles through the tied controls.
 */
export function findControlPointAtPosition(
  canvasPosition: Point2D,
  controlPoints: readonly Point2D[],
  config: CoordinateSystemConfig,
  previousSelection: number | null = null,
  hitRadius = 18,
): number | null {
  if (!Number.isFinite(hitRadius) || hitRadius < 0) {
    throw new RangeError('O raio de seleção deve ser um número finito não negativo.');
  }

  const distances = controlPoints.map((point, index) => ({
    index,
    distance: distance(canvasPosition, mathToCanvas(point, config)),
  }));
  const candidates = distances.filter((candidate) => candidate.distance <= hitRadius);
  if (candidates.length === 0) return null;

  const nearestDistance = Math.min(...candidates.map((candidate) => candidate.distance));
  const tiedCandidates = candidates
    .filter((candidate) => Math.abs(candidate.distance - nearestDistance) <= 1e-9)
    .sort((a, b) => a.index - b.index);
  const previousPosition = tiedCandidates.findIndex((candidate) => candidate.index === previousSelection);
  if (previousPosition >= 0 && tiedCandidates.length > 1) {
    return tiedCandidates[(previousPosition + 1) % tiedCandidates.length]!.index;
  }

  return tiedCandidates[0]!.index;
}
