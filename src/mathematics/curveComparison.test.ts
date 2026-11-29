import { describe, expect, it } from 'vitest';
import { compareCurveEvaluations } from './curveComparison';

describe('comparação numérica de curvas', () => {
  it('usa distância euclidiana e tolerância relativa à escala dos controles', () => {
    const comparison = compareCurveEvaluations(
      { x: 1e8, y: 1e8 },
      { x: 1e8 + 0.005, y: 1e8 },
      [{ x: 1e8, y: 1e8 }],
    );
    expect(comparison.distance).toBeCloseTo(0.005, 8);
    expect(comparison.tolerance).toBeGreaterThan(0.005);
    expect(comparison.equivalent).toBe(true);
  });

  it('marca como não equivalentes resultados além da tolerância', () => {
    const comparison = compareCurveEvaluations(
      { x: 0, y: 0 },
      { x: 1e-5, y: 0 },
      [{ x: 0, y: 0 }, { x: 1, y: 1 }],
    );
    expect(comparison.distance).toBe(1e-5);
    expect(comparison.equivalent).toBe(false);
  });

  it('rejeita resultados não finitos', () => {
    expect(() => compareCurveEvaluations(
      { x: Number.NaN, y: 0 }, { x: 0, y: 0 }, [],
    )).toThrow(RangeError);
  });
});
