//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { Vector } from "../container/Vector";
import { IForwardContainer } from "../ranges/container/IForwardContainer";

/**
 * Get the past-the-end iterator for an array or container.
 *
 * @param container Array or container to traverse.
 * @returns The exclusive end of the range.
 */
export function end<Container extends Array<any> | IForwardContainer<any>>(
  container: Container,
): IForwardContainer.IteratorType<Container>;

export function end<T>(container: Array<T> | Vector<T>): Vector.Iterator<T> {
  if (container instanceof Array) container = Vector.wrap(container);
  return container.end();
}
