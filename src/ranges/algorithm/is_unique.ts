//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/is_unique";
import { equal_to } from "../../functional/equal_to";
import { BinaryPredicator } from "../../internal/functional/BinaryPredicator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Test whether the range has no adjacent equivalent elements.
 *
 * @param range Input range.
 * @param pred Predicate for equivalence. Defaults to {@link equal_to}.
 *
 * @returns Whether there is no adjacent equivalent pair.
 */
export function is_unique<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  pred: BinaryPredicator<IForwardContainer.ValueType<Range>> = equal_to,
): boolean {
  return base.is_unique(begin(range), end(range), pred);
}
