//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IForwardIterator } from "../../../iterator/IForwardIterator";

/**
 * Single-pass iterator over a native array, which moves itself on `next`.
 *
 * Containers use it to insert a native array, such as the arguments of
 * `push`, as an input range.
 */
export class NativeArrayIterator<
  T,
> implements Readonly<IForwardIterator<T, NativeArrayIterator<T>>> {
  /**
   * Array to read.
   */
  private data_: Array<T>;
  /**
   * Zero-based index of the position.
   */
  private index_: number;

  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Create an iterator at an index of an array.
   *
   * @param data Array to read.
   * @param index Zero-based integer index; `data.length` gives the end.
   */
  public constructor(data: Array<T>, index: number) {
    this.data_ = data;
    this.index_ = index;
  }

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Get the zero-based index of this position.
   */
  public index(): number {
    return this.index_;
  }

  /**
   * Get the element at this position.
   */
  public get value(): T {
    return this.data_[this.index_];
  }

  /* ---------------------------------------------------------
        MOVERS
    --------------------------------------------------------- */
  /**
   * Move this iterator one position forward.
   *
   * Unlike a TSTL iterator, it changes itself instead of creating another.
   *
   * @returns This iterator.
   */
  public next(): NativeArrayIterator<T> {
    ++this.index_;
    return this;
  }

  /* ---------------------------------------------------------
        COMPARES
    --------------------------------------------------------- */
  /**
   * Test whether two iterators read the same array at the same index.
   *
   * @param obj Iterator to compare with.
   */
  public equals(obj: NativeArrayIterator<T>): boolean {
    return this.data_ === obj.data_ && this.index_ === obj.index_;
  }
}
