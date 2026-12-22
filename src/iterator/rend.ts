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
 * Get the reverse past-the-end iterator of an array or container.
 *
 * It designates the position before the first element. Wraps a native array
 * with {@link Vector.wrap}, so writes through iterators derived from it change
 * the array.
 *
 * @param container Array or bidirectional container to traverse.
 */
export function rend<
  Container extends Array<any> | IBidirectionalContainer<any, any>,
>(container: Container): IBidirectionalContainer.ReverseIteratorType<Container>;

export function rend<T>(
  container: Array<T> | Vector<T>,
): Vector.ReverseIterator<T> {
  if (_Is_array(container)) container = Vector.wrap(container);
  return container.rend();
}
