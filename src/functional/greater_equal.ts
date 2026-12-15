//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { less } from "./less";

/**
 * Test whether `x` does not precede `y` according to the library's default
 * comparison.
 *
 * @param x Left-hand operand.
 * @param y Right-hand operand.
 * @returns Whether the less-than test returns `false`.
 */
export function greater_equal<T>(x: T, y: T): boolean {
  return !less(x, y);
}
