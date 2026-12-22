//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { Vector } from "../container/Vector";
import { IPointer } from "../functional/IPointer";
import { less } from "../functional/less";
import { _Adjust_heap } from "../internal/algorithm/_Adjust_heap";
import { Comparator } from "../internal/functional/Comparator";
import { General } from "../internal/functional/General";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { copy } from "./copy";
import { make_heap } from "./make_heap";
import { sort_heap } from "./sort_heap";

/**
 * Copy the smallest elements of `[first, last)` in sorted order to the output.
 *
 * Writes the first `min(N, M)` elements of the sorted input to the front of
 * `[output_first, output_last)`, where N is the length of the input range and
 * M that of the output range. Equivalent elements may change their relative
 * order. The output range must not overlap the input.
 * `std::partial_sort_copy` requires random-access output iterators.
 *
 * Performs `O(N log min(N, M))` comparisons with `O(min(N, M))` extra storage.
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
  // COLLECT THE FIRST ELEMENTS, AS MANY AS THE OUTPUT HOLDS
  const heap: Vector<IPointer.ValueType<InputIterator>> = new Vector();
  // VIEW THE OUTPUT RANGE BY THE VALUE TYPE IT SHARES WITH THE INPUT
  let output: Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, OutputIterator>
  > = output_first;
  while (!first.equals(last) && !output.equals(output_last)) {
    heap.push_back(first.value);
    first = first.next();
    output = output.next();
  }
  if (heap.empty()) return output_first;

  // KEEP THE SMALLEST ELEMENTS SEEN SO FAR IN A HEAP, GREATEST FIRST
  // NAME THE VECTOR ITERATOR, OR `comp` WOULD INFER THE INPUT ITERATOR
  type HeapIterator = Vector.Iterator<IPointer.ValueType<InputIterator>>;
  make_heap<HeapIterator>(heap.begin(), heap.end(), comp);
  for (; !first.equals(last); first = first.next()) {
    const value: IPointer.ValueType<InputIterator> = first.value;
    if (comp(value, heap.front()))
      _Adjust_heap<HeapIterator>(heap.begin(), heap.size(), 0, value, comp);
  }
  sort_heap<HeapIterator>(heap.begin(), heap.end(), comp);

  return copy(heap.begin(), heap.end(), output_first);
}
