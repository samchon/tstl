//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { Vector } from "../container/Vector";
import { IForwardContainer } from "../ranges/container/IForwardContainer";

/**
 * Get the past-the-end iterator of an array or container.
 *
 * Wraps a native array with {@link Vector.wrap}, so writes through iterators
 * derived from it change the array.
 *
 * @param container Array or container to traverse.
 */
export function end<Container extends Array<any> | IForwardContainer<any>>(
  container: Container,
): IForwardContainer.IteratorType<Container>;

export function end<T>(container: Array<T> | Vector<T>): Vector.Iterator<T> {
  if (container instanceof Array) container = Vector.wrap(container);
  return container.end();
}
