//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { equal_to } from "../functional/equal_to";
import { BinaryPredicator } from "../internal/functional/BinaryPredicator";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { distance } from "../iterator/distance";

/**
 * Find the first run of `count` consecutive elements equal to `val`.
 *
 * Each element compares as `pred(element, val)`.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param count Length of the run.
 * @param val Value every element of the run equals.
 * @param pred Equivalence relation: returns `true` when the arguments are
 * equal. Defaults to {@link equal_to}.
 * @returns The start of the first run, `first` when `count` is nonpositive, or
 * `last` when no run exists.
 */
export function search_n<
  ForwardIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<ForwardIterator>, ForwardIterator>
  >,
>(
  first: ForwardIterator,
  last: ForwardIterator,
  count: number,
  val: IPointer.ValueType<ForwardIterator>,
  pred: BinaryPredicator<IPointer.ValueType<ForwardIterator>> = equal_to,
): ForwardIterator {
  if (count <= 0) return first;
  if (count > distance(first, last)) return last;

  let start: ForwardIterator = first;
  let matched: number = 0;
  for (let it: ForwardIterator = first; !it.equals(last); it = it.next()) {
    if (!pred(it.value, val)) {
      matched = 0;
      continue;
    }
    if (matched === 0) start = it;
    if (++matched === count) return start;
  }
  return last;
}
