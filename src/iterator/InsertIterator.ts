//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { equal_to } from "../functional/equal_to";
import { IInsert } from "../internal/container/partial/IInsert";
import { InsertIteratorBase } from "../internal/iterator/InsertIteratorBase";
import { IForwardIterator } from "./IForwardIterator";

/**
 * Output iterator that inserts each value assigned to it with `insert()`.
 *
 * Port of C++ `std::insert_iterator`. In a sequence, each value goes before
 * the current position, so successive values keep their assignment order. A
 * set or map takes the position as a hint and places each value by its key.
 * `next()` returns the same iterator.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class InsertIterator<
  Container extends IInsert<Iterator>,
  Iterator extends IForwardIterator<IPointer.ValueType<Iterator>, Iterator>,
> extends InsertIteratorBase<
  IPointer.ValueType<Iterator>,
  InsertIterator<Container, Iterator>
> {
  /**
   * Container that receives the values.
   */
  private container_: Container;
  /**
   * Position of the next insertion.
   *
   * A sequence inserts before it, and a set or map takes it as a hint.
   */
  private it_: Iterator;

  /* ---------------------------------------------------------
        METHODS
    --------------------------------------------------------- */
  /**
   * Create an iterator that inserts into `container` at `it`.
   *
   * @param container Container that receives the values.
   * @param it Position before which the values are inserted in a sequence, or
   * the hint in a set or map.
   */
  public constructor(container: Container, it: Iterator) {
    super();

    this.container_ = container;
    this.it_ = it;
  }

  /**
   * Insert `val` at the current position.
   *
   * A sequence inserts `val` before the position, and a set or map takes the
   * position as a hint. The position then moves to the element after the one
   * that `insert()` returns.
   *
   * @param val Value to insert.
   */
  public set value(val: IPointer.ValueType<Iterator>) {
    this.it_ = this.container_.insert(this.it_, val);
    this.it_ = this.it_.next();
  }

  /**
   * Test whether both iterators hold the same position.
   *
   * Compares the positions with {@link equal_to}.
   *
   * @param obj Iterator to compare.
   */
  public equals(obj: InsertIterator<Container, Iterator>): boolean {
    return equal_to(this.it_, obj.it_);
  }
}
