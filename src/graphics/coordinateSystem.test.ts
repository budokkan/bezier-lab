import { describe, expect, it } from 'vitest';
import { canvasToMath, mathToCanvas } from './coordinateSystem';

describe('conversões do sistema de coordenadas', () => {
  const config = { width: 800, height: 600, scale: 40 };
  const testCases = [
    [{ x: 0, y: 0 }, { x: 400, y: 300 }],
    [{ x: 2, y: 3 }, { x: 480, y: 180 }],
    [{ x: -2, y: -3 }, { x: 320, y: 420 }],
  ] as const;

  it.each(testCases)('converte %o para a tela', (mathPoint, canvasPoint) => {
    expect(mathToCanvas(mathPoint, config)).toEqual(canvasPoint);
  });

  it.each(testCases)('recupera %o após ida e volta', (mathPoint) => {
    const roundTrip = canvasToMath(mathToCanvas(mathPoint, config), config);
    expect(roundTrip.x).toBeCloseTo(mathPoint.x, 10);
    expect(roundTrip.y).toBeCloseTo(mathPoint.y, 10);
  });

  it('rejeita escala inválida, dimensões não finitas e resultados fora da faixa', () => {
    expect(() => mathToCanvas({ x: 1, y: 1 }, { ...config, scale: 0 })).toThrow(RangeError);
    expect(() => canvasToMath({ x: 1, y: 1 }, { ...config, scale: -1 })).toThrow(RangeError);
    expect(() => mathToCanvas({ x: Number.NaN, y: 0 }, config)).toThrow(RangeError);
    expect(() => canvasToMath({ x: 1, y: 1 }, { ...config, width: Infinity })).toThrow(RangeError);
    expect(() => mathToCanvas({ x: Number.MAX_VALUE, y: 0 }, config)).toThrow(RangeError);
  });
});
