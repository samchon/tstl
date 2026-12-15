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
import { IRandomAccessIterator } from "../iterator/IRandomAccessIterator";

/**
 * Sort the range in place under `comp`, preserving the relative order of
 * equivalent elements.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param comp Strict ordering predicate. Return `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 */
export function stable_sort<
  RandomAccessIterator extends General<
    IRandomAccessIterator<
      IPointer.ValueType<RandomAccessIterator>,
      RandomAccessIterator
    >
  >,
>(
  first: RandomAccessIterator,
  last: RandomAccessIterator,
  comp: Comparator<IPointer.ValueType<RandomAccessIterator>> = less,
): void {
  const entries: {
    value: IPointer.ValueType<RandomAccessIterator>;
    index: number;
  }[] = [];
  for (let it: RandomAccessIterator = first; !it.equals(last); it = it.next())
    entries.push({ value: it.value, index: entries.length });

  // Break ties by input position even on engines with an unstable Array.sort.
  entries.sort((x, y) => {
    const x_before_y: boolean = comp(x.value, y.value);
    const y_before_x: boolean = comp(y.value, x.value);
    if (x_before_y !== y_before_x) return x_before_y ? -1 : 1;
    return x.index - y.index;
  });

  for (const entry of entries) {
    first.value = entry.value;
    first = first.next();
  }
}
