//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { Comparator } from "../functional/Comparator";

/**
 * Partition `[left, right)` of an array into three parts.
 *
 * The pivot is the value at the middle index. An element `e` for which only
 * `comp(e, pivot)` holds moves to `[left, lower)`, and one for which only
 * `comp(pivot, e)` holds moves to `[upper, right)`. The elements for which both
 * or neither hold end in `[lower, upper)`, which holds at least the pivot. A
 * non-strict ordering such as `<=` therefore yields the same three parts as its
 * strict counterpart `<`. The relative order within each part is unspecified.
 *
 * @param items Array to partition in place.
 * @param left Index of the first element to partition.
 * @param right Index after the last element to partition, greater than `left`.
 * @param comp Strict weak ordering, such as `<`, or its non-strict form, such
 * as `<=`.
 * @returns Bounds `lower` and `upper` of the middle part.
 */
export function _Partition<T>(
  items: T[],
  left: number,
  right: number,
  comp: Comparator<T>,
): [number, number] {
  const pivot: T = items[left + Math.floor((right - left) / 2)];
  let lower: number = left;
  let upper: number = right;
  let index: number = left;
  while (index < upper) {
    const value: T = items[index];
    const before: boolean = comp(value, pivot);
    const after: boolean = comp(pivot, value);
    // Preserve support for comparators that report equivalent elements in
    // both directions.
    if (before === after) ++index;
    else if (before) {
      items[index++] = items[lower];
      items[lower++] = value;
    } else {
      items[index] = items[--upper];
      items[upper] = value;
    }
  }
  return [lower, upper];
}
