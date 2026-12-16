//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import * as base from "../../numeric/accumulate";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Fold the elements of `range` into an initial value in order.
 *
 * @param range Range to fold.
 * @param init Initial value.
 * @param op Binary operation applied as `init = op(init, element)` for each
 * element. Defaults to {@link plus}.
 * @returns The final value of `init`, which is `init` itself for an empty
 * range.
 */
export function accumulate<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  init: IForwardContainer.ValueType<Range>,
  op?: Operator<Range>,
): IForwardContainer.ValueType<Range> {
  return base.accumulate(begin(range), end(range), init, op);
}

/**
 * Binary operation combining elements of two ranges into the first's type.
 */
type Operator<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends Array<any> | IForwardContainer<any> = Range1,
> = (
  x: IForwardContainer.ValueType<Range1>,
  y: IForwardContainer.ValueType<Range2>,
) => IForwardContainer.ValueType<Range1>;
