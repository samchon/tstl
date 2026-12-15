//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================

/**
 * Test whether a value is an instance of a container's iterator class.
 *
 * An iterator of another container passes the test when the two share an
 * iterator class, as tree and hash maps do.
 *
 * @param end End iterator of the container.
 * @param value Key or iterator.
 * @returns Whether `value` is an instance of the class of `end`.
 */
export function _Is_iterator_type<IteratorT extends object>(
  end: IteratorT,
  value: unknown,
): value is IteratorT {
  return value instanceof end.constructor;
}
