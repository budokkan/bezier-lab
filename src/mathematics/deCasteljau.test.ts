import { describe, expect, it } from 'vitest';
import { evaluateBezier } from './bezier';
import { deCasteljauLevels, evaluateDeCasteljau } from './deCasteljau';

function expectPointClose(actual: { x: number; y: number }, expected: { x: number; y: number }) {
  expect(actual.x).toBeCloseTo(expected.x, 10);
  expect(actual.y).toBeCloseTo(expected.y, 10);
}

describe('algoritmo de De Casteljau', () => {
  const linearPoints = [{ x: -6, y: -2 }, { x: 6, y: 3 }] as const;
  const quadraticPoints = [{ x: -6, y: 0 }, { x: 0, y: 6 }, { x: 6, y: 0 }] as const;
  const cubicPoints = [{ x: -7, y: -3 }, { x: -4, y: 6 }, { x: 4, y: -6 }, { x: 7, y: 3 }] as const;

  it('avalia a curva linear reutilizando interpolações LERP', () => {
    expectPointClose(evaluateDeCasteljau(linearPoints, 0.5), { x: 0, y: 0.5 });
    expect(deCasteljauLevels(linearPoints, 0.5).map((level) => level.length)).toEqual([2, 1]);
  });

  it('calcula os níveis intermediários do exemplo quadrático', () => {
    const levels = deCasteljauLevels(quadraticPoints, 0.5);
    expect(levels).toHaveLength(3);
    expect(levels.map((level) => level.length)).toEqual([3, 2, 1]);
    expect(levels[1]).toEqual([{ x: -3, y: 3 }, { x: 3, y: 3 }]);
    expect(levels[2]).toEqual([{ x: 0, y: 3 }]);
    expect(evaluateDeCasteljau(quadraticPoints, 0.5)).toEqual({ x: 0, y: 3 });
  });

  it('calcula a curva cúbica inicial em t=0.5', () => {
    const levels = deCasteljauLevels(cubicPoints, 0.5);
    expect(levels.map((level) => level.length)).toEqual([4, 3, 2, 1]);
    expectPointClose(levels[3]![0]!, { x: 0, y: 0 });
  });

  it.each([0, 1])('preserva o extremo correto em t=%i', (t) => {
    expect(evaluateDeCasteljau(linearPoints, t)).toEqual(linearPoints[t === 0 ? 0 : 1]);
    expect(evaluateDeCasteljau(quadraticPoints, t)).toEqual(quadraticPoints[t === 0 ? 0 : 2]);
    expect(evaluateDeCasteljau(cubicPoints, t)).toEqual(cubicPoints[t === 0 ? 0 : 3]);
  });

  it('mantém pontos coincidentes e calcula pontos colineares', () => {
    const point = { x: -2, y: 4 };
    expect(evaluateDeCasteljau([point, point, point, point], 0.38)).toEqual(point);
    expectPointClose(evaluateDeCasteljau([
      { x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 2 },
    ], 0.25), { x: 0.5, y: 0.5 });
  });

  it('suporta coordenadas negativas', () => {
    expectPointClose(evaluateDeCasteljau([
      { x: -8, y: -6 }, { x: -5, y: -8 }, { x: -2, y: -10 },
    ], 0.5), { x: -5, y: -8 });
  });

  it('produz níveis independentes dos pontos recebidos', () => {
    const points = [{ x: -6, y: 0 }, { x: 0, y: 6 }, { x: 6, y: 0 }];
    const original = structuredClone(points);
    const levels = deCasteljauLevels(points, 0.5);
    levels[0]![0]!.x = 99;
    expect(points).toEqual(original);
  });

  it('equivale à avaliação geral de Bernstein em graus 1, 2 e 3', () => {
    for (const controlPoints of [linearPoints, quadraticPoints, cubicPoints]) {
      for (const t of [0, 0.13, 0.5, 0.86, 1]) {
        expectPointClose(evaluateDeCasteljau(controlPoints, t), evaluateBezier(controlPoints, t));
      }
    }
  });

  it('rejeita quantidade insuficiente de pontos, t inválido e coordenadas não finitas', () => {
    expect(() => deCasteljauLevels([], 0.5)).toThrow(RangeError);
    expect(() => evaluateDeCasteljau([{ x: 0, y: 1 }], 0.5)).toThrow(RangeError);
    expect(() => evaluateDeCasteljau(linearPoints, Number.NaN)).toThrow(RangeError);
    expect(() => evaluateDeCasteljau(linearPoints, 1.1)).toThrow(RangeError);
    expect(() => evaluateDeCasteljau([{ x: Number.POSITIVE_INFINITY, y: 0 }, { x: 1, y: 1 }], 0.5)).toThrow(RangeError);
  });
});
