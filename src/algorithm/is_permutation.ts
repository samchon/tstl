//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { equal_to } from "../functional/equal_to";
import { Comparator } from "../internal/functional/Comparator";
import { UnaryPredicator } from "../internal/functional/UnaryPredicator";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { advance } from "../iterator/advance";
import { distance } from "../iterator/distance";
import { Pair } from "../utility/Pair";
import { count_if } from "./count_if";
import { find_if } from "./find_if";
import { mismatch } from "./mismatch";

/**
 * Test whether the range at `first2` is a permutation of `[first1, last1)`.
 *
 * The second range is `[first2, first2 + N)`, where N is the length of
 * `[first1, last1)`, and must hold N elements.
 *
 * Performs `N` applications of `pred` when the ranges are equal, and `O(N^2)`
 * in the worst case.
 *
 * @param first1 Start of the first range.
 * @param last1 End of the first range.
 * @param first2 Start of the second range.
 * @param pred Equivalence relation: returns `true` when the arguments are
 * equal. Defaults to {@link equal_to}.
 */
export function is_permutation<
  ForwardIterator1 extends Readonly<
    IForwardIterator<IPointer.ValueType<ForwardIterator1>, ForwardIterator1>
  >,
  ForwardIterator2 extends Readonly<
    IForwardIterator<IPointer.ValueType<ForwardIterator1>, ForwardIterator2>
  >,
>(
  first1: ForwardIterator1,
  last1: ForwardIterator1,
  first2: ForwardIterator2,
  pred: Comparator<IPointer.ValueType<ForwardIterator1>> = equal_to,
): boolean {
  // VIEW THE SECOND RANGE BY THE VALUE TYPE IT SHARES WITH THE FIRST
  type Iterator2 = Readonly<
    IForwardIterator<IPointer.ValueType<ForwardIterator1>, ForwardIterator2>
  >;

  // SKIP THE COMMON PREFIX
  const pair: Pair<ForwardIterator1, Iterator2> = mismatch<
    ForwardIterator1,
    Iterator2
  >(first1, last1, first2, pred);
  first1 = pair.first;
  const rest: Iterator2 = pair.second;

  if (first1.equals(last1)) return true;

  const last2: Iterator2 = advance(rest, distance(first1, last1));
  for (let it: ForwardIterator1 = first1; !it.equals(last1); it = it.next()) {
    const lambda: UnaryPredicator<IPointer.ValueType<ForwardIterator1>> = (
      val,
    ) => pred(val, it.value);

    if (find_if(first1, it, lambda).equals(it)) {
      const n: number = count_if<Iterator2>(rest, last2, lambda);
      if (n === 0 || count_if(it, last1, lambda) !== n) return false;
    }
  }
  return true;
}
