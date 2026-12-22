//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
/**
 * Insert elements into an array at the positions of {@link _Place_sorted}.
 *
 * Moves each element of the array at most once.
 *
 * @param data Array to insert into.
 * @param items Elements to insert.
 * @param positions For each element, the index in `data` to insert it before,
 * in ascending order, or `-1` to leave it out.
 * @returns The index ranges `[first, last)` of the contiguous elements that
 * the call inserted, in ascending order.
 */
export function _Fill_sorted<T>(
  data: T[],
  items: T[],
  positions: number[],
): Array<[first: number, last: number]> {
  const accepted: T[] = items.filter((_item, i) => positions[i] !== -1);
  const places: number[] = positions.filter((position) => position !== -1);

  // GROW THE ARRAY, THEN FILL IT FROM THE BACK
  let source: number = data.length - 1;
  for (const item of accepted) data.push(item);
  for (let i: number = accepted.length - 1; i >= 0; --i) {
    for (; source >= places[i]; --source) data[source + i + 1] = data[source];
    data[places[i] + i] = accepted[i];
  }

  // JOIN THE ELEMENTS INSERTED AT ONE POSITION
  const ranges: Array<[first: number, last: number]> = [];
  places.forEach((place, i) => {
    if (i !== 0 && place === places[i - 1]) ++ranges[ranges.length - 1][1];
    else ranges.push([place + i, place + i + 1]);
  });
  return ranges;
}
