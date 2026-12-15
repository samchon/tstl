//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { less } from "../functional/less";
import { Comparator } from "../internal/functional/Comparator";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { Pair } from "../utility/Pair";

/**
 * Find the first minimum and the last maximum according to `comp`.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param comp Strict ordering predicate. Return `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 *
 * @returns A pair of iterators. Both equal the end of the range when it is
 * empty.
 */
export function minmax_element<
  ForwardIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<ForwardIterator>, ForwardIterator>
  >,
>(
  first: ForwardIterator,
  last: ForwardIterator,
  comp: Comparator<IPointer.ValueType<ForwardIterator>> = less,
): Pair<ForwardIterator, ForwardIterator> {
  if (first.equals(last)) return new Pair(last, last);

  let smallest: ForwardIterator = first;
  let largest: ForwardIterator = first;

  let it: ForwardIterator = first.next();
  if (!it.equals(last)) {
    if (comp(it.value, first.value)) smallest = it;
    else largest = it;
    it = it.next();
  }
  while (!it.equals(last)) {
    let low: ForwardIterator = it;
    let high: ForwardIterator = it;
    it = it.next();
    if (!it.equals(last)) {
      if (comp(it.value, low.value)) low = it;
      else high = it;
      it = it.next();
    }
    if (comp(low.value, smallest.value)) smallest = low;
    if (!comp(high.value, largest.value)) largest = high;
  }
  return new Pair(smallest, largest);
}
