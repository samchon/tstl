//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IContainer } from "../../base/container/IContainer";
import { equal_to } from "../../functional/equal_to";
import { IRandomAccessIterator } from "../../iterator/IRandomAccessIterator";
import { ArrayContainer } from "../container/linear/ArrayContainer";
import { ArrayReverseIteratorBase } from "./ArrayReverseIteratorBase";

/**
 * Base iterator for array-backed containers.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export abstract class ArrayIteratorBase<
  T extends ElemT,
  SourceT extends IContainer<T, SourceT, IteratorT, ReverseT, ElemT>,
  ArrayT extends ArrayContainer<T, SourceT, ArrayT, IteratorT, ReverseT, ElemT>,
  IteratorT extends ArrayIteratorBase<
    T,
    SourceT,
    ArrayT,
    IteratorT,
    ReverseT,
    ElemT
  >,
  ReverseT extends ArrayReverseIteratorBase<
    T,
    SourceT,
    ArrayT,
    IteratorT,
    ReverseT,
    ElemT
  >,
  ElemT,
> implements
    IContainer.Iterator<T, SourceT, IteratorT, ReverseT, ElemT>,
    IRandomAccessIterator<T, IteratorT>
{
  private array_: ArrayT;
  private index_: number;

  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Create an iterator at an index in the underlying array.
   *
   * @param array Array traversed by the iterator.
   * @param index Zero-based index.
   */
  public constructor(array: ArrayT, index: number) {
    this.array_ = array;
    this.index_ = index;
  }

  /**
   * @inheritDoc
   */
  public abstract reverse(): ReverseT;

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * @inheritDoc
   */
  public abstract source(): SourceT;

  /**
   * @internal
   */
  public _Get_array(): ArrayT {
    return this.array_;
  }

  /**
   * @inheritDoc
   */
  public index(): number {
    return this.index_;
  }

  /**
   * @inheritDoc
   */
  public get value(): T {
    // UNCHECKED, LIKE DEREFERENCING A std::vector ITERATOR
    return this.array_._Read(this.index_);
  }

  /**
   * @inheritDoc
   */
  public set value(val: T) {
    this.array_.set(this.index_, val);
  }

  /* ---------------------------------------------------------
        MOVERS
    --------------------------------------------------------- */
  /**
   * @inheritDoc
   */
  public prev(): IteratorT {
    return this.advance(-1);
  }

  /**
   * @inheritDoc
   */
  public next(): IteratorT {
    return this.advance(1);
  }

  /**
   * @inheritDoc
   */
  public advance(n: number): IteratorT {
    return this.array_.nth(this.index_ + n);
  }

  /* ---------------------------------------------------------
        COMPARES
    --------------------------------------------------------- */
  /**
   * @inheritDoc
   */
  public equals(obj: IteratorT): boolean {
    return equal_to(this.array_, obj.array_) && this.index_ === obj.index_;
  }
}
