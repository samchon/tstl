//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/unique";
import { equal_to } from "../../functional/equal_to";
import { BinaryPredicator } from "../../internal/functional/BinaryPredicator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Compact consecutive equivalent elements in place, keeping the first element
 * of each run. Erase the trailing range separately if the container should
 * shrink.
 *
 * @param range Range modified in place.
 * @param pred Predicate for equivalence. Defaults to {@link equal_to}.
 *
 * @returns The new logical end of the compacted range.
 */
export function unique<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  pred: BinaryPredicator<IForwardContainer.ValueType<Range>> = equal_to,
): IForwardContainer.IteratorType<Range> {
  return base.unique(begin(range), end(range), pred);
}
