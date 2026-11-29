/** A position in the Cartesian coordinate system. */
export interface Point2D {
  x: number;
  y: number;
}

/** A displacement or direction in two-dimensional space. */
export interface Vector2D {
  x: number;
  y: number;
}

/** Dimensions and scale used to map Cartesian points to a canvas. */
export interface CoordinateSystemConfig {
  width: number;
  height: number;
  scale: number;
}
