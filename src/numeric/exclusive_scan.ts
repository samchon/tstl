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
