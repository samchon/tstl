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
 * @param x Left-hand operand.
 * @param y Right-hand operand.
 * @returns Whether `x` precedes or equals `y`.
 */
export function less_equal<T>(x: T, y: T): boolean {
  return less(x, y) || equal_to(x, y);
}
