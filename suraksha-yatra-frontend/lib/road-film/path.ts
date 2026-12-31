import { Vector3 } from "three";

const spacing = 2; // metres between two saved points

/** The middle line of a piece of road, read from shot.json. */
export class RoadPath {
  readonly length: number;
  private readonly count: number;

  constructor(
    readonly points: number[], // x, y, z, x, y, z ...
    readonly halfWidth: number[],
    private readonly lit: number[], // 1 where the sun reaches the road
  ) {
    this.count = points.length / 3;
    this.length = (this.count - 1) * spacing;
  }

  private point(index: number, axis: number) {
    // Beyond the ends the road simply goes straight on.
    const last = this.count - 1;
    if (index < 0) {
      return this.points[axis] + (this.points[axis] - this.points[3 + axis]) * -index;
    }
    if (index > last) {
      const end = this.points[last * 3 + axis];
      return end + (end - this.points[(last - 1) * 3 + axis]) * (index - last);
    }
    return this.points[index * 3 + axis];
  }

  /** The point `at` metres along the road, on a smooth curve through the saved points. */
  center(at: number) {
    const i = Math.floor(at / spacing);
    const t = at / spacing - i;
    const value = (axis: number) => {
      const [a, b, c, d] = [-1, 0, 1, 2].map((step) => this.point(i + step, axis));
      return (
        b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
      );
    };
    return new Vector3(value(0), value(1), value(2));
  }

  /** The same point moved to the driver's side of the road. */
  lane(at: number, direction: number, offset: number) {
    const spot = this.center(at);
    const ahead = this.center(at + 1).sub(this.center(at - 1));
    const length = Math.hypot(ahead.x, ahead.z) || 1;
    // Left of the direction of travel, seen from above.
    spot.x += (ahead.z / length) * offset * direction;
    spot.z -= (ahead.x / length) * offset * direction;
    return spot;
  }

  /** How much sun reaches this point, 0..1. */
  sunAt(at: number) {
    if (this.lit.length === 0) return 1;
    const i = Math.min(this.lit.length - 1.001, Math.max(0, at / spacing));
    const low = Math.floor(i);
    return this.lit[low] + (this.lit[low + 1] - this.lit[low]) * (i - low);
  }
}
