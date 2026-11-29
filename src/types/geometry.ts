/** A point in the Cartesian coordinate system. */
export interface Point2D {
  x: number;
  y: number;
}

/** Dimensions and scale used to map Cartesian points to a canvas. */
export interface CoordinateSystemConfig {
  width: number;
  height: number;
  scale: number;
}
