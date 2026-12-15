//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { less_equal } from "./less_equal";

/**
 * Test whether `x` is neither less than nor equal to `y` according to the
 * library's default comparisons.
 *
 * @param x Left-hand operand.
 * @param y Right-hand operand.
 * @returns Whether both the less-than and equality tests return `false`.
 */
export function greater<T>(x: T, y: T): boolean {
  return !less_equal(x, y);
}
