export type Point = { x: number; y: number };

export interface Props {
  width?: number;
  height?: number;
  xMin?: number;
  xMax?: number;
  yMin?: number;
  yMax?: number;
}

export interface LineSegment {
  p1: Point;
  p2: Point;
}
