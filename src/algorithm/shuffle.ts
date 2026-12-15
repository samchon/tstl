//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { General } from "../internal/functional/General";
import { IRandomAccessIterator } from "../iterator/IRandomAccessIterator";
import { distance } from "../iterator/distance";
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
  // Fisher-Yates shuffle, Durstenfeld's in-place form: each position from the
  // back takes a uniform pick among itself and the positions before it, which
  // draws every permutation with equal probability.
  for (let i: number = distance(first, last) - 1; i > 0; --i) {
    const j: number = randint(0, i);
    if (j !== i) iter_swap(first.advance(i), first.advance(j));
  }
}
