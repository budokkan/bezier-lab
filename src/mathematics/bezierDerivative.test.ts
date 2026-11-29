import { describe, expect, it } from 'vitest';
import {
  calculateBezierDerivativeControlPoints, calculateBezierTangent,
  calculateDerivativeMagnitude, calculateTangentAngle, evaluateBezierDerivative,
} from './bezierDerivative';
import type { Point2D } from '../types/geometry';

describe('derivadas de curvas Bézier', () => {
  it('calcula os controles e a derivada de uma curva linear', () => {
    const points = [{ x: -2, y: 4 }, { x: 6, y: 1 }];
    expect(calculateBezierDerivativeControlPoints(points)).toEqual([{ x: 8, y: -3 }]);
    expect(evaluateBezierDerivative(points, 0.4)).toEqual({ x: 8, y: -3 });
  });

  it('avalia derivadas quadráticas e cúbicas', () => {
    const quadratic = [{ x: 0, y: 0 }, { x: 2, y: 4 }, { x: 4, y: 0 }];
    expect(evaluateBezierDerivative(quadratic, 0.5)).toEqual({ x: 4, y: 0 });
    const cubic = [{ x: 0, y: 0 }, { x: 1, y: 3 }, { x: 4, y: 3 }, { x: 5, y: 0 }];
    expect(evaluateBezierDerivative(cubic, 0.5)).toEqual({ x: 6, y: 0 });
  });

  it('calcula limites, tangente, magnitude e orientação em radianos', () => {
    const points = [{ x: 0, y: 0 }, { x: 2, y: 2 }, { x: 4, y: 0 }];
    expect(evaluateBezierDerivative(points, 0)).toEqual({ x: 4, y: 4 });
    expect(evaluateBezierDerivative(points, 1)).toEqual({ x: 4, y: -4 });
    expect(calculateBezierTangent(points, 0.5)).toEqual({ x: 4, y: 0 });
    expect(calculateDerivativeMagnitude(points, 0)).toBeCloseTo(Math.sqrt(32), 12);
    expect(calculateTangentAngle(points, 0)).toBeCloseTo(Math.PI / 4, 12);
  });

  it('não atribui direção a uma tangente nula ou curva constante', () => {
    const coincident: Point2D[] = [{ x: 3, y: -2 }, { x: 3, y: -2 }, { x: 3, y: -2 }];
    expect(evaluateBezierDerivative(coincident, 0.5)).toEqual({ x: 0, y: 0 });
    expect(calculateTangentAngle(coincident, 0.5)).toBeNull();
    expect(calculateDerivativeMagnitude(coincident, 0.5)).toBe(0);
    expect(calculateBezierDerivativeControlPoints(coincident)).toEqual([{ x: 0, y: 0 }, { x: 0, y: 0 }]);
  });

  it('valida curvas, parâmetros e coordenadas não finitas sem mutação', () => {
    const source: Point2D[] = [{ x: -1, y: 3 }, { x: 2, y: 5 }];
    const snapshot = source.map((point) => ({ ...point }));
    expect(() => evaluateBezierDerivative(source, -0.01)).toThrow(RangeError);
    expect(() => calculateBezierDerivativeControlPoints([{ x: 0, y: Infinity }, { x: 1, y: 1 }])).toThrow(RangeError);
    expect(() => evaluateBezierDerivative([{ x: 1, y: 1 }], 0.5)).toThrow(RangeError);
    expect(source).toEqual(snapshot);
  });
});
