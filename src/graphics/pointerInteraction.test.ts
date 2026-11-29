import { describe, expect, it } from 'vitest';
import { clampCanvasPoint, findControlPointAtPosition } from './pointerInteraction';

describe('seleção de pontos no Canvas', () => {
  const config = { width: 800, height: 600, scale: 40 };
  const points = [{ x: -2, y: 0 }, { x: 2, y: 0 }];

  it('seleciona o ponto mais próximo dentro do raio em pixels CSS', () => {
    expect(findControlPointAtPosition({ x: 320, y: 300 }, points, config)).toBe(0);
    expect(findControlPointAtPosition({ x: 400, y: 300 }, points, config)).toBeNull();
  });

  it('cicla a seleção entre controles coincidentes', () => {
    const coincident = [{ x: 1, y: -2 }, { x: 1, y: -2 }, { x: 1, y: -2 }];
    const pointer = { x: 440, y: 380 };
    expect(findControlPointAtPosition(pointer, coincident, config)).toBe(0);
    expect(findControlPointAtPosition(pointer, coincident, config, 0)).toBe(1);
    expect(findControlPointAtPosition(pointer, coincident, config, 2)).toBe(0);
  });

  it('limita a posição do ponteiro à área visível e mantém a margem', () => {
    expect(clampCanvasPoint({ x: -12, y: 700 }, config, 8)).toEqual({ x: 8, y: 592 });
  });

  it('rejeita raio de seleção inválido', () => {
    expect(() => findControlPointAtPosition({ x: 0, y: 0 }, points, config, null, -1)).toThrow(RangeError);
  });
});
