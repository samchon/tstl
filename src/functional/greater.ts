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
 * Returns `!less_equal(x, y)`, by {@link less_equal}, instead of comparing `y`
 * with `x`. It departs from C++ `std::greater` wherever `x` does not precede
 * `y` and {@link equal_to} disagrees with the equivalence of {@link less}, such
 * as for unordered values: `greater(NaN, 1)` is `true`, where `NaN > 1` is
 * `false`.
 *
 * @param x Left operand.
 * @param y Right operand.
 */
export function greater<T>(x: T, y: T): boolean {
  return !less_equal(x, y);
}
