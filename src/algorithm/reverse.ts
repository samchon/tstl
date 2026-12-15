//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { General } from "../internal/functional/General";
import { IBidirectionalIterator } from "../iterator/IBidirectionalIterator";
import { iter_swap } from "./iter_swap";

/**
 * Reverse the order of the elements in place.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 */
export function reverse<
  BidirectionalIterator extends General<
    IBidirectionalIterator<
      IPointer.ValueType<BidirectionalIterator>,
      BidirectionalIterator
    >
  >,
>(first: BidirectionalIterator, last: BidirectionalIterator): void {
  // first !== last && first !== --last
  while (
    first.equals(last) === false &&
    first.equals((last = last.prev())) === false
  ) {
    iter_swap(first, last);
    first = first.next();
  }
}
