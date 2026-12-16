//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/mismatch";
import { equal_to } from "../../functional/equal_to";
import { BinaryPredicatorInferrer } from "../../internal/functional/BinaryPredicatorInferrer";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { size } from "../../iterator/size";
import { Pair } from "../../utility/Pair";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Find the first mismatch between `range1` and `range2`.
 *
 * Elements compare with {@link equal_to}.
 *
 * @param range1 First range.
 * @param range2 Second range.
 * @returns Positions of the first mismatching pair, or the end of the shorter
 * range and its counterpart in the other range when none exists.
 */
export function mismatch<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends Array<any> | IForwardContainer.SimilarType<Range1>,
>(
  range1: Range1,
  range2: Range2,
): Pair<
  IForwardContainer.IteratorType<Range1>,
  IForwardContainer.IteratorType<Range2>
>;

/**
 * Find the first mismatch between `range1` and `range2`.
 *
 * @param range1 First range.
 * @param range2 Second range.
 * @param pred Binary predicate: returns `true` when the arguments match.
 * @returns Positions of the first mismatching pair, or the end of the shorter
 * range and its counterpart in the other range when none exists.
 */
export function mismatch<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends Array<any> | IForwardContainer<any>,
>(
  range1: Range1,
  range2: Range2,
  pred: BinaryPredicatorInferrer<Range1, Range2>,
): Pair<
  IForwardContainer.IteratorType<Range1>,
  IForwardContainer.IteratorType<Range2>
>;

export function mismatch<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends Array<any> | IForwardContainer<any>,
>(
  range1: Range1,
  range2: Range2,
  pred: BinaryPredicatorInferrer<Range1, Range2> = equal_to<unknown>,
): Pair<
  IForwardContainer.IteratorType<Range1>,
  IForwardContainer.IteratorType<Range2>
> {
  if (size(range1) === size(range2))
    return base.mismatch(begin(range1), end(range1), begin(range2), pred);

  const limit: number = Math.min(size(range1), size(range2));
  let x: IForwardContainer.IteratorType<Range1> = begin(range1);
  let y: IForwardContainer.IteratorType<Range2> = begin(range2);

  for (let i: number = 0; i < limit; ++i) {
    // AN UNTYPED NON-BOOLEAN RESULT COUNTS AS A MATCH
    // lint-disable-next-line typescript/no-unnecessary-boolean-literal-compare
    if (pred(x.value, y.value) === false) break;

    x = x.next();
    y = y.next();
  }
  return new Pair(x, y);
}
