//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IPointer } from "../../functional/IPointer";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { distance } from "../../iterator/distance";
import { General } from "../functional/General";

/**
 * Rearrange `[first, last)` through a copy of its values in an array.
 *
 * Reads and writes each element once. When `rearrange` throws, the range stays
 * unchanged. A `last` that precedes `first` makes an empty range.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param rearrange Function that rearranges the copy in place.
 */
export function _Rearrange<
  Iterator extends General<
    IForwardIterator<IPointer.ValueType<Iterator>, Iterator>
  >,
>(
  first: Iterator,
  last: Iterator,
  rearrange: (items: IPointer.ValueType<Iterator>[]) => void,
): void {
  const items: IPointer.ValueType<Iterator>[] = [];
  let it: Iterator = first;
  for (let rest: number = distance(first, last); rest > 0; --rest) {
    items.push(it.value);
    it = it.next();
  }

  rearrange(items);
  for (const item of items) {
    first.value = item;
    first = first.next();
  }
}
