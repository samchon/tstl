//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IComparable } from "../functional/IComparable";
import { IPointer } from "../functional/IPointer";

/**
 * Iterator that moves forward one position at a time.
 *
 * Corresponds to the C++ *LegacyForwardIterator* requirements. `value` reads or
 * writes the designated element, and moving returns another iterator instead of
 * changing this one.
 *
 * @template Iterator Iterator type that `next()` returns, the implementing
 * type itself.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export interface IForwardIterator<
  T,
  Iterator extends IForwardIterator<T, Iterator> = IForwardIterator<T, any>,
> extends IPointer<T>,
    Pick<IComparable<Iterator>, "equals"> {
  /**
   * Get the iterator at the next position.
   */
  next(): Iterator;

  /**
   * Test whether both iterators designate the same position.
   *
   * @param obj Iterator to compare.
   */
  equals(obj: Iterator): boolean;
}
