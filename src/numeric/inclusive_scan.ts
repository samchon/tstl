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
import { transform_inclusive_scan } from "./transform_inclusive_scan";

export function inclusive_scan<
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
  // THE DEFAULT TAKES ADDABLE VALUES, AS std::plus DOES
  adder: Operator<InputIterator, InputIterator> = plus as Operator<
    InputIterator,
    InputIterator
  >,
  init?: IPointer.ValueType<InputIterator>,
): OutputIterator {
  // VIEW THE OUTPUT BY THE VALUE TYPE IT SHARES WITH THE INPUT
  type Value = IPointer.ValueType<InputIterator>;
  type Destination = Writeonly<IForwardIterator<Value, OutputIterator>>;
  const binary: (x: Value, y: Value) => Value = adder;

  // THE SCAN ADVANCES THE GIVEN OUTPUT, SO IT RETURNS ITS TYPE
  return transform_inclusive_scan<InputIterator, Destination>(
    first,
    last,
    output,
    binary,
    (val) => val,
    init,
  ) as OutputIterator;
}
