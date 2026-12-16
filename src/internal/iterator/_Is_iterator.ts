//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IForwardIterator } from "../../iterator/IForwardIterator";

/**
 * Test whether an argument is an iterator, to resolve an overload.
 *
 * @param value Argument to test.
 * @returns Whether `value` is an object with a `next` method.
 */
export function _Is_iterator(
  value: unknown,
): value is Readonly<IForwardIterator<unknown>> {
  return (
    value instanceof Object && "next" in value && value.next instanceof Function
  );
}
