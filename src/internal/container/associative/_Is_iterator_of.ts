//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { _Is_iterator_type } from "./_Is_iterator_type";

/**
 * Test whether a value is an iterator of a container, and not a key that
 * happens to be an iterator of another container.
 *
 * @param container Container to test against.
 * @param value Key or iterator.
 * @returns Whether `value` is an iterator of `container`.
 */
export function _Is_iterator_of<IteratorT extends { source(): unknown }>(
  container: { end(): IteratorT },
  value: unknown,
): value is IteratorT {
  return (
    _Is_iterator_type(container.end(), value) && value.source() === container
  );
}
