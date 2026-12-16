//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { Operator } from "../internal/functional/Operator";
import { Writeonly } from "../internal/functional/Writeonly";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { plus } from "./plus";
import { transform_exclusive_scan } from "./transform_exclusive_scan";

/**
 * Write the exclusive prefix sums of `[first, last)` to the output range.
 *
 * The `i`th output, counting from `0`, combines `init` with the first `i`
 * elements from left to right, so the first output is `init`. `output` may
 * equal `first`.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param output Start of the output range.
 * @param init Initial value.
 * @param op Binary operation combining the running sum with the next element.
 * Defaults to {@link plus}.
 * @returns End of the output range.
 */
export function exclusive_scan<
  InputIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
  OutputIterator extends Writeonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, OutputIterator>
  >,
>(
  first: InputIterator,
  last: InputIterator,
  output: OutputIterator,
  init: IPointer.ValueType<InputIterator>,
  // THE DEFAULT TAKES ADDABLE VALUES, AS std::plus DOES
  op: Operator<InputIterator, InputIterator> = plus as Operator<
    InputIterator,
    InputIterator
  >,
): OutputIterator {
  // VIEW THE OUTPUT BY THE VALUE TYPE IT SHARES WITH THE INPUT
  type Value = IPointer.ValueType<InputIterator>;
  type Destination = Writeonly<IForwardIterator<Value, OutputIterator>>;
  const binary: (x: Value, y: Value) => Value = op;

  // THE SCAN ADVANCES THE GIVEN OUTPUT, SO IT RETURNS ITS TYPE
  return transform_exclusive_scan<InputIterator, Destination>(
    first,
    last,
    output,
    init,
    binary,
    (val) => val,
  ) as OutputIterator;
}
