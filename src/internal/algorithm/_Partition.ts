//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { iter_swap } from "../../algorithm/iter_swap";
import { IPointer } from "../../functional/IPointer";
import { IRandomAccessIterator } from "../../iterator/IRandomAccessIterator";
import { Comparator } from "../functional/Comparator";
import { General } from "../functional/General";

export function _Partition<
  Iterator extends General<
    IRandomAccessIterator<IPointer.ValueType<Iterator>, Iterator>
  >,
>(
  first: Iterator,
  left: number,
  right: number,
  comp: Comparator<IPointer.ValueType<Iterator>>,
): [number, number] {
  const pivot: IPointer.ValueType<Iterator> = first.advance(
    left + Math.floor((right - left) / 2),
  ).value;
  let lower: number = left;
  let upper: number = right;
  let index: number = left;
  while (index < upper) {
    const current: Iterator = first.advance(index);
    const value: IPointer.ValueType<Iterator> = current.value;
    const before: boolean = comp(value, pivot);
    const after: boolean = comp(pivot, value);
    // Preserve support for comparators that report equivalent elements in both directions.
    if (before === after) ++index;
    else if (before) {
      if (index !== lower) iter_swap(current, first.advance(lower));
      ++lower;
      ++index;
    } else {
      --upper;
      if (index !== upper) iter_swap(current, first.advance(upper));
    }
  }
  return [lower, upper];
}
