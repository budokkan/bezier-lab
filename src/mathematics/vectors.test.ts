import { describe, expect, it } from 'vitest';
import { add, distance, dotProduct, magnitude, normalize, scale, subtract } from './vectors';

const closeToPoint = (actual: { x: number; y: number }, expected: { x: number; y: number }) => {
  expect(actual.x).toBeCloseTo(expected.x, 10);
  expect(actual.y).toBeCloseTo(expected.y, 10);
};

describe('operações vetoriais', () => {
  it('soma vetores sem alterar os argumentos', () => {
    const a = { x: 2, y: -3 };
    const b = { x: -4, y: 5 };
    closeToPoint(add(a, b), { x: -2, y: 2 });
    expect(a).toEqual({ x: 2, y: -3 });
    expect(b).toEqual({ x: -4, y: 5 });
  });

  it('subtrai vetores', () => closeToPoint(subtract({ x: 7, y: 2 }, { x: 3, y: 5 }), { x: 4, y: -3 }));
  it('multiplica por escalar', () => closeToPoint(scale({ x: -2, y: 4 }, 2.5), { x: -5, y: 10 }));
  it('calcula magnitude', () => expect(magnitude({ x: 3, y: 4 })).toBeCloseTo(5, 10));
  it('calcula distância', () => expect(distance({ x: -2, y: -1 }, { x: 1, y: 3 })).toBeCloseTo(5, 10));
  it('calcula produto escalar', () => expect(dotProduct({ x: 2, y: 3 }, { x: 4, y: -1 })).toBe(5));
  it('normaliza um vetor não nulo', () => closeToPoint(normalize({ x: 3, y: 4 }), { x: 0.6, y: 0.8 }));
  it('mantém o vetor nulo como vetor nulo', () => closeToPoint(normalize({ x: 0, y: 0 }), { x: 0, y: 0 }));
});
