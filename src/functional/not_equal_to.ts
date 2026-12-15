//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { equal_to } from "./equal_to";

/**
 * Test whether the library's default equality comparison considers the values
 * unequal.
 *
 * @param x Left-hand operand.
 * @param y Right-hand operand.
 * @returns Whether the two values are unequal.
 */
export function not_equal_to<T>(x: T, y: T): boolean {
  return !equal_to(x, y);
}
