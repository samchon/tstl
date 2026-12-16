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
import { IForwardIterator } from "../iterator/IForwardIterator";
import { distance } from "../iterator/distance";
import { copy } from "./copy";
import { sort } from "./sort";

/**
 * Copy the smallest elements of `[first, last)` in sorted order to the output.
 *
 * Copies the whole input range, sorts the copy by {@link sort}, and writes its
 * first `min(N, M)` elements to the front of `[output_first, output_last)`,
 * where N is the length of the input range and M that of the output range.
 * Equivalent elements may change their relative order. The output range must
 * not overlap the input. `std::partial_sort_copy` requires random-access
 * output iterators.
 *
 * Performs `O(N log N)` comparisons with `O(N)` extra storage.
 * `std::partial_sort_copy` performs `O(N log min(N, M))`.
 *
 * @param first Start of the input range.
 * @param last End of the input range.
 * @param output_first Start of the output range.
 * @param output_last End of the output range.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 * @returns End of the written elements, `output_first + min(N, M)`.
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
  // VIEW THE OUTPUT RANGE BY THE VALUE TYPE IT SHARES WITH THE INPUT
  const output: Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, OutputIterator>
  > = output_first;
  const input_size: number = distance(first, last);
  const result_size: number = distance(output, output_last);

  const vector: Vector<IPointer.ValueType<InputIterator>> = new Vector(
    first,
    last,
  );
  // NAME THE VECTOR ITERATOR, OR `comp` WOULD INFER THE INPUT ITERATOR
  sort<Vector.Iterator<IPointer.ValueType<InputIterator>>>(
    vector.begin(),
    vector.end(),
    comp,
  );

  if (input_size > result_size)
    return copy(
      vector.begin(),
      vector.begin().advance(result_size),
      output_first,
    );
  return copy(vector.begin(), vector.end(), output_first);
}
