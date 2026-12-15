//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { UnaryPredicator } from "../internal/functional/UnaryPredicator";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { advance } from "../iterator/advance";
import { distance } from "../iterator/distance";

/**
 * Find where a range already partitioned by `pred` changes from matching to
 * nonmatching elements.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param pred Predicate selecting the elements in the first partition.
 *
 * @returns The first nonmatching iterator, or the end of the range.
 */
export function partition_point<
  ForwardIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<ForwardIterator>, ForwardIterator>
  >,
>(
  first: ForwardIterator,
  last: ForwardIterator,
  pred: UnaryPredicator<IPointer.ValueType<ForwardIterator>>,
): ForwardIterator {
  let n: number = distance(first, last);

  while (n > 0) {
    const step: number = Math.floor(n / 2);
    const it: ForwardIterator = advance(first, step);

    if (pred(it.value)) {
      first = it.next();
      n -= step + 1;
    } else n = step;
  }
  return first;
}
