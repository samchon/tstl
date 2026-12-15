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
 * Select up to `n` elements without replacement and write them in input order.
 * The destination must be outside the input range. Runs in linear time with
 * constant extra storage.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param output Iterator to the start of the destination.
 * @param n Maximum number of elements to select.
 *
 * @returns The iterator immediately after the last value written.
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
    // Every remaining element has the same chance of filling one of the open slots.
    if (needed === remaining || randint(0, remaining - 1) < needed) {
      output.value = first.value;
      output = output.next();
      --needed;
    }
  }
  return output;
}
