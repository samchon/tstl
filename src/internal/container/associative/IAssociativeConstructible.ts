//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IForwardIterator } from "../../../iterator/IForwardIterator";

/**
 * Associative container that a constructor overload fills.
 *
 * @template Elem Element type of the initial items and range.
 */
export interface IAssociativeConstructible<
  Elem,
  IteratorT extends Readonly<IForwardIterator<Elem, IteratorT>>,
> {
  /**
   * Get an iterator to the first element.
   */
  begin(): IteratorT;
  /**
   * Get the iterator past the last element.
   */
  end(): IteratorT;
  /**
   * Insert elements and return the new size.
   *
   * @param items Elements to insert.
   * @returns The number of elements after the insertion.
   */
  push(...items: Elem[]): number;
  /**
   * Replace the elements with those of `[first, last)`.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  assign<InputIterator extends Readonly<IForwardIterator<Elem, InputIterator>>>(
    first: InputIterator,
    last: InputIterator,
  ): void;
}
