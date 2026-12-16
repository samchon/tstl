//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IPointer } from "../../functional/IPointer";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { Writeonly } from "../functional/Writeonly";

/**
 * Copy the first input element to the output and advance both iterators.
 *
 * The input range must not be empty.
 *
 * @param first Position of the first input element.
 * @param output Start of the output range.
 * @returns The next input position, the next output position and the copied
 * value.
 */
export function _Initialize<
  InputIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
  OutputIterator extends Writeonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, OutputIterator>
  >,
>(
  first: InputIterator,
  output: OutputIterator,
): [InputIterator, OutputIterator, IPointer.ValueType<InputIterator>] {
  const value: IPointer.ValueType<InputIterator> = first.value;
  output.value = value;
  return [first.next(), output.next(), value];
}
