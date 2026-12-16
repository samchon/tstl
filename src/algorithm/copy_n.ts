//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { Writeonly } from "../internal/functional/Writeonly";
import { IForwardIterator } from "../iterator/IForwardIterator";

/**
 * Copy the `n` elements starting at `first` to the output range.
 *
 * The input must hold at least `n` elements from `first`. A nonpositive `n`
 * copies nothing. The assignments run from the first element to the last, where
 * C++ leaves their order unspecified.
 *
 * @param first Start of the range.
 * @param n Number of elements to copy.
 * @param output Start of the output range.
 * @returns End of the output range.
 */
export function copy_n<
  InputIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
  OutputIterator extends Writeonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, OutputIterator>
  >,
>(first: InputIterator, n: number, output: OutputIterator): OutputIterator {
  for (let i: number = 0; i < n; ++i) {
    output.value = first.value;

    first = first.next();
    output = output.next();
  }
  return output;
}
