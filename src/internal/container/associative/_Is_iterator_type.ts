//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================

/**
 * Test whether a value is an iterator of a container's iterator class, and
 * not a key.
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
