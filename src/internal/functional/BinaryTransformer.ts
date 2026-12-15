//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IPointer } from "../../functional/IPointer";
import { IForwardIterator } from "../../iterator/IForwardIterator";

export type BinaryTransformer<
  OutputIterator extends IForwardIterator<
    IPointer.ValueType<OutputIterator>,
    OutputIterator
  >,
> = (
  x: IPointer.ValueType<OutputIterator>,
  y: IPointer.ValueType<OutputIterator>,
) => IPointer.ValueType<OutputIterator>;
