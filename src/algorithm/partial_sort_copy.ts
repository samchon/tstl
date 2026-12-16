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
import { distance } from "../iterator/distance";
import { copy } from "./copy";
import { push_heap } from "./push_heap";
import { sort_heap } from "./sort_heap";

// Ported from libc++ __partial_sort_copy (Apache-2.0 WITH LLVM-exception),
// buffering the heap because the output iterator is only forward:
// https://github.com/llvm/llvm-project/blob/main/libcxx/include/__algorithm/partial_sort_copy.h
/**
 * Copy the smallest elements of `[first, last)` in sorted order to the output.
 *
 * Writes the `min(N, M)` smallest elements to the front of
 * `[output_first, output_last)`, where N is the length of the input range and
 * M that of the output range. Equivalent elements may change their relative
 * order. The output range must not overlap the input.
 * `std::partial_sort_copy` requires random-access output iterators.
 *
 * Performs `O(N log max(min(N, M), 2))` comparisons with `O(min(N, M))` extra
 * storage.
 *
 * @param first Start of the input range.
 * @param last End of the input range.
 * @param output_first Start of the output range.
 * @param output_last End of the output range.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 * @returns End of the written elements, `output_first + min(N, M)`.
 * @see libc++ `partial_sort_copy.h`:
 * https://github.com/llvm/llvm-project/blob/main/libcxx/include/__algorithm/partial_sort_copy.h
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
  // KEEP THE SMALLEST ELEMENTS IN A HEAP WITH THE LARGEST ON TOP
  // VIEW THE OUTPUT RANGE BY THE VALUE TYPE IT SHARES WITH THE INPUT
  const output: Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, OutputIterator>
  > = output_first;
  const capacity: number = distance(output, output_last);
  const heap: Vector<IPointer.ValueType<InputIterator>> = new Vector();
  if (capacity === 0) return output_first;

  // NAME THE HEAP ITERATOR, OR `comp` WOULD INFER THE INPUT ITERATOR
  type HeapIterator = Vector.Iterator<IPointer.ValueType<InputIterator>>;
  for (; !first.equals(last); first = first.next())
    if (heap.size() < capacity) {
      heap.push_back(first.value);
      push_heap<HeapIterator>(heap.begin(), heap.end(), comp);
    } else if (comp(first.value, heap.front()))
      _Adjust_heap<HeapIterator>(
        heap.begin(),
        0,
        capacity,
        0,
        first.value,
        comp,
      );

  sort_heap<HeapIterator>(heap.begin(), heap.end(), comp);
  return copy(heap.begin(), heap.end(), output_first);
}
