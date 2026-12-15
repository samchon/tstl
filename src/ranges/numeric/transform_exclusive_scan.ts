//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import { IPointer } from "../../functional/IPointer";
import { BinaryTransformer } from "../../internal/functional/BinaryTransformer";
import { UnaryTransformer } from "../../internal/functional/UnaryTransformer";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import * as base from "../../numeric/transform_exclusive_scan";
import { IForwardContainer } from "../container/IForwardContainer";

export function transform_exclusive_scan<
  Range extends Array<any> | IForwardContainer<any>,
  OutputIterator extends IForwardIterator<
    IPointer.ValueType<OutputIterator>,
    OutputIterator
  >,
>(
  range: Range,
  output: OutputIterator,
  init: IForwardContainer.ValueType<Range>,
  binary: BinaryTransformer<OutputIterator>,
  unary: UnaryTransformer<Range, OutputIterator>,
): OutputIterator {
  return base.transform_exclusive_scan(
    begin(range),
    end(range),
    output,
    init,
    binary,
    unary,
  );
}
