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
import { minus } from "./minus";

/**
 * Write the differences of adjacent elements of `[first, last)` to the output.
 *
 * The first output is the first element; each later output is
 * `subtracter(element, previous element)`. `output` may equal `first`.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param output Start of the output range.
 * @param subtracter Binary operation taking an element and the one before it.
 * Defaults to {@link minus}.
 * @returns End of the output range.
 */
export function adjacent_difference<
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
  // THE DEFAULT TAKES SUBTRACTABLE VALUES, AS std::minus DOES
  subtracter: Operator<InputIterator, InputIterator> = minus as Operator<
    InputIterator,
    InputIterator
  >,
): OutputIterator {
  if (first.equals(last)) return output;

  // INITIALIZE
  let before: IPointer.ValueType<InputIterator>;
  [first, output, before] = _Initialize<InputIterator, OutputIterator>(
    first,
    output,
  );

  // COMPUTE OPERATIONS
  for (; !first.equals(last); first = first.next()) {
    const current: IPointer.ValueType<InputIterator> = first.value;
    output.value = subtracter(current, before);
    before = current;
    output = output.next();
  }
  return output;
}
