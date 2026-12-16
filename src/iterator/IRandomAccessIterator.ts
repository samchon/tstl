//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IBidirectionalIterator } from "./IBidirectionalIterator";

/**
 * Iterator that moves any number of positions in constant time.
 *
 * Corresponds to the C++ *LegacyRandomAccessIterator* requirements.
 *
 * @template Iterator Iterator type that the moving methods return, the
 * implementing type itself.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export interface IRandomAccessIterator<
  T,
  Iterator extends IRandomAccessIterator<T, Iterator> = IRandomAccessIterator<
    T,
    any
  >,
> extends IBidirectionalIterator<T, Iterator> {
  /**
   * Get the index of the position in its container.
   *
   * A reverse iterator of TSTL returns the index of the element it
   * designates, one less than `base().index()`.
   */
  index(): number;

  /**
   * Get the iterator `n` positions away.
   *
   * @param n Signed integer number of positions; a negative value moves
   * backward.
   */
  advance(n: number): Iterator;
}
