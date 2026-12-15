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
 * Copy `[first, last)` to the output in reverse order.
 *
 * The output range must not overlap the input.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param output Start of the output range.
 * @returns The end of the output range.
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
