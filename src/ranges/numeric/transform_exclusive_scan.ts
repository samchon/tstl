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

/**
 * Write the exclusive prefix sums of the transformed `range`.
 *
 * The `i`th output, counting from `0`, combines `unary(init)` with the first
 * `i` transformed elements from left to right, so the first output is
 * `unary(init)`. C++ `std::transform_exclusive_scan` starts from `init`
 * itself and never passes it to the unary operation. `output` may be the
 * start of `range`.
 *
 * @param range Range to scan.
 * @param output Start of the output range.
 * @param init Initial value, transformed by `unary` before use.
 * @param binary Binary operation combining the running sum with the next
 * transformed element.
 * @param unary Unary operation transforming `init` and each element.
 * @returns End of the output range.
 */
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
