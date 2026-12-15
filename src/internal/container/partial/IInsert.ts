//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IPointer } from "../../../functional/IPointer";
import { IForwardIterator } from "../../../iterator/IForwardIterator";

/**
 * Container that can insert an element before a position.
 */
export interface IInsert<
  Iterator extends IForwardIterator<IPointer.ValueType<Iterator>, Iterator>,
> {
  /**
   * Insert an element before `it`.
   *
   * @param it Position to insert before.
   * @param value Element to insert.
   * @returns An iterator to the inserted element, or to the equivalent element
   * that prevented the insertion in a unique associative container.
   */
  insert(it: Iterator, value: IPointer.ValueType<Iterator>): Iterator;
}
