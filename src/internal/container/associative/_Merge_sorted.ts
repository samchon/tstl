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
 * Move the elements of one array that another lacks, keeping both in order.
 *
 * Moves each element of either array at most once. Every comparison precedes
 * the first change, so a throw from `comp` leaves both arrays unchanged. Of
 * equivalent elements in `source`, only the first moves.
 *
 * @param target Array to move into, sorted by `comp` without equivalents.
 * @param source Array to move from, in any order; the rest keeps its order.
 * @param comp Strict weak ordering of the elements of `target`.
 * @returns The index ranges `[first, last)` of the contiguous elements that
 * `target` gained, by their new indices, and of those that `source` lost, by
 * their old indices, both in ascending order.
 */
export function _Merge_sorted<T>(
  target: T[],
  source: T[],
  comp: Comparator<T>,
): {
  inserted: Array<[first: number, last: number]>;
  erased: Array<[first: number, last: number]>;
} {
  // THE SOURCE CAN HAVE ANOTHER ORDER, SO SORT ITS INDICES
  const order: number[] = source.map((_elem, index) => index);
  _Merge_sort(order, 0, order.length, (x, y) => comp(source[x], source[y]));

  const items: T[] = order.map((index) => source[index]);
  const positions: number[] = _Place_sorted(target, items, true, comp);
  const moved: Set<number> = new Set(
    order.filter((_index, i) => positions[i] !== -1),
  );
  const inserted: Array<[first: number, last: number]> = _Fill_sorted(
    target,
    items,
    positions,
  );

  // CLOSE THE GAPS OF THE SOURCE
  const erased: Array<[first: number, last: number]> = [];
  let size: number = 0;
  source.forEach((elem, index) => {
    if (!moved.has(index)) source[size++] = elem;
    else if (moved.has(index - 1)) ++erased[erased.length - 1][1];
    else erased.push([index, index + 1]);
  });
  source.length = size;

  return { inserted, erased };
}
