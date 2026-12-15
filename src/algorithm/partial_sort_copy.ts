//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { Vector } from "../container/Vector";
import { IPointer } from "../functional/IPointer";
import { less } from "../functional/less";
import { Comparator } from "../internal/functional/Comparator";
import { General } from "../internal/functional/General";
import { Temporary } from "../internal/functional/Temporary";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { distance } from "../iterator/distance";
import { copy } from "./copy";
import { sort } from "./sort";

/**
 * Write the smallest elements in sorted order until the output range is full
 * or the input is exhausted.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param output_first Start of the destination range.
 * @param output_last Exclusive end of the destination range.
 * @param comp Strict ordering predicate. Return `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 *
 * @returns The iterator immediately after the last value written.
 */
export function partial_sort_copy<
  InputIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
  OutputIterator extends General<
    IForwardIterator<IPointer.ValueType<InputIterator>, OutputIterator>
  >,
>(
  first: InputIterator,
  last: InputIterator,
  output_first: OutputIterator,
  output_last: OutputIterator,
  comp: Comparator<IPointer.ValueType<InputIterator>> = less,
): OutputIterator {
  const input_size: number = distance(first, last);
  const result_size: number = distance(<Temporary>output_first, output_last);

  const vector: Vector<IPointer.ValueType<InputIterator>> = new Vector(
    first,
    last,
  );
  sort(vector.begin(), vector.end(), <Temporary>comp);

  if (input_size > result_size)
    output_first = copy(
      vector.begin(),
      vector.begin().advance(result_size),
      output_first,
    );
  else output_first = copy(vector.begin(), vector.end(), output_first);

  return output_first;
}
