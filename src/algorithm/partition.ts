//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { General } from "../internal/functional/General";
import { UnaryPredicator } from "../internal/functional/UnaryPredicator";
import { IBidirectionalIterator } from "../iterator/IBidirectionalIterator";
import { iter_swap } from "./iter_swap";

/**
 * Reorder `[first, last)` so that elements satisfying `pred` precede the rest.
 *
 * The relative order within each group is unspecified. `std::partition`
 * accepts forward iterators.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param pred Predicate selecting the elements of the first group.
 * @returns Start of the second group, or `last` when every element
 * satisfies `pred`.
 */
export function partition<
  BidirectionalIterator extends General<
    IBidirectionalIterator<
      IPointer.ValueType<BidirectionalIterator>,
      BidirectionalIterator
    >
  >,
>(
  first: BidirectionalIterator,
  last: BidirectionalIterator,
  pred: UnaryPredicator<IPointer.ValueType<BidirectionalIterator>>,
): BidirectionalIterator {
  for (;;) {
    while (!first.equals(last) && pred(first.value)) first = first.next();
    if (first.equals(last)) return first;

    do {
      last = last.prev();
      if (first.equals(last)) return first;
    } while (!pred(last.value));

    iter_swap(first, last);
    first = first.next();
  }
}
