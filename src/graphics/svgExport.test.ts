import { describe, expect, it } from 'vitest';
import { calculateSvgViewBox, createBezierSvg, createBezierSvgPath } from './svgExport';
import type { Point2D } from '../types/geometry';

describe('exportação nativa SVG de Bézier', () => {
  it('exporta curva linear com M/L e inverte o eixo vertical para SVG', () => {
    const points = [{ x: -2, y: -1 }, { x: 4, y: 3 }];
    const path = createBezierSvgPath(points);
    expect(path).toMatch(/^M /);
    expect(path).toContain(' L ');
    expect(path).not.toContain('NaN');
    const svg = createBezierSvg(points);
    expect(svg).toContain('<path d="M ');
  });

  it('exporta curvas quadrática e cúbica com os comandos corretos', () => {
    expect(createBezierSvgPath([{ x: 0, y: 0 }, { x: 1, y: 2 }, { x: 3, y: 0 }])).toContain(' Q ');
    expect(createBezierSvgPath([{ x: 0, y: 0 }, { x: 1, y: 3 }, { x: 2, y: -2 }, { x: 3, y: 0 }])).toContain(' C ');
  });

  it('inclui elementos da curva dentro de viewBox com margem', () => {
    const points = [{ x: -4, y: -2 }, { x: 0, y: 5 }, { x: 7, y: -1 }];
    const box = calculateSvgViewBox(points);
    const svg = createBezierSvg(points);
    expect(box.width).toBeGreaterThan(11);
    expect(box.height).toBeGreaterThan(7);
    expect(svg).toContain(`viewBox="0 0 ${Number(box.width.toPrecision(12))} ${Number(box.height.toPrecision(12))}"`);
    expect(svg).toContain('stroke="#3aafbd"');
  });

  it('trata pontos e curvas degeneradas e permite ocultar ou incluir controles', () => {
    const same: Point2D[] = [{ x: 3, y: -2 }, { x: 3, y: -2 }];
    expect(calculateSvgViewBox(same).width).toBeGreaterThan(0);
    expect(createBezierSvg(same)).not.toContain('<circle');
    expect(createBezierSvg(same, true)).toContain('<circle');
    expect(createBezierSvg(same, true)).toContain('<polyline');
  });

  it('rejeita controles inválidos e não altera os dados recebidos', () => {
    const source: Point2D[] = [{ x: -1, y: 2 }, { x: 3, y: 4 }];
    const snapshot = source.map((point) => ({ ...point }));
    const svg = createBezierSvg(source, true);
    const viewBox = svg.match(/viewBox="0 0 ([\d.e+-]+) ([\d.e+-]+)"/);
    expect(viewBox).not.toBeNull();
    expect([Number(viewBox?.[1]), Number(viewBox?.[2])].every(Number.isFinite)).toBe(true);
    expect(source).toEqual(snapshot);
    expect(() => createBezierSvg([{ x: 0, y: 0 }, { x: Infinity, y: 1 }])).toThrow(RangeError);
    expect(() => createBezierSvg([{ x: 0, y: 0 }])).toThrow(RangeError);
    expect(() => createBezierSvgPath(source, { width: Infinity, height: 1, minimumX: 0, maximumY: 1 })).toThrow(RangeError);
  });
});
