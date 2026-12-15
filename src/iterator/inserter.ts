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
 * Create an iterator that inserts each value assigned to it at `it`.
 *
 * In a sequence, each value goes before `it` and successive values keep their
 * assignment order. A set or map takes `it` as a hint and places each value
 * by its key.
 *
 * @param container Container that receives the values.
 * @param it Position before which the values are inserted in a sequence, or
 * the hint in a set or map.
 */
export function inserter<
  Container extends IInsert<Iterator>,
  Iterator extends IForwardIterator<IPointer.ValueType<Iterator>, Iterator>,
>(container: Container, it: Iterator): InsertIterator<Container, Iterator> {
  return new InsertIterator(container, it);
}
