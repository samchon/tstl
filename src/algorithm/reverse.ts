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
 * Reverse the order of the elements in `[first, last)`.
 *
 * @param first Start of the range.
 * @param last End of the range.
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
  // AN UNTYPED NON-BOOLEAN RESULT STOPS THE LOOP
  // lint-disable typescript/no-unnecessary-boolean-literal-compare
  while (
    first.equals(last) === false &&
    first.equals((last = last.prev())) === false
  ) {
    iter_swap(first, last);
    first = first.next();
  }
  // lint-enable typescript/no-unnecessary-boolean-literal-compare
}
