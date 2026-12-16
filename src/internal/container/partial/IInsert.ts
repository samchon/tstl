//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IPointer } from "../../../functional/IPointer";
import { IForwardIterator } from "../../../iterator/IForwardIterator";

/**
 * Container that can insert an element given a position.
 */
export interface IInsert<
  Iterator extends IForwardIterator<IPointer.ValueType<Iterator>, Iterator>,
> {
  /**
   * Insert an element given a position.
   *
   * A sequence inserts `value` before `it`. A set or map takes `it` as a hint
   * for where to insert `value`.
   *
   * @param it Position to insert before in a sequence, or the hint in a set or
   * map.
   * @param value Element to insert.
   * @returns An iterator to the inserted element, or to the equivalent element
   * that prevented the insertion in a unique associative container.
   */
  insert(it: Iterator, value: IPointer.ValueType<Iterator>): Iterator;
}
