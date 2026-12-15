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
 * Get the start of an array or container range.
 *
 * @param container Array or container to traverse.
 * @returns The first iterator, equal to the end iterator when the range is
 * empty.
 */
export function begin<Container extends Array<any> | IForwardContainer<any>>(
  container: Container,
): IForwardContainer.IteratorType<Container>;

export function begin<T>(container: Array<T> | Vector<T>): Vector.Iterator<T> {
  if (container instanceof Array) container = Vector.wrap(container);
  return container.begin();
}
