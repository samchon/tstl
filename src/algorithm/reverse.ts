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
  // AN UNTYPED NON-BOOLEAN RESULT STOPS THE LOOP, SO EACH COMPARISON KEEPS
  // ITS BOOLEAN LITERAL
  while (
    // lint-disable-next-line typescript/no-unnecessary-boolean-literal-compare
    first.equals(last) === false &&
    // lint-disable-next-line typescript/no-unnecessary-boolean-literal-compare
    first.equals((last = last.prev())) === false
  ) {
    iter_swap(first, last);
    first = first.next();
  }
}
