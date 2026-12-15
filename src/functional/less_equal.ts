//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { equal_to } from "./equal_to";
import { less } from "./less";

/**
 * Test whether `x` precedes or equals `y`.
 *
 * Returns `less(x, y) || equal_to(x, y)`, by {@link less} and
 * {@link equal_to}.
 *
 * @param x Left operand.
 * @param y Right operand.
 */
export function less_equal<T>(x: T, y: T): boolean {
  return less(x, y) || equal_to(x, y);
}
