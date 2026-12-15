//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { Vector } from "../container/Vector";
import { IBidirectionalContainer } from "../ranges/container/IBidirectionalContainer";

/**
 * Get the start of reverse traversal.
 *
 * @param container Array or reversible container to traverse.
 * @returns The reverse iterator to the last element, or the reverse end for an
 * empty range.
 */
export function rbegin<
  Container extends Array<any> | IBidirectionalContainer<any, any>,
>(container: Container): IBidirectionalContainer.ReverseIteratorType<Container>;

export function rbegin<T>(
  container: Array<T> | Vector<T>,
): Vector.ReverseIterator<T> {
  if (container instanceof Array) container = Vector.wrap(container);
  return container.rbegin();
}
