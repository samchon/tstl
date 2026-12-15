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
 * Create an iterator that inserts each value assigned to it before `it`.
 *
 * Successive values keep their assignment order in `container`.
 *
 * @param container Container that receives the values.
 * @param it Position before which the values are inserted.
 */
export function inserter<
  Container extends IInsert<Iterator>,
  Iterator extends IForwardIterator<IPointer.ValueType<Iterator>, Iterator>,
>(container: Container, it: Iterator): InsertIterator<Container, Iterator> {
  return new InsertIterator(container, it);
}
