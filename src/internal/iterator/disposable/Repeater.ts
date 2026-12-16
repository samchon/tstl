//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IForwardIterator } from "../../../iterator/IForwardIterator";

/**
 * Single-pass iterator that yields one value repeatedly.
 *
 * The range `[new Repeater(0, val), new Repeater(n))` yields `val` `n` times.
 */
export class Repeater<T> implements Readonly<IForwardIterator<T, Repeater<T>>> {
  /**
   * Number of positions moved from the start of the range.
   */
  private index_: number;
  /**
   * Value to yield; omitted in an end iterator.
   */
  private value_: T | undefined;

  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Create an iterator at a count.
   *
   * @param index Integer count of the position; the end iterator takes the
   * number of copies.
   * @param value Value to yield; omitted in an end iterator.
   */
  public constructor(index: number, value?: T) {
    this.index_ = index;
    this.value_ = value;
  }

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Get the count of this position.
   */
  public index(): number {
    return this.index_;
  }

  /**
   * Get the repeated value.
   */
  public get value(): T {
    return this.value_!;
  }

  /* ---------------------------------------------------------
        MOVERS & COMPARE
    --------------------------------------------------------- */
  /**
   * Move this iterator one position forward.
   *
   * Unlike a TSTL iterator, it changes itself instead of creating another.
   *
   * @returns This iterator.
   */
  public next(): Repeater<T> {
    ++this.index_;
    return this;
  }

  /**
   * Test whether two iterators are at the same count.
   *
   * @param obj Iterator to compare with.
   */
  public equals(obj: Repeater<T>): boolean {
    return this.index_ === obj.index_;
  }
}
