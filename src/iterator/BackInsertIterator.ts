//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { Vector } from "../container/Vector";
import { equal_to } from "../functional/equal_to";
import { IPushBack } from "../internal/container/partial/IPushBack";
import { InsertIteratorBase } from "../internal/iterator/InsertIteratorBase";

/**
 * Output iterator that appends each value assigned to it with `push_back()`.
 *
 * Port of C++ `std::back_insert_iterator`. Assigning to `value` appends, and
 * `next()` returns the same iterator.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class BackInsertIterator<
  Source extends IPushBack<BackInsertIterator.ValueType<Source>>,
> extends InsertIteratorBase<
  BackInsertIterator.ValueType<Source>,
  BackInsertIterator<Source>
> {
  /**
   * Container that receives the values.
   */
  private source_: Source;

  /* ---------------------------------------------------------
        METHODS
    --------------------------------------------------------- */
  /**
   * Create an iterator that appends to `source`.
   *
   * @param source Container that receives the values.
   */
  public constructor(source: Source) {
    super();
    this.source_ = source;
  }

  /**
   * Append `val` to the container.
   *
   * @param val Value to append.
   */
  public set value(val: BackInsertIterator.ValueType<Source>) {
    this.source_.push_back(val);
  }

  /**
   * Test whether both iterators append to the same container.
   *
   * Compares the containers with {@link equal_to}.
   *
   * @param obj Iterator to compare.
   */
  public equals(obj: BackInsertIterator<Source>): boolean {
    return equal_to(this.source_, obj.source_);
  }
}

/**
 * Output iterator that appends each value assigned to it with `push_back()`.
 */
export namespace BackInsertIterator {
  /**
   * Element type of the container type `Source`.
   */
  export type ValueType<Source extends IPushBack<any>> =
    Source extends IPushBack<infer T> ? T : unknown;

  /**
   * Container type that {@link back_inserter} appends to for `Source`.
   *
   * A native array maps to the {@link Vector} that wraps it.
   */
  export type SourceType<Source extends Array<any> | IPushBack<any>> =
    Source extends Array<infer T> ? Vector<T> : Source;
}
