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
 * Rearrange `[first, last)` into its previous lexicographic permutation.
 *
 * Before the first permutation, the range wraps to the last, reverse-sorted
 * one.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 * @returns `false` when the range wrapped to its last permutation, `true`
 * otherwise.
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
  if (first.equals(last)) return false;

  let previous: BidirectionalIterator = last.prev();
  if (first.equals(previous)) return false;

  while (true) {
    const x: BidirectionalIterator = previous;
    previous = previous.prev();

    if (comp(x.value, previous.value)) {
      let y: BidirectionalIterator = last.prev();
      while (!comp(y.value, previous.value)) y = y.prev();

      iter_swap(previous, y);
      reverse(x, last);
      return true;
    }

    if (previous.equals(first)) {
      reverse(first, last);
      return false;
    }
  }
}
