//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { Operator } from "../internal/functional/Operator";
import { Transformer } from "../internal/functional/Transformer";
import { Writeonly } from "../internal/functional/Writeonly";
import { IForwardIterator } from "../iterator/IForwardIterator";

/**
 * Write each prefix reduction of the transformed input. When an initial value
 * is supplied, apply `unary` to it and combine it before the first transformed
 * element. The output can begin at the input's first position.
 */
export function transform_inclusive_scan<
  InputIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
  OutputIterator extends Writeonly<
    IForwardIterator<IPointer.ValueType<OutputIterator>, OutputIterator>
  >,
>(
  first: InputIterator,
  last: InputIterator,
  output: OutputIterator,
  binary: Operator<OutputIterator, OutputIterator>,
  unary: Transformer<InputIterator, OutputIterator>,
  init?: IPointer.ValueType<InputIterator>,
): OutputIterator {
  if (first.equals(last)) return output;

  let sum: IPointer.ValueType<OutputIterator> =
    init === undefined
      ? unary(first.value)
      : binary(unary(init), unary(first.value));
  output.value = sum;
  output = output.next();

  for (first = first.next(); !first.equals(last); first = first.next()) {
    sum = binary(sum, unary(first.value));
    output.value = sum;
    output = output.next();
  }
  return output;
}
