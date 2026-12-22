//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { _Merge_sort } from "../../algorithm/_Merge_sort";
import { Comparator } from "../../functional/Comparator";

/**
 * Insert elements into a sorted array, keeping it sorted.
 *
 * Sorts the elements, searches for their positions and then moves each element
 * of the array at most once. Takes time linear in the size of the array, plus
 * time linearithmic in the number of elements and logarithmic in the size for
 * each of them. Every comparison precedes the first change, so a throw from
 * `comp` leaves the array unchanged.
 *
 * An element follows its equivalents in the array and those before it in
 * `items`. When `unique` is `true`, one with such an equivalent is dropped
 * instead.
 *
 * @param data Array sorted by `comp`.
 * @param items Elements to insert, in any order; the call sorts them.
 * @param unique Whether to drop the elements that have an equivalent.
 * @param comp Strict weak ordering of the elements.
 * @returns The index ranges `[first, last)` of the contiguous elements that
 * the call inserted, in ascending order.
 */
export function _Insert_sorted<T>(
  data: T[],
  items: T[],
  unique: boolean,
  comp: Comparator<T>,
): Array<[first: number, last: number]> {
  // FIND THE POSITIONS, EACH AT OR AFTER THE PREVIOUS ONE
  _Merge_sort(items, 0, items.length, comp);

  const accepted: T[] = [];
  const positions: number[] = [];
  let index: number = 0;
  for (const item of items) {
    if (
      unique &&
      accepted.length !== 0 &&
      !comp(accepted[accepted.length - 1], item)
    )
      continue;

    index = unique
      ? _Partition_point(data, index, (elem) => comp(elem, item))
      : _Partition_point(data, index, (elem) => !comp(item, elem));
    if (unique && index < data.length && !comp(item, data[index])) continue;

    accepted.push(item);
    positions.push(index);
  }

  // GROW THE ARRAY, THEN FILL IT FROM THE BACK
  let source: number = data.length - 1;
  for (const item of accepted) data.push(item);
  for (let i: number = accepted.length - 1; i >= 0; --i) {
    for (; source >= positions[i]; --source) data[source + i + 1] = data[source];
    data[positions[i] + i] = accepted[i];
  }

  // JOIN THE ELEMENTS INSERTED AT ONE POSITION
  const ranges: Array<[first: number, last: number]> = [];
  positions.forEach((position, i) => {
    if (i !== 0 && position === positions[i - 1]) ++ranges[ranges.length - 1][1];
    else ranges.push([position + i, position + i + 1]);
  });
  return ranges;
}

/**
 * Find the first index at or after `first` whose element fails `pred`.
 *
 * @param data Array whose elements passing `pred` precede those failing it.
 * @param first Index to search from.
 * @param pred Condition to test.
 * @returns The index found, or the length of the array.
 */
function _Partition_point<T>(
  data: T[],
  first: number,
  pred: (elem: T) => boolean,
): number {
  let last: number = data.length;
  while (first < last) {
    const middle: number = first + Math.floor((last - first) / 2);
    if (pred(data[middle])) first = middle + 1;
    else last = middle;
  }
  return first;
}
