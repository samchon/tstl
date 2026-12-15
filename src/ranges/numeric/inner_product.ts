//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import { RangeOperator } from "../../internal/functional/RangeOperator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import * as base from "../../numeric/inner_product";
import { IForwardContainer } from "../container/IForwardContainer";

export function inner_product<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends Array<any> | IForwardContainer<any>,
>(
  range1: Range1,
  range2: Range2,
  value: IForwardContainer.ValueType<Range1>,
  adder?: RangeOperator<Range1>,
  multiplier?: RangeOperator<Range1, Range2>,
): IForwardContainer.ValueType<Range1> {
  return base.inner_product(
    begin(range1),
    end(range1),
    begin(range2),
    value,
    adder,
    multiplier,
  );
}
