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
  // AN UNTYPED NON-BOOLEAN RESULT MATCHES NEITHER `true` NOR `false`, SO
  // EACH COMPARISON BELOW KEEPS ITS BOOLEAN LITERAL
  // lint-disable-next-line typescript/no-unnecessary-boolean-literal-compare
  if (first.equals(last) === true) return false;

  let previous: BidirectionalIterator = last.prev();
  // lint-disable-next-line typescript/no-unnecessary-boolean-literal-compare
  if (first.equals(previous) === true) return false;

  while (true) {
    const x: BidirectionalIterator = previous;
    previous = previous.prev();

    // lint-disable-next-line typescript/no-unnecessary-boolean-literal-compare
    if (comp(x.value, previous.value) === true) {
      let y: BidirectionalIterator = last.prev();
      // lint-disable-next-line typescript/no-unnecessary-boolean-literal-compare
      while (comp(y.value, previous.value) === false) y = y.prev();

      iter_swap(previous, y);
      reverse(x, last);
      return true;
    }

    // lint-disable-next-line typescript/no-unnecessary-boolean-literal-compare
    if (previous.equals(first) === true) {
      reverse(first, last);
      return false;
    }
  }
}
