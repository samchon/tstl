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
 * Returns `less(x, y) || equal_to(x, y)`, by {@link less} and {@link equal_to}.
 * For ordered values that {@link less} finds equivalent and {@link equal_to}
 * finds unequal, it returns `false`, where C++ `std::less_equal` returns
 * `true`.
 *
 * @param x Left operand.
 * @param y Right operand.
 */
export function less_equal<T>(x: T, y: T): boolean {
  return less(x, y) || equal_to(x, y);
}
