//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/remove_if";
import { UnaryPredicator } from "../../internal/functional/UnaryPredicator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Compact elements that fail `pred` in place, preserving their order. Erase
 * the trailing range separately if the container should shrink.
 *
 * @param range Range modified in place.
 * @param pred Predicate selecting elements to exclude.
 *
 * @returns The new logical end of the retained elements.
 */
export function remove_if<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  pred: UnaryPredicator<IForwardContainer.ValueType<Range>>,
): IForwardContainer.IteratorType<Range> {
  return base.remove_if(begin(range), end(range), pred);
}
