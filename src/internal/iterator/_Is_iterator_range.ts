//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { _Is_iterator } from "./_Is_iterator";

/**
 * Test whether two arguments bound an input range, rather than a position
 * and an element, to resolve an overload.
 *
 * @param args The two arguments.
 * @returns Whether both arguments are iterators.
 */
export function _Is_iterator_range(
  args: readonly [unknown, unknown],
): args is [
  first: Readonly<IForwardIterator<unknown>>,
  last: Readonly<IForwardIterator<unknown>>,
] {
  return _Is_iterator(args[0]) && _Is_iterator(args[1]);
}
