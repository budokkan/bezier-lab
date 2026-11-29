/** Maximum supported degree keeps coefficient calculations finite and bounded. */
export const MAX_BERNSTEIN_DEGREE = 1024;

/** Validates a polynomial degree and its numeric resource bound. */
export function validateDegree(degree: number): void {
  if (!Number.isSafeInteger(degree) || degree < 0 || degree > MAX_BERNSTEIN_DEGREE) {
    throw new RangeError(`O grau deve ser um inteiro entre 0 e ${MAX_BERNSTEIN_DEGREE}.`);
  }
}

/** Validates t for Bernstein weights on the closed unit interval. */
export function validateParameter(t: number): void {
  if (!Number.isFinite(t) || t < 0 || t > 1) {
    throw new RangeError('O parâmetro t deve ser finito e pertencer ao intervalo [0, 1].');
  }
}

/** Validates a Bernstein basis index i for a given degree n. */
export function validateIndex(index: number, degree: number): void {
  validateDegree(degree);
  if (!Number.isSafeInteger(index) || index < 0 || index > degree) {
    throw new RangeError('O índice i deve ser um inteiro entre 0 e n.');
  }
}

/** Returns the binomial coefficient C(n, i). */
export function binomialCoefficient(degree: number, index: number): number {
  validateIndex(index, degree);
  const smallerIndex = Math.min(index, degree - index);
  let coefficient = 1;

  for (let step = 1; step <= smallerIndex; step += 1) {
    coefficient *= (degree - smallerIndex + step) / step;
  }

  return coefficient;
}

/** Calculates b(i,n,t) = C(n,i) t^i (1-t)^(n-i). */
export function bernsteinPolynomial(index: number, degree: number, t: number): number {
  validateIndex(index, degree);
  validateParameter(t);
  return binomialCoefficient(degree, index)
    * t ** index
    * (1 - t) ** (degree - index);
}

/** Returns all Bernstein basis weights for a degree and t in [0, 1]. */
export function bernsteinWeights(degree: number, t: number): number[] {
  validateDegree(degree);
  validateParameter(t);
  return Array.from({ length: degree + 1 }, (_, index) =>
    bernsteinPolynomial(index, degree, t));
}
