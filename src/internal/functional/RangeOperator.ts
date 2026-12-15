//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IForwardContainer } from "../../ranges/container/IForwardContainer";

/**
 * Binary operation combining elements of two ranges into the first's type.
 */
export type RangeOperator<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends Array<any> | IForwardContainer<any> = Range1,
> = (
  x: IForwardContainer.ValueType<Range1>,
  y: IForwardContainer.ValueType<Range2>,
) => IForwardContainer.ValueType<Range1>;
