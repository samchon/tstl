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
 * Write the smallest elements in sorted order until the output range is full
 * or the input is exhausted.
 *
 * @param range Input range.
 * @param output Destination range that limits the number of copied elements.
 *
 * @returns The iterator immediately after the last value written.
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
