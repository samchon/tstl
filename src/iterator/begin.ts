//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { Vector } from "../container/Vector";
import { IForwardContainer } from "../ranges/container/IForwardContainer";

// BEGIN & END
//----
/**
 * Get the iterator to the first element of an array or container.
 *
 * Wraps a native array with {@link Vector.wrap}, so writes through the
 * iterator change the array.
 *
 * @param container Array or container to traverse.
 * @returns The iterator to the first element, or `end(container)` when it is
 * empty.
 */
export function begin<Container extends Array<any> | IForwardContainer<any>>(
  container: Container,
): IForwardContainer.IteratorType<Container>;

export function begin<T>(container: Array<T> | Vector<T>): Vector.Iterator<T> {
  if (container instanceof Array) container = Vector.wrap(container);
  return container.begin();
}
