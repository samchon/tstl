//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { less_equal } from "./less_equal";

/**
 * Test whether `x` follows or is equivalent to `y`.
 *
 * Returns `less_equal(y, x)`, by {@link less_equal}.
 *
 * @param x Left operand.
 * @param y Right operand.
 */
export function greater_equal<T>(x: T, y: T): boolean {
  return less_equal(y, x);
}
