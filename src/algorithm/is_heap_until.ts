//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { less } from "../functional/less";
import { Comparator } from "../internal/functional/Comparator";
import { IRandomAccessIterator } from "../iterator/IRandomAccessIterator";
import { distance } from "../iterator/distance";

// Ported from libc++ __is_heap_until (Apache-2.0 WITH LLVM-exception):
// https://github.com/llvm/llvm-project/blob/main/libcxx/include/__algorithm/is_heap_until.h
/**
 * Find the end of the longest prefix that is a heap under `comp`.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param comp Strict ordering predicate. Return `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 *
 * @returns The end of the heap prefix, or the end of the range when it is a
 * heap.
 */
export function is_heap_until<
  RandomAccessIterator extends Readonly<
    IRandomAccessIterator<
      IPointer.ValueType<RandomAccessIterator>,
      RandomAccessIterator
    >
  >,
>(
  first: RandomAccessIterator,
  last: RandomAccessIterator,
  comp: Comparator<IPointer.ValueType<RandomAccessIterator>> = less,
): RandomAccessIterator {
  const length: number = distance(first, last);
  let parent: number = 0;
  let child: number = 1;
  let parent_it: RandomAccessIterator = first;

  // VISIT EACH PARENT ONCE, CHECKING ITS LEFT CHILD, THEN ITS RIGHT
  while (child < length) {
    let child_it: RandomAccessIterator = first.advance(child);
    if (comp(parent_it.value, child_it.value)) return child_it;

    ++child;
    child_it = child_it.next();
    if (child === length) return last;
    if (comp(parent_it.value, child_it.value)) return child_it;

    ++parent;
    parent_it = parent_it.next();
    child = 2 * parent + 1;
  }
  return last;
}
