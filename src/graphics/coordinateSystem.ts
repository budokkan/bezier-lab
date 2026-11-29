import type { CoordinateSystemConfig, Point2D } from '../types/geometry';

/** Maps Cartesian coordinates to canvas coordinates, whose origin is top-left. */
export function mathToCanvas(
  point: Point2D,
  config: CoordinateSystemConfig,
): Point2D {
  return {
    x: config.width / 2 + point.x * config.scale,
    y: config.height / 2 - point.y * config.scale,
  };
}

/** Maps top-left-origin canvas coordinates to Cartesian coordinates. */
export function canvasToMath(
  point: Point2D,
  config: CoordinateSystemConfig,
): Point2D {
  return {
    x: (point.x - config.width / 2) / config.scale,
    y: (config.height / 2 - point.y) / config.scale,
  };
}
