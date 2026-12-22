//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { _Merge_sort } from "../../algorithm/_Merge_sort";
import { Comparator } from "../../functional/Comparator";
import { _Fill_sorted } from "./_Fill_sorted";
import { _Place_sorted } from "./_Place_sorted";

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
  _Merge_sort(items, 0, items.length, comp);
  return _Fill_sorted(data, items, _Place_sorted(data, items, unique, comp));
}
