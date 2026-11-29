import { describe, expect, it } from 'vitest';
import {
  cubicBezier,
  evaluateBezier,
  linearBezier,
  quadraticBezier,
  sampleBezier,
} from './bezier';

function expectPointClose(actual: { x: number; y: number }, expected: { x: number; y: number }) {
  expect(actual.x).toBeCloseTo(expected.x, 10);
  expect(actual.y).toBeCloseTo(expected.y, 10);
}

describe('curvas de Bézier', () => {
  const linearPoints = [{ x: -6, y: -2 }, { x: 6, y: 3 }] as const;
  const quadraticPoints = [{ x: -6, y: 0 }, { x: 0, y: 6 }, { x: 6, y: 0 }] as const;
  const cubicPoints = [{ x: -7, y: -3 }, { x: -4, y: 6 }, { x: 4, y: -6 }, { x: 7, y: 3 }] as const;

  it('calcula a curva linear reutilizando LERP', () => {
    expectPointClose(linearBezier(...linearPoints, 0.5), { x: 0, y: 0.5 });
  });

  it('calcula o exemplo quadrático B(0.5) = (0,3)', () => {
    expectPointClose(quadraticBezier(...quadraticPoints, 0.5), { x: 0, y: 3 });
  });

  it('calcula a curva cúbica com pesos 1/8, 3/8, 3/8 e 1/8 em t=0.5', () => {
    expectPointClose(cubicBezier(...cubicPoints, 0.5), { x: 0, y: 0 });
  });

  it.each([0, 1])('preserva os extremos das três curvas em t=%i', (t) => {
    const endpointIndex = t === 0 ? 0 : 1;
    expect(linearBezier(...linearPoints, t)).toEqual(linearPoints[endpointIndex]);
    expect(quadraticBezier(...quadraticPoints, t)).toEqual(quadraticPoints[t === 0 ? 0 : 2]);
    expect(cubicBezier(...cubicPoints, t)).toEqual(cubicPoints[t === 0 ? 0 : 3]);
  });

  it('mantém pontos de controle coincidentes e pontos colineares', () => {
    const same = { x: -2, y: 4 };
    expect(quadraticBezier(same, same, same, 0.63)).toEqual(same);
    expectPointClose(quadraticBezier(
      { x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 2 }, 0.25,
    ), { x: 0.5, y: 0.5 });
  });

  it('avalia coordenadas negativas', () => {
    expectPointClose(linearBezier({ x: -8, y: -6 }, { x: -2, y: -10 }, 0.5), { x: -5, y: -8 });
  });

  it('equivale a formulação geral de Bernstein para os graus 1, 2 e 3', () => {
    for (const t of [0, 0.17, 0.5, 0.91, 1]) {
      expectPointClose(evaluateBezier(linearPoints, t), linearBezier(...linearPoints, t));
      expectPointClose(evaluateBezier(quadraticPoints, t), quadraticBezier(...quadraticPoints, t));
      expectPointClose(evaluateBezier(cubicPoints, t), cubicBezier(...cubicPoints, t));
    }
  });

  it('amostra intervalos uniformes e inclui os pontos inicial e final', () => {
    const samples = sampleBezier(quadraticPoints, 4);
    expect(samples).toHaveLength(5);
    expect(samples[0]).toEqual(quadraticPoints[0]);
    expect(samples[4]).toEqual(quadraticPoints[2]);
    expectPointClose(samples[2]!, { x: 0, y: 3 });
  });

  it('não altera os pontos de controle recebidos', () => {
    const points = [{ x: -6, y: 0 }, { x: 0, y: 6 }, { x: 6, y: 0 }];
    const original = structuredClone(points);
    evaluateBezier(points, 0.25);
    sampleBezier(points, 5);
    expect(points).toEqual(original);
  });

  it('rejeita amostragens inválidas, pontos ausentes e coordenadas não finitas', () => {
    expect(() => sampleBezier(quadraticPoints, 0)).toThrow(RangeError);
    expect(() => sampleBezier(quadraticPoints, Number.NaN)).toThrow(RangeError);
    expect(() => evaluateBezier([], 0.5)).toThrow(RangeError);
    expect(() => evaluateBezier([{ x: Number.NaN, y: 0 }], 0.5)).toThrow(RangeError);
    expect(() => linearBezier({ x: 0, y: Number.POSITIVE_INFINITY }, { x: 1, y: 1 }, 0.5)).toThrow(RangeError);
    expect(() => evaluateBezier(linearPoints, 1.5)).toThrow(RangeError);
  });
});
