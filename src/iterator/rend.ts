//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { Vector } from "../container/Vector";
import { IBidirectionalContainer } from "../ranges/container/IBidirectionalContainer";

/**
 * Get the past-the-end iterator for reverse traversal.
 *
 * @param container Array or reversible container to traverse.
 * @returns The exclusive end of the reverse range.
 */
export function rend<
  Container extends Array<any> | IBidirectionalContainer<any, any>,
>(container: Container): IBidirectionalContainer.ReverseIteratorType<Container>;

export function rend<T>(
  container: Array<T> | Vector<T>,
): Vector.ReverseIterator<T> {
  if (container instanceof Array) container = Vector.wrap(container);
  return container.rend();
}
