//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { less } from "./less";

/**
 * Test whether `x` follows `y`.
 *
 * Returns `less(y, x)`, by {@link less}.
 *
 * @param x Left operand.
 * @param y Right operand.
 */
export function greater<T>(x: T, y: T): boolean {
  return less(y, x);
}
