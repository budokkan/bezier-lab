import { describe, expect, it } from 'vitest';
import { identityMatrix, multiplyMatrices, multiplyMatrixByScalar, transposeMatrix } from './matrices';

describe('operações matriciais', () => {
  it('cria identidade e retorna cópias independentes', () => {
    const identity = identityMatrix(3);
    expect(identity).toEqual([[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
    expect(identityMatrix(1)).toEqual([[1]]);
  });
  it('multiplica matrizes retangulares compatíveis', () => {
    expect(multiplyMatrices([[1, 2, 3], [4, 5, 6]], [[7], [8], [9]])).toEqual([[50], [122]]);
  });
  it('rejeita dimensões incompatíveis e matriz inválida', () => {
    expect(() => multiplyMatrices([[1, 2]], [[1, 2]])).toThrow(RangeError);
    expect(() => multiplyMatrices([[1, Number.NaN]], [[1], [2]])).toThrow(RangeError);
    expect(() => identityMatrix(0)).toThrow(RangeError);
  });
  it('multiplica por escalar sem modificar a entrada', () => {
    const source = [[1, -2], [3, 4]];
    expect(multiplyMatrixByScalar(source, 2)).toEqual([[2, -4], [6, 8]]);
    expect(source).toEqual([[1, -2], [3, 4]]);
  });
  it('transpõe matrizes não quadradas', () => {
    expect(transposeMatrix([[1, 2, 3], [4, 5, 6]])).toEqual([[1, 4], [2, 5], [3, 6]]);
  });
});
