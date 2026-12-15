//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { Writeonly } from "../internal/functional/Writeonly";
import { IBidirectionalIterator } from "../iterator/IBidirectionalIterator";
import { IForwardIterator } from "../iterator/IForwardIterator";

/**
 * Copy the range in reverse order.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param output Iterator to the start of the destination.
 *
 * @returns The iterator immediately after the last value written.
 */
export function reverse_copy<
  BidirectionalIterator extends Readonly<
    IBidirectionalIterator<
      IPointer.ValueType<BidirectionalIterator>,
      BidirectionalIterator
    >
  >,
  OutputIterator extends Writeonly<
    IForwardIterator<IPointer.ValueType<BidirectionalIterator>, OutputIterator>
  >,
>(
  first: BidirectionalIterator,
  last: BidirectionalIterator,
  output: OutputIterator,
): OutputIterator {
  while (!last.equals(first)) {
    last = last.prev();

    output.value = last.value;
    output = output.next();
  }
  return output;
}
