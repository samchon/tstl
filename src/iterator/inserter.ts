//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { IInsert } from "../internal/container/partial/IInsert";
import { IForwardIterator } from "./IForwardIterator";
import { InsertIterator } from "./InsertIterator";

/**
 * Create an output iterator that inserts assigned values at the given
 * position.
 *
 * @param container Container receiving the inserted values.
 * @param it Position before which to insert the first value.
 * @returns An insertion iterator for the container.
 */
export function inserter<
  Container extends IInsert<Iterator>,
  Iterator extends IForwardIterator<IPointer.ValueType<Iterator>, Iterator>,
>(container: Container, it: Iterator): InsertIterator<Container, Iterator> {
  return new InsertIterator(container, it);
}
