//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { _Assign_arguments } from "./_Assign_arguments";

/**
 * Test whether `assign` arguments are a count and a value to repeat.
 *
 * Otherwise they bound an input range.
 *
 * @param args Arguments of an `assign` overload.
 * @returns Whether the first argument is a number.
 */
export function _Is_repeating<T>(
  args: _Assign_arguments<T>,
): args is [n: number, val: T] {
  return typeof args[0] === "number";
}
