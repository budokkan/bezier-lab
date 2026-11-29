import { describe, expect, it } from 'vitest';
import { cubicBezier, linearBezier, quadraticBezier } from './bezier';
import { bernsteinWeights } from './bernstein';
import { multiplyMatrices } from './matrices';
import { buildBezierGeometryMatrix, buildBezierParameterMatrix, evaluateBezierMatrix, getBezierBasisMatrix } from './bezierMatrix';
import type { Point2D } from '../types/geometry';

const closePoint = (actual: Point2D, expected: Point2D) => {
  expect(actual.x).toBeCloseTo(expected.x, 10);
  expect(actual.y).toBeCloseTo(expected.y, 10);
};

describe('representação matricial de Bézier', () => {
  const points: Point2D[][] = [
    [{ x: -6, y: -2 }, { x: 6, y: 3 }],
    [{ x: -3, y: 2 }, { x: 1, y: 7 }, { x: 5, y: -4 }],
    [{ x: -7, y: -3 }, { x: -4, y: 6 }, { x: 4, y: -6 }, { x: 7, y: 3 }],
  ];
  for (const [index, controls] of points.entries()) {
    const evaluate = index === 0 ? (t: number) => linearBezier(controls[0]!, controls[1]!, t)
      : index === 1 ? (t: number) => quadraticBezier(controls[0]!, controls[1]!, controls[2]!, t)
        : (t: number) => cubicBezier(controls[0]!, controls[1]!, controls[2]!, controls[3]!, t);
    it(`avalia grau ${index + 1} com a mesma base`, () => {
      for (const t of [0, 0.25, 0.5, 0.75, 1]) closePoint(evaluateBezierMatrix(controls, t), evaluate(t));
    });
  }
  it('expõe as três bases polinomiais e T em potências decrescentes', () => {
    expect(getBezierBasisMatrix(1)).toEqual([[-1, 1], [1, 0]]);
    expect(getBezierBasisMatrix(2)).toEqual([[1, -2, 1], [-2, 2, 0], [1, 0, 0]]);
    expect(getBezierBasisMatrix(3)).toEqual([[-1, 3, -3, 1], [3, -6, 3, 0], [-3, 3, 0, 0], [1, 0, 0, 0]]);
    expect(buildBezierParameterMatrix(0.5, 3)).toEqual([[0.125, 0.25, 0.5, 1]]);
  });
  it('produz pesos de Bernstein na mesma ordem ao multiplicar T·M', () => {
    for (const degree of [1, 2, 3] as const) {
      for (const t of [0, 0.25, 0.5, 0.75, 1]) {
        const parameter = buildBezierParameterMatrix(t, degree);
        const weights = multiplyMatrices(parameter, getBezierBasisMatrix(degree))[0]!;
        expect(weights).toEqual(bernsteinWeights(degree, t));
      }
    }
  });
  it('lida com controles coincidentes e coordenadas negativas', () => {
    const same = [{ x: -2, y: 5 }, { x: -2, y: 5 }, { x: -2, y: 5 }];
    closePoint(evaluateBezierMatrix(same, 0.3), { x: -2, y: 5 });
    expect(buildBezierGeometryMatrix(same)).toEqual([[-2, 5], [-2, 5], [-2, 5]]);
  });
  it('valida grau, t e coordenadas', () => {
    expect(() => evaluateBezierMatrix([{ x: 1, y: 2 }], 0.5)).toThrow(RangeError);
    expect(() => evaluateBezierMatrix(points[0]!, 1.1)).toThrow(RangeError);
    expect(() => buildBezierGeometryMatrix([{ x: Infinity, y: 0 }, { x: 0, y: 1 }])).toThrow(RangeError);
  });
});
