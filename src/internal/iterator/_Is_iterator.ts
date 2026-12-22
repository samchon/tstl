//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { _Is_object } from "../functional/_Is_object";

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
    _Is_object(value) && "next" in value && typeof value.next === "function"
  );
}
