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

/**
 * Write the inclusive prefix sums of the transformed `range`.
 *
 * The `i`th output, counting from `0`, combines the first `i + 1` transformed
 * elements from left to right, after `unary(init)` when `init` is given.
 * C++ `std::transform_inclusive_scan` combines `init` itself and never passes
 * it to the unary operation. `output` may be the start of `range`.
 *
 * @param range Range to scan.
 * @param output Start of the output range.
 * @param binary Binary operation combining the running sum with the next
 * transformed element.
 * @param unary Unary operation transforming each element and `init`.
 * @param init Initial value, transformed by `unary` before use. When omitted,
 * the first output is the first transformed element.
 * @returns End of the output range.
 */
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
