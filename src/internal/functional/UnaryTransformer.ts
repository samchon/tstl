//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IPointer } from "../../functional/IPointer";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { IForwardContainer } from "../../ranges/container/IForwardContainer";

/**
 * Unary operation mapping a range's element to an output iterator's value.
 */
export type UnaryTransformer<
  Range extends Array<any> | IForwardContainer<any>,
  OutputIterator extends IForwardIterator<
    IPointer.ValueType<OutputIterator>,
    OutputIterator
  >,
> = (
  val: IForwardContainer.ValueType<Range>,
) => IPointer.ValueType<OutputIterator>;
