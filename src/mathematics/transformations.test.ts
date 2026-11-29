import { describe, expect, it } from 'vitest';
import { evaluateBezier } from './bezier';
import {
  composeTransformations, reflectionXMatrix, reflectionYMatrix, rotationMatrix, scaleMatrix,
  transformControlPoints, transformPoint, translationMatrix,
} from './transformations';
import type { Point2D } from '../types/geometry';

const closePoint = (actual: Point2D, expected: Point2D) => {
  expect(actual.x).toBeCloseTo(expected.x, 10);
  expect(actual.y).toBeCloseTo(expected.y, 10);
};

describe('transformações afins homogêneas', () => {
  it('translada, gira e escala pontos', () => {
    closePoint(transformPoint(translationMatrix(3, -2), { x: -1, y: 4 }), { x: 2, y: 2 });
    closePoint(transformPoint(rotationMatrix(Math.PI / 2), { x: 1, y: 0 }), { x: 0, y: 1 });
    closePoint(transformPoint(scaleMatrix(2, 3), { x: -2, y: 4 }), { x: -4, y: 12 });
  });
  it('usa origem ou pivô para rotação e escala', () => {
    closePoint(transformPoint(rotationMatrix(Math.PI, { x: 2, y: 0 }), { x: 3, y: 0 }), { x: 1, y: 0 });
    closePoint(transformPoint(scaleMatrix(2, 2, { x: 1, y: 0 }), { x: 3, y: 0 }), { x: 5, y: 0 });
  });
  it('reflete nos eixos X e Y e compõe na ordem informada', () => {
    closePoint(transformPoint(reflectionXMatrix(), { x: 2, y: -3 }), { x: 2, y: 3 });
    closePoint(transformPoint(reflectionYMatrix(), { x: 2, y: -3 }), { x: -2, y: -3 });
    const composed = composeTransformations(translationMatrix(1, 0), scaleMatrix(2, 2));
    closePoint(transformPoint(composed, { x: 1, y: 1 }), { x: 4, y: 2 });
  });
  it('transforma os controles sem modificar a lista original', () => {
    const controls = [{ x: -1, y: 2 }, { x: 3, y: 4 }];
    const result = transformControlPoints(translationMatrix(5, 1), controls);
    expect(result).toEqual([{ x: 4, y: 3 }, { x: 8, y: 5 }]);
    expect(controls).toEqual([{ x: -1, y: 2 }, { x: 3, y: 4 }]);
  });
  it('preserva a invariância afim de curvas lineares, quadráticas e cúbicas', () => {
    const controlSets = [
      [{ x: -2, y: 3 }, { x: 4, y: -1 }],
      [{ x: -2, y: 3 }, { x: 1, y: 5 }, { x: 4, y: -1 }],
      [{ x: -2, y: 3 }, { x: -1, y: 6 }, { x: 3, y: 4 }, { x: 4, y: -1 }],
    ];
    const matrix = composeTransformations(rotationMatrix(0.63, { x: 1, y: 2 }), scaleMatrix(1.5, 0.7, { x: 1, y: 2 }), translationMatrix(-3, 2));
    for (const controls of controlSets) {
      const transformed = transformControlPoints(matrix, controls);
      for (const t of [0, 0.25, 0.5, 0.75, 1]) {
        const direct = transformPoint(matrix, evaluateBezier(controls, t));
        const fromControls = evaluateBezier(transformed, t);
        closePoint(direct, fromControls);
      }
    }
  });
});
