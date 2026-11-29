import type { Point2D, Vector2D } from '../types/geometry';

/** Adds two displacements and returns a new vector. */
export function add(a: Vector2D, b: Vector2D): Vector2D {
  return { x: a.x + b.x, y: a.y + b.y };
}

/** Subtracts vector b from vector a and returns a new vector. */
export function subtract(a: Vector2D, b: Vector2D): Vector2D {
  return { x: a.x - b.x, y: a.y - b.y };
}

/** Multiplies a vector by a scalar and returns a new vector. */
export function scale(vector: Vector2D, scalar: number): Vector2D {
  return { x: vector.x * scalar, y: vector.y * scalar };
}

/** Returns the Euclidean length of a vector. */
export function magnitude(vector: Vector2D): number {
  return Math.hypot(vector.x, vector.y);
}

/** Returns the Euclidean distance between two positions. */
export function distance(a: Point2D, b: Point2D): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/** Returns the scalar product of two vectors. */
export function dotProduct(a: Vector2D, b: Vector2D): number {
  return a.x * b.x + a.y * b.y;
}

/**
 * Returns a unit vector in the same direction. The zero vector has no
 * direction, so it is returned unchanged instead of producing NaN values.
 */
export function normalize(vector: Vector2D): Vector2D {
  const length = magnitude(vector);
  return length === 0 ? { x: 0, y: 0 } : scale(vector, 1 / length);
}

/** Returns the displacement from one position to another. */
export function displacement(from: Point2D, to: Point2D): Vector2D {
  return { x: to.x - from.x, y: to.y - from.y };
}

/** Translates a position by a displacement. */
export function translate(point: Point2D, vector: Vector2D): Point2D {
  return { x: point.x + vector.x, y: point.y + vector.y };
}
