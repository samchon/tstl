//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { Operator } from "../internal/functional/Operator";
import { Writeonly } from "../internal/functional/Writeonly";
import { _Initialize } from "../internal/numeric/_Initialize";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { plus } from "./plus";

export function partial_sum<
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
): OutputIterator {
  if (first.equals(last)) return output;

  // INITIALIZE
  let sum: IPointer.ValueType<InputIterator>;
  [first, output, sum] = _Initialize<InputIterator, OutputIterator>(
    first,
    output,
  );

  // COMPUTE OPERATIONS
  for (; !first.equals(last); first = first.next()) {
    sum = adder(sum, first.value);

    output.value = sum;
    output = output.next();
  }
  return output;
}
