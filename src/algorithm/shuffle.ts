//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { General } from "../internal/functional/General";
import { IRandomAccessIterator } from "../iterator/IRandomAccessIterator";
import { iter_swap } from "./iter_swap";
import { randint } from "./randint";

/**
 * Randomly permute the range in place using `Math.random`.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 */
export function shuffle<
  RandomAccessIterator extends General<
    IRandomAccessIterator<
      IPointer.ValueType<RandomAccessIterator>,
      RandomAccessIterator
    >
  >,
>(first: RandomAccessIterator, last: RandomAccessIterator): void {
  for (let it = first; !it.equals(last); it = it.next()) {
    const rand_index: number = randint(first.index(), last.index() - 1);
    if (it.index() !== rand_index) iter_swap(it, first.advance(rand_index));
  }
}
