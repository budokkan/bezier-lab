import { describe, expect, it } from 'vitest';
import { lerp } from './interpolation';

describe('interpolação linear', () => {
  const a = { x: -6, y: -2 };
  const b = { x: 6, y: 3 };
  const testCases = [
    [0, a],
    [0.25, { x: -3, y: -0.75 }],
    [0.5, { x: 0, y: 0.5 }],
    [0.75, { x: 3, y: 1.75 }],
    [1, b],
  ] as const;

  it.each(testCases)('calcula P(%s)', (t, expected) => {
    const actual = lerp(a, b, t);
    expect(actual.x).toBeCloseTo(expected.x, 10);
    expect(actual.y).toBeCloseTo(expected.y, 10);
  });

  it('mantém pontos coincidentes em qualquer t', () => {
    expect(lerp({ x: -2, y: 4 }, { x: -2, y: 4 }, 0.37)).toEqual({ x: -2, y: 4 });
  });

  it('interpola coordenadas negativas', () => {
    const point = lerp({ x: -8, y: -6 }, { x: -2, y: -10 }, 0.5);
    expect(point.x).toBeCloseTo(-5, 10);
    expect(point.y).toBeCloseTo(-8, 10);
  });

  it('evita overflow intermediário para extremos finitos e preserva extrapolação', () => {
    expect(lerp({ x: -1e308, y: 0 }, { x: 1e308, y: 2 }, 0.5)).toEqual({ x: 0, y: 1 });
    expect(lerp({ x: 0, y: 0 }, { x: 2, y: 4 }, 1.5)).toEqual({ x: 3, y: 6 });
  });

  it('rejeita coordenadas, parâmetro ou resultado não finitos', () => {
    expect(() => lerp({ x: Number.NaN, y: 0 }, { x: 1, y: 1 }, 0.5)).toThrow(RangeError);
    expect(() => lerp({ x: 0, y: 0 }, { x: 1, y: 1 }, Infinity)).toThrow(RangeError);
    expect(() => lerp({ x: -1e308, y: 0 }, { x: 1e308, y: 0 }, 2)).toThrow(RangeError);
  });
});
