//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { equal_to } from "./equal_to";

/**
 * Test whether two values are not equivalent.
 *
 * Returns `!equal_to(x, y)`, by {@link equal_to}.
 *
 * @param x Left operand.
 * @param y Right operand.
 */
export function not_equal_to<T>(x: T, y: T): boolean {
  return !equal_to(x, y);
}
