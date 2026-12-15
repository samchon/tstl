import { IComputable } from "../../numeric/IComputable";

/**
 * Two-dimensional point with component-wise arithmetic through
 * `IComputable`.
 *
 * Suites use it to check that the numeric functions call an operand's own
 * methods instead of the built-in operators.
 */
export class Point2D implements IComputable<Point2D> {
  public readonly x: number;
  public readonly y: number;

  public constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  public plus(val: Point2D): Point2D {
    return new Point2D(this.x + val.x, this.y + val.y);
  }

  public minus(val: Point2D): Point2D {
    return new Point2D(this.x - val.x, this.y - val.y);
  }

  public multiplies(val: Point2D): Point2D {
    return new Point2D(this.x * val.x, this.y * val.y);
  }

  public divides(val: Point2D): Point2D {
    return new Point2D(this.x / val.x, this.y / val.y);
  }

  public modules(val: Point2D): Point2D {
    return new Point2D(this.x % val.x, this.y % val.y);
  }

  public negate(): Point2D {
    return new Point2D(-this.x, -this.y);
  }
}
