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
import * as base from "../../numeric/transform_inclusive_scan";
import { IForwardContainer } from "../container/IForwardContainer";

export function transform_inclusive_scan<
  Range extends Array<any> | IForwardContainer<any>,
  OutputIterator extends IForwardIterator<
    IPointer.ValueType<OutputIterator>,
    OutputIterator
  >,
>(
  range: Range,
  output: OutputIterator,
  binary: BinaryTransformer<OutputIterator>,
  unary: UnaryTransformer<Range, OutputIterator>,
  init?: IForwardContainer.ValueType<Range>,
): OutputIterator {
  return base.transform_inclusive_scan(
    begin(range),
    end(range),
    output,
    binary,
    unary,
    init,
  );
}
