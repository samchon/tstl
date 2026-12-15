//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { equal_to } from "../functional/equal_to";
import { Comparator } from "../internal/functional/Comparator";
import { Temporary } from "../internal/functional/Temporary";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { advance } from "../iterator/advance";
import { distance } from "../iterator/distance";
import { Pair } from "../utility/Pair";
import { count_if } from "./count_if";
import { find_if } from "./find_if";
import { mismatch } from "./mismatch";

/**
 * Test whether the compared elements can be reordered to match, including
 * duplicates.
 *
 * @param first1 Start of the first range.
 * @param last1 Exclusive end of the first range.
 * @param first2 Start of the second range, which must contain at least as many
 * elements as the first.
 * @param pred Predicate for equivalence. Defaults to {@link equal_to}.
 *
 * @returns Whether the ranges are permutations of each other.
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
  // find the mismatched
  const pair: Pair<ForwardIterator1, ForwardIterator2> = <Temporary>(
    mismatch(first1, last1, <Temporary>first2, pred)
  );
  first1 = pair.first;
  first2 = pair.second;

  if (first1.equals(last1)) return true;

  const last2: ForwardIterator2 = advance(
    <Temporary>first2,
    distance(first1, last1),
  ) as ForwardIterator2;

  for (let it = first1; !it.equals(last1); it = it.next()) {
    const lambda = (val: IPointer.ValueType<ForwardIterator1>) =>
      pred(val, it.value);

    if (find_if(first1, it, lambda).equals(it)) {
      const n: number = count_if(<Temporary>first2, <Temporary>last2, lambda);
      if (n === 0 || count_if(it, last1, lambda) !== n) return false;
    }
  }
  return true;
}
