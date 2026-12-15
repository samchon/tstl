//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { Writeonly } from "../internal/functional/Writeonly";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { distance } from "../iterator/distance";
import { randint } from "./randint";

/**
 * Copy up to `n` randomly selected elements of `[first, last)` to the output.
 *
 * Selects `min(n, N)` elements without replacement, where N is the length of
 * the range, with every subset of that size equally likely. The selected
 * elements keep their input order. A fractional `n` rounds up, and a
 * nonpositive `n` selects nothing. The output range must not overlap the input.
 *
 * Draws from `Math.random`, where C++ takes a uniform random bit generator.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param output Start of the output range.
 * @param n Number of elements to select.
 * @returns End of the output range.
 * @see Knuth, The Art of Computer Programming, Vol. 2, section 3.4.2,
 * Algorithm S.
 */
export function sample<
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
  n: number,
): OutputIterator {
  if (!(n > 0)) return output;

  let remaining: number = distance(first, last);
  let needed: number = Math.min(Math.ceil(n), remaining);
  for (; needed > 0; first = first.next(), --remaining) {
    // Every remaining element has the same chance of filling one of the
    // open slots.
    if (needed === remaining || randint(0, remaining - 1) < needed) {
      output.value = first.value;
      output = output.next();
      --needed;
    }
  }
  return output;
}
