import { describe, expect, it } from 'vitest';
import {
  bernsteinPolynomial,
  bernsteinWeights,
  binomialCoefficient,
  MAX_BERNSTEIN_DEGREE,
  validateDegree,
  validateIndex,
  validateParameter,
} from './bernstein';

describe('polinômios de Bernstein', () => {
  it('calcula coeficientes binomiais incluindo os limites', () => {
    expect(binomialCoefficient(0, 0)).toBe(1);
    expect(binomialCoefficient(5, 2)).toBe(10);
    expect(binomialCoefficient(5, 4)).toBe(5);
  });

  it('calcula b(i,n,t) pela definição', () => {
    expect(bernsteinPolynomial(0, 2, 0.5)).toBeCloseTo(0.25, 12);
    expect(bernsteinPolynomial(1, 2, 0.5)).toBeCloseTo(0.5, 12);
    expect(bernsteinPolynomial(2, 2, 0.5)).toBeCloseTo(0.25, 12);
  });

  it.each([0, 1, 2, 3, 8, 32, 1024])(
    'gera pesos não negativos cuja soma é um para grau %i em t=0.37',
    (degree) => {
      const weights = bernsteinWeights(degree, 0.37);
      expect(weights).toHaveLength(degree + 1);
      expect(weights.every((weight) => weight >= 0)).toBe(true);
      expect(weights.reduce((sum, weight) => sum + weight, 0)).toBeCloseTo(1, 10);
    },
  );

  it('atribui peso unitário ao índice correto nos extremos', () => {
    expect(bernsteinWeights(3, 0)).toEqual([1, 0, 0, 0]);
    expect(bernsteinWeights(3, 1)).toEqual([0, 0, 0, 1]);
    expect(bernsteinWeights(0, 0.4)).toEqual([1]);
  });

  it('rejeita parâmetros fora de [0,1] e não finitos', () => {
    for (const t of [-0.01, 1.01, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() => validateParameter(t)).toThrow(RangeError);
      expect(() => bernsteinWeights(2, t)).toThrow(RangeError);
    }
  });

  it('rejeita graus e índices inválidos', () => {
    for (const degree of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, MAX_BERNSTEIN_DEGREE + 1]) {
      expect(() => validateDegree(degree)).toThrow(RangeError);
    }
    for (const index of [-1, 3, 0.5, Number.NaN]) {
      expect(() => validateIndex(index, 2)).toThrow(RangeError);
    }
    expect(() => validateIndex(0, -1)).toThrow(RangeError);
  });
});
