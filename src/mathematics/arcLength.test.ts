import { describe, expect, it } from 'vitest';
import { approximateArcLength, createArcLengthTable, distanceAtParameter, parameterAtDistance, positionAtDistance } from './arcLength';

describe('comprimento de arco aproximado', () => {
  it('aproxima o comprimento de um segmento de reta', () => {
    const points = [{ x: -2, y: -3 }, { x: 4, y: 5 }];
    expect(approximateArcLength(points, 40)).toBeCloseTo(10, 12);
  });

  it('acumula distância por amostras e interpola a distância em t', () => {
    const table = createArcLengthTable([{ x: 0, y: 0 }, { x: 4, y: 0 }], 4);
    expect(table.samples.map(({ cumulativeLength }) => cumulativeLength)).toEqual([0, 1, 2, 3, 4]);
    expect(distanceAtParameter(table, 0.375)).toBeCloseTo(1.5, 12);
  });

  it('converte distância em parâmetro e posição entre amostras', () => {
    const table = createArcLengthTable([{ x: 0, y: 0 }, { x: 4, y: 0 }], 4);
    expect(parameterAtDistance(table, 1.5)).toBeCloseTo(0.375, 12);
    expect(positionAtDistance(table, 1.5)).toEqual({ t: 0.375, point: { x: 1.5, y: 0 }, cumulativeLength: 1.5 });
  });

  it('limita distância ao intervalo percorrido', () => {
    const table = createArcLengthTable([{ x: 0, y: 0 }, { x: 2, y: 0 }], 8);
    expect(parameterAtDistance(table, -1)).toBe(0);
    expect(parameterAtDistance(table, 8)).toBe(1);
    expect(positionAtDistance(table, 8).point).toEqual({ x: 2, y: 0 });
  });

  it('trata curva de comprimento zero sem dividir por zero', () => {
    const table = createArcLengthTable([{ x: 2, y: -1 }, { x: 2, y: -1 }, { x: 2, y: -1 }], 10);
    expect(table.totalLength).toBe(0);
    expect(parameterAtDistance(table, 0)).toBe(0);
    expect(positionAtDistance(table, 0)).toEqual({ t: 0, point: { x: 2, y: -1 }, cumulativeLength: 0 });
  });

  it('rejeita parâmetros, segmentos e distâncias inválidos', () => {
    expect(() => createArcLengthTable([{ x: 0, y: 0 }, { x: 1, y: 1 }], 0)).toThrow(RangeError);
    expect(() => parameterAtDistance(createArcLengthTable([{ x: 0, y: 0 }, { x: 1, y: 1 }]), Number.NaN)).toThrow(RangeError);
    expect(() => distanceAtParameter(createArcLengthTable([{ x: 0, y: 0 }, { x: 1, y: 1 }]), 1.1)).toThrow(RangeError);
  });
});
