//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { equal_to } from "../functional/equal_to";
import { BinaryPredicator } from "../internal/functional/BinaryPredicator";
import { Writeonly } from "../internal/functional/Writeonly";
import { IForwardIterator } from "../iterator/IForwardIterator";

/**
 * Copy only the first element of each consecutive run of equivalent elements.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param output Iterator to the start of the destination.
 * @param pred Predicate for equivalence. Defaults to {@link equal_to}.
 *
 * @returns The iterator immediately after the last value written.
 */
export function unique_copy<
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
  pred: BinaryPredicator<IPointer.ValueType<InputIterator>> = equal_to,
): OutputIterator {
  if (first.equals(last)) return output;

  // KEEP THE LAST COPIED VALUE, AS THE OUTPUT MAY NOT BE READABLE
  let kept: IPointer.ValueType<InputIterator> = first.value;
  output.value = kept;
  output = output.next();

  for (first = first.next(); !first.equals(last); first = first.next())
    if (!pred(kept, first.value)) {
      kept = first.value;
      output.value = kept;
      output = output.next();
    }
  return output;
}
