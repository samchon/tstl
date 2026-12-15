//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { equal_to } from "../functional/equal_to";
import { IPushFront } from "../internal/container/partial/IPushFront";
import { InsertIteratorBase } from "../internal/iterator/InsertIteratorBase";

/**
 * Output iterator that prepends each value assigned to it with `push_front()`.
 *
 * Port of C++ `std::front_insert_iterator`. Assigning to `value` prepends, so
 * successive values end up in reverse order, and `next()` returns the same
 * iterator.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class FrontInsertIterator<
  Source extends IPushFront<FrontInsertIterator.ValueType<Source>>,
> extends InsertIteratorBase<
  FrontInsertIterator.ValueType<Source>,
  FrontInsertIterator<Source>
> {
  /**
   * Container that receives the values.
   */
  private source_: Source;

  /* ---------------------------------------------------------
        METHODS
    --------------------------------------------------------- */
  /**
   * Create an iterator that prepends to `source`.
   *
   * @param source Container that receives the values.
   */
  public constructor(source: Source) {
    super();
    this.source_ = source;
  }

  /**
   * Prepend `val` to the container.
   *
   * @param val Value to prepend.
   */
  public set value(val: FrontInsertIterator.ValueType<Source>) {
    this.source_.push_front(val);
  }

  /**
   * Test whether both iterators prepend to the same container.
   *
   * Compares the containers with {@link equal_to}.
   *
   * @param obj Iterator to compare.
   */
  public equals(obj: FrontInsertIterator<Source>): boolean {
    return equal_to(this.source_, obj.source_);
  }
}
/**
 * Output iterator that prepends each value assigned to it with `push_front()`.
 */
export namespace FrontInsertIterator {
  /**
   * Element type of the container type `Source`.
   */
  export type ValueType<Source extends IPushFront<any>> =
    Source extends IPushFront<infer T> ? T : unknown;
}
