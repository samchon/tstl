//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { Vector } from "../container/Vector";
import { IPointer } from "../functional/IPointer";
import { less } from "../functional/less";
import { Comparator } from "../internal/functional/Comparator";
import { General } from "../internal/functional/General";
import { IBidirectionalIterator } from "../iterator/IBidirectionalIterator";
import { back_inserter } from "../iterator/back_inserter";
import { copy } from "./copy";
import { merge } from "./merge";

/**
 * Merge the sorted ranges `[first, middle)` and `[middle, last)` in place.
 *
 * Both ranges must be sorted under `comp`. The merge is stable. Equivalent
 * elements of the first range precede those of the second.
 *
 * Uses `O(N)` extra storage, where N is the length of `[first, last)`.
 *
 * @param first Start of the first sorted range.
 * @param middle End of the first sorted range and start of the second.
 * @param last End of the second sorted range.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 */
export function inplace_merge<
  BidirectionalIterator extends General<
    IBidirectionalIterator<
      IPointer.ValueType<BidirectionalIterator>,
      BidirectionalIterator
    >
  >,
>(
  first: BidirectionalIterator,
  middle: BidirectionalIterator,
  last: BidirectionalIterator,
  comp: Comparator<IPointer.ValueType<BidirectionalIterator>> = less,
): void {
  const vector: Vector<IPointer.ValueType<BidirectionalIterator>> =
    new Vector();
  merge(first, middle, middle, last, back_inserter(vector), comp);

  copy(vector.begin(), vector.end(), first);
}
