//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { _Assign_arguments } from "./_Assign_arguments";

/**
 * Test whether `assign()` arguments repeat a value, rather than bound an input
 * range, to resolve an overload.
 *
 * @param args The two arguments.
 * @returns Whether the first argument is a count.
 */
export function _Is_repeating<T>(
  args: _Assign_arguments<T>,
): args is [n: number, val: T] {
  return typeof args[0] === "number";
}
