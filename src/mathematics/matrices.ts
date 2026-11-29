/** A rectangular matrix. Rows and entries are read-only to callers. */
export type Matrix = readonly (readonly number[])[];

function dimensions(matrix: Matrix, name: string): { rows: number; columns: number } {
  if (matrix.length === 0 || matrix[0]!.length === 0) {
    throw new RangeError(`${name} deve ter pelo menos uma linha e uma coluna.`);
  }
  const columns = matrix[0]!.length;
  if (matrix.some((row) => row.length !== columns || row.some((value) => !Number.isFinite(value)))) {
    throw new RangeError(`${name} deve ser retangular e conter apenas valores finitos.`);
  }
  return { rows: matrix.length, columns };
}

export function identityMatrix(size: number): number[][] {
  if (!Number.isInteger(size) || size < 1) throw new RangeError('A identidade requer dimensão inteira positiva.');
  return Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, column) => Number(row === column)));
}

export function multiplyMatrices(left: Matrix, right: Matrix): number[][] {
  const leftSize = dimensions(left, 'A matriz à esquerda');
  const rightSize = dimensions(right, 'A matriz à direita');
  if (leftSize.columns !== rightSize.rows) throw new RangeError('Dimensões incompatíveis para multiplicação.');
  return Array.from({ length: leftSize.rows }, (_, row) =>
    Array.from({ length: rightSize.columns }, (_, column) =>
      left[row]!.reduce((sum, value, index) => sum + value * right[index]![column]!, 0)));
}

export function multiplyMatrixByScalar(matrix: Matrix, scalar: number): number[][] {
  dimensions(matrix, 'A matriz');
  if (!Number.isFinite(scalar)) throw new RangeError('O escalar deve ser finito.');
  return matrix.map((row) => row.map((value) => value * scalar));
}

export function transposeMatrix(matrix: Matrix): number[][] {
  const { rows, columns } = dimensions(matrix, 'A matriz');
  return Array.from({ length: columns }, (_, column) =>
    Array.from({ length: rows }, (_, row) => matrix[row]![column]!));
}
