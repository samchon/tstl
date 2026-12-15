//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { less_equal } from "./less_equal";

/**
 * Test whether `x` follows `y`.
 *
 * Returns `!less_equal(x, y)`, by {@link less_equal}, instead of comparing
 * `y` with `x`. For unordered values it departs from C++ `std::greater`:
 * `greater(NaN, 1)` is `true`, where `NaN > 1` is `false`.
 *
 * @param x Left operand.
 * @param y Right operand.
 */
export function greater<T>(x: T, y: T): boolean {
  return !less_equal(x, y);
}
