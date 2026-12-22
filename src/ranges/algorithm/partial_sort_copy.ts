//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/partial_sort_copy";
import { less } from "../../functional/less";
import { Comparator } from "../../internal/functional/Comparator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Copy the smallest elements of `range` in sorted order to `output`.
 *
 * Writes the first `min(N, M)` elements of the sorted input to the front of
 * `output`, where N is the length of `range` and M that of `output`.
 * Equivalent elements may change their relative order. `output` must not
 * overlap `range`. `std::ranges::partial_sort_copy` requires a random-access
 * output range and also returns the end of the input range.
 *
 * Performs `O(N log min(N, M))` comparisons with `O(min(N, M))` extra storage.
 *
 * @param range Range to copy from.
 * @param output Range to write to.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 * @returns End of the written elements in `output`.
 */
export function partial_sort_copy<
  Range extends Array<any> | IForwardContainer<any>,
  Output extends Array<any> | IForwardContainer<any>,
>(
  range: Range,
  output: Output,
  comp: Comparator<IForwardContainer.ValueType<Range>> = less,
): IForwardContainer.IteratorType<Output> {
  return base.partial_sort_copy(
    begin(range),
    end(range),
    begin(output),
    end(output),
    comp,
  );
}
