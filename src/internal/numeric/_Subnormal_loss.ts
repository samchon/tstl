//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { MathUtil } from "./MathUtil";

/**
 * Measure the precision that subnormal intermediate values cost a product.
 *
 * A subnormal value is a multiple of `Number.MIN_VALUE`, so its rounding error
 * relative to its magnitude grows as it shrinks. Only the part above the same
 * error of `result` counts, since a subnormal `result` is rounded at least
 * that coarsely itself. A normal value counts nothing.
 *
 * The product is a chain of multiplications and divisions, so an intermediate
 * value that is zero, infinite or `NaN` makes `result` so too.
 *
 * @param result Value of the product.
 * @param values Intermediate values of the product, one entry per use.
 * @returns Relative error that the intermediate values add to `result`, or
 * `Infinity` when `result` is zero, infinite or `NaN`.
 */
export function _Subnormal_loss(result: number, values: number[]): number {
  const magnitude: number = Math.abs(result);
  if (!(magnitude > 0 && magnitude < Infinity)) return Infinity;
  const floor: number = _Rounding(magnitude);

  let loss: number = 0;
  for (const value of values) {
    const size: number = Math.abs(value);
    if (size < MathUtil.MIN_NORMAL)
      loss += Math.max(0, _Rounding(size) - floor);
  }
  return loss;
}

/**
 * Bound the rounding error of a subnormal value relative to its magnitude.
 *
 * @param size Magnitude, positive.
 * @returns Half of `Number.MIN_VALUE`, divided by `size`.
 */
function _Rounding(size: number): number {
  // Number.MIN_VALUE / 2 WOULD ROUND TO 0: DIVIDE BY size FIRST
  return Number.MIN_VALUE / size / 2;
}
