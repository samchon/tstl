//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
/**
 * Find the first index of `[first, last)` whose element fails `pred`.
 *
 * Takes about `log2(last - first)` calls of `pred`.
 *
 * @param data Array whose elements passing `pred` precede those failing it in
 * the range.
 * @param first Index to search from.
 * @param last Index to search until.
 * @param pred Condition to test.
 * @returns The index found, or `last`.
 */
export function _Partition_point<T>(
  data: T[],
  first: number,
  last: number,
  pred: (elem: T) => boolean,
): number {
  while (first < last) {
    const middle: number = first + Math.floor((last - first) / 2);
    if (pred(data[middle])) first = middle + 1;
    else last = middle;
  }
  return first;
}
