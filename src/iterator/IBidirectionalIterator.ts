//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IForwardIterator } from "./IForwardIterator";

/**
 * Iterator that moves forward or backward one position at a time.
 *
 * Corresponds to the C++ *LegacyBidirectionalIterator* requirements.
 *
 * @template Iterator Iterator type that `next()` and `prev()` return, the
 * implementing type itself.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export interface IBidirectionalIterator<
  T,
  Iterator extends IBidirectionalIterator<T, Iterator> = IBidirectionalIterator<
    T,
    any
  >,
> extends IForwardIterator<T, Iterator> {
  /**
   * Get the iterator at the previous position.
   */
  prev(): Iterator;
}
