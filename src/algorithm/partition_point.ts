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
 * Find the end of the first group of `[first, last)` partitioned by `pred`.
 *
 * Every element satisfying `pred` must precede every element that does not.
 *
 * Performs `O(log N)` applications of `pred`, where N is the length of the
 * range. Moves an iterator that is not random-access `O(N)` times.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param pred Predicate selecting the elements of the first group.
 * @returns Position of the first element not satisfying `pred`, or `last` when
 * every element satisfies it.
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
