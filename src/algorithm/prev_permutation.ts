//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { less } from "../functional/less";
import { Comparator } from "../internal/functional/Comparator";
import { General } from "../internal/functional/General";
import { IBidirectionalIterator } from "../iterator/IBidirectionalIterator";
import { iter_swap } from "./iter_swap";
import { reverse } from "./reverse";

/**
 * Rearrange the range into the previous lexicographic permutation. Wrap around
 * to the largest permutation when there is no previous one.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param comp Strict ordering predicate. Return `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 *
 * @returns Whether a previous permutation existed.
 */
export function prev_permutation<
  BidirectionalIterator extends General<
    IBidirectionalIterator<
      IPointer.ValueType<BidirectionalIterator>,
      BidirectionalIterator
    >
  >,
>(
  first: BidirectionalIterator,
  last: BidirectionalIterator,
  comp: Comparator<IPointer.ValueType<BidirectionalIterator>> = less,
): boolean {
  if (first.equals(last) === true) return false;

  let previous: BidirectionalIterator = last.prev();
  if (first.equals(previous) === true) return false;

  while (true) {
    const x: BidirectionalIterator = previous;
    previous = previous.prev();

    if (comp(x.value, previous.value) === true) {
      let y: BidirectionalIterator = last.prev();
      while (comp(y.value, previous.value) === false) y = y.prev();

      iter_swap(previous, y);
      reverse(x, last);
      return true;
    }

    if (previous.equals(first) === true) {
      reverse(first, last);
      return false;
    }
  }
}
