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
import { multiplies } from "../../numeric/multiplies";
import { plus } from "../../numeric/plus";
import { IForwardContainer } from "../container/IForwardContainer";

export function inner_product<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends Array<any> | IForwardContainer<any>,
>(
  range1: Range1,
  range2: Range2,
  value: IForwardContainer.ValueType<Range1>,
  adder: RangeOperator<Range1> = <any>plus,
  multiplier: RangeOperator<Range1, Range2> = <any>multiplies,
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
