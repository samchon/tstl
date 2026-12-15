//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/includes";
import { less } from "../../functional/less";
import { Comparator } from "../../internal/functional/Comparator";
import { Temporary } from "../../internal/functional/Temporary";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { size } from "../../iterator/size";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Check whether the first sorted range contains the elements of the second,
 * accounting for repetitions.
 *
 * @param range1 First sorted input range.
 * @param range2 Second sorted input range.
 * @param comp Strict ordering predicate. Return `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 *
 * @returns Whether the first range contains each value at least as many times
 * as the second.
 */
export function includes<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends IForwardContainer.SimilarType<Range1>,
>(
  range1: Range1,
  range2: Range2,
  comp: Comparator<IForwardContainer.ValueType<Range1>> = less,
): boolean {
  if (size(range1) < size(range2)) return false;
  else
    return base.includes(
      begin(range1),
      end(range1),
      <Temporary>begin(range2),
      end(range2),
      comp,
    );
}
