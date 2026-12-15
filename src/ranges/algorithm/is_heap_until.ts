//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/is_heap_until";
import { less } from "../../functional/less";
import { Comparator } from "../../internal/functional/Comparator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IRandomAccessContainer } from "../container/IRandomAccessContainer";

/**
 * Find the end of the longest prefix that is a heap under `comp`.
 *
 * @param range Input range.
 * @param comp Strict ordering predicate. Return `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 *
 * @returns The end of the heap prefix, or the end of the range when it is a
 * heap.
 */
export function is_heap_until<
  Range extends Array<any> | IRandomAccessContainer<any>,
>(
  range: Range,
  comp: Comparator<IRandomAccessContainer.ValueType<Range>> = less,
): IRandomAccessContainer.IteratorType<Range> {
  return base.is_heap_until(<any>begin(range), <any>end(range), <any>comp);
}
