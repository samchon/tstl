//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { Comparator } from "../functional/Comparator";

/**
 * Sort `[left, right)` of an array, keeping the order of equivalent elements.
 *
 * Performs at most `N * log2(N)` comparisons and `N - 1` when the elements are
 * already sorted, where N is `right - left`. Uses extra storage for half of the
 * elements.
 *
 * @param items Array to sort in place.
 * @param left Index of the first element to sort.
 * @param right Index after the last element to sort.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second.
 */
export function _Merge_sort<T>(
  items: T[],
  left: number,
  right: number,
  comp: Comparator<T>,
): void {
  _Sort(items, left, right, comp, []);
}

/**
 * Sort `[left, right)` by sorting and merging its halves.
 *
 * @param items Array to sort in place.
 * @param left Index of the first element to sort.
 * @param right Index after the last element to sort.
 * @param comp Strict weak ordering of the elements.
 * @param buffer Storage that every merge reuses.
 */
function _Sort<T>(
  items: T[],
  left: number,
  right: number,
  comp: Comparator<T>,
  buffer: T[],
): void {
  if (right - left < 2) return;

  const middle: number = left + Math.floor((right - left) / 2);
  _Sort(items, left, middle, comp, buffer);
  _Sort(items, middle, right, comp, buffer);

  // SORTED HALVES IN ORDER NEED NO MERGE
  if (!comp(items[middle], items[middle - 1])) return;
  else if (right - left === 2) {
    [items[left], items[middle]] = [items[middle], items[left]];
    return;
  }

  // MOVE THE LEFT HALF OUT, THEN FILL ITS PLACE WITH THE LESSER ELEMENTS
  const length: number = middle - left;
  for (let i: number = 0; i < length; ++i) buffer[i] = items[left + i];

  let i: number = 0;
  let j: number = middle;
  let k: number = left;
  while (i < length && j < right)
    items[k++] = comp(items[j], buffer[i]) ? items[j++] : buffer[i++];
  while (i < length) items[k++] = buffer[i++];
}
