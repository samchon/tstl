//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IForwardIterator } from "../../../iterator/IForwardIterator";

/**
 * Native iterator over an iterator range, for `for...of`.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class ForOfAdaptor<
  T,
  InputIterator extends Readonly<IForwardIterator<T, InputIterator>>,
> implements IterableIterator<T> {
  /**
   * Iterator to the next element to yield.
   */
  private it_: InputIterator;
  /**
   * End of the range.
   */
  private last_: InputIterator;

  /**
   * Create a native iterator over the range `[first, last)`.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  public constructor(first: InputIterator, last: InputIterator) {
    this.it_ = first;
    this.last_ = last;
  }

  /**
   * Yield the next element of the range.
   *
   * @returns The next element, or a done result at the end of the range.
   */
  public next(): IteratorResult<T> {
    if (this.it_.equals(this.last_))
      return {
        done: true,
        value: undefined!,
      };
    else {
      const it: InputIterator = this.it_;
      this.it_ = this.it_.next();

      return {
        done: false,
        value: it.value,
      };
    }
  }

  /**
   * Get this iterator, so that `for...of` accepts it.
   */
  public [Symbol.iterator](): IterableIterator<T> {
    return this;
  }
}
