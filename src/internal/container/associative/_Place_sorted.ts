//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { Comparator } from "../../functional/Comparator";
import { _Partition_point } from "./_Partition_point";

/**
 * Find where sorted elements go in a sorted array.
 *
 * An element goes after its equivalents in the array and those before it in
 * `items`. When `unique` is `true`, one with such an equivalent has no place.
 *
 * Searches from the last position in growing steps, the first as long as the
 * average distance. For K elements and an array of N, it takes
 * `O(K * log(N / K + 1))` comparisons when the elements spread evenly and
 * `O(K * log(N))` at most.
 *
 * @param data Array sorted by `comp`.
 * @param items Elements to place, sorted by `comp`.
 * @param unique Whether the elements that have an equivalent have no place.
 * @param comp Strict weak ordering of the elements.
 * @returns For each element, the index in `data` to insert it before, or `-1`
 * when it has no place.
 */
export function _Place_sorted<T>(
  data: T[],
  items: T[],
  unique: boolean,
  comp: Comparator<T>,
): number[] {
  const distance: number = Math.floor(data.length / items.length);
  const positions: number[] = [];
  let index: number = 0;
  let placed: number = -1;

  items.forEach((item, i) => {
    if (unique && placed !== -1 && !comp(items[placed], item)) {
      positions.push(-1);
      return;
    }

    const precedes: (elem: T) => boolean = unique
      ? (elem) => comp(elem, item)
      : (elem) => !comp(item, elem);
    let step: number = distance;
    let last: number = index + step;
    while (last < data.length && precedes(data[last])) {
      index = last + 1;
      step = 2 * step + 1;
      last = index + step;
    }
    index = _Partition_point(data, index, Math.min(last, data.length), precedes);

    if (unique && index < data.length && !comp(item, data[index]))
      positions.push(-1);
    else {
      positions.push(index);
      placed = i;
    }
  });
  return positions;
}
