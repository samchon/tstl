//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { less } from "./less";

/**
 * Test whether `x` follows or is equivalent to `y`.
 *
 * Returns `!less(x, y)`, by {@link less}. For unordered values it departs
 * from C++ `std::greater_equal`: `greater_equal(NaN, 1)` is `true`, where
 * `NaN >= 1` is `false`.
 *
 * @param x Left operand.
 * @param y Right operand.
 */
export function greater_equal<T>(x: T, y: T): boolean {
  return !less(x, y);
}
