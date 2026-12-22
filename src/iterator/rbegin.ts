//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { Vector } from "../container/Vector";
import { _Is_array } from "../internal/functional/_Is_array";
import { IBidirectionalContainer } from "../ranges/container/IBidirectionalContainer";

/**
 * Get the reverse iterator to the last element of an array or container.
 *
 * Wraps a native array with {@link Vector.wrap}, so writes through the
 * iterator change the array.
 *
 * @param container Array or bidirectional container to traverse.
 * @returns The reverse iterator to the last element, or `rend(container)`
 * when it is empty.
 */
export function rbegin<
  Container extends Array<any> | IBidirectionalContainer<any, any>,
>(container: Container): IBidirectionalContainer.ReverseIteratorType<Container>;

export function rbegin<T>(
  container: Array<T> | Vector<T>,
): Vector.ReverseIterator<T> {
  if (_Is_array(container)) container = Vector.wrap(container);
  return container.rbegin();
}
