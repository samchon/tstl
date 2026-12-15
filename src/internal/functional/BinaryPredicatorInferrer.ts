//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IForwardContainer } from "../../ranges/container/IForwardContainer";
import { BinaryPredicator } from "./BinaryPredicator";

export type BinaryPredicatorInferrer<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends Array<any> | IForwardContainer<any>,
> = BinaryPredicator<
  IForwardContainer.ValueType<Range1>,
  IForwardContainer.ValueType<Range2>
>;
