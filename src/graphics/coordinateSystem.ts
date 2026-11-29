import type { CoordinateSystemConfig, Point2D } from '../types/geometry';

function validateConversionInput(point: Point2D, config: CoordinateSystemConfig): void {
  if (![point.x, point.y, config.width, config.height, config.scale].every(Number.isFinite)
    || config.width < 0 || config.height < 0 || config.scale <= 0) {
    throw new RangeError('Ponto, dimensões e escala do Canvas devem ser finitos; a escala deve ser positiva.');
  }
}

/** Maps Cartesian coordinates to canvas coordinates, whose origin is top-left. */
export function mathToCanvas(
  point: Point2D,
  config: CoordinateSystemConfig,
): Point2D {
  validateConversionInput(point, config);
  const result = {
    x: config.width / 2 + point.x * config.scale,
    y: config.height / 2 - point.y * config.scale,
  };
  if (!Number.isFinite(result.x) || !Number.isFinite(result.y)) {
    throw new RangeError('A conversão produziu coordenadas fora do intervalo numérico finito.');
  }
  return result;
}

/** Maps top-left-origin canvas coordinates to Cartesian coordinates. */
export function canvasToMath(
  point: Point2D,
  config: CoordinateSystemConfig,
): Point2D {
  validateConversionInput(point, config);
  const result = {
    x: (point.x - config.width / 2) / config.scale,
    y: (config.height / 2 - point.y) / config.scale,
  };
  if (!Number.isFinite(result.x) || !Number.isFinite(result.y)) {
    throw new RangeError('A conversão produziu coordenadas fora do intervalo numérico finito.');
  }
  return result;
}
