//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import * as base from "../../numeric/inner_product";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Fold the products of paired elements of two ranges into an initial value.
 *
 * Pairs each element of `range1` with the element at the same offset in
 * `range2`, in order.
 *
 * @param range1 First range.
 * @param range2 Second range, which holds at least as many elements as
 * `range1`.
 * @param value Initial value.
 * @param adder Binary operation applied as `value = adder(value, product)` for
 * each pair. Defaults to {@link plus}.
 * @param multiplier Binary operation computing the product of a pair, the
 * element of `range1` first. Defaults to {@link multiplies}.
 * @returns The final value of `value`, which is `value` itself for an empty
 * `range1`.
 */
export function inner_product<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends Array<any> | IForwardContainer<any>,
>(
  range1: Range1,
  range2: Range2,
  value: IForwardContainer.ValueType<Range1>,
  adder?: Operator<Range1>,
  multiplier?: Operator<Range1, Range2>,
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
