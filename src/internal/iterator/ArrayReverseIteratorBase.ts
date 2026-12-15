//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IContainer } from "../../base/container/IContainer";
import { IRandomAccessIterator } from "../../iterator/IRandomAccessIterator";
import { ArrayContainer } from "../container/linear/ArrayContainer";
import { ArrayIteratorBase } from "./ArrayIteratorBase";
import { ReverseIterator } from "./ReverseIterator";

/**
 * Base class of the reverse iterators of the indexed containers.
 *
 * @template SourceT Container type that `source()` returns.
 * @template ArrayT Container type that the base iterator indexes into.
 * @template ElemT Supertype of `T` that the source container's insertion
 * accepts.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export abstract class ArrayReverseIteratorBase<
    T extends ElemT,
    SourceT extends IContainer<T, SourceT, IteratorT, ReverseT, ElemT>,
    ArrayT extends ArrayContainer<
      T,
      SourceT,
      ArrayT,
      IteratorT,
      ReverseT,
      ElemT
    >,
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
  >
  extends ReverseIterator<T, SourceT, IteratorT, ReverseT, ElemT>
  implements IRandomAccessIterator<T, ReverseT>
{
  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Get the reverse iterator `n` positions away in the reverse order.
   *
   * @param n Signed offset in the reverse order; a negative one moves toward
   * `rbegin()`.
   * @returns A reverse iterator whose base is `base().advance(-n)`.
   */
  public advance(n: number): ReverseT {
    return this._Create_neighbor(this.base().advance(-n));
  }

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Get the index of the designated element, one less than `base().index()`.
   */
  public index(): number {
    return this.base_.index();
  }

  /**
   * Get the designated element.
   *
   * The read is unchecked, as in C++.
   */
  public get value(): T {
    return this.base_.value;
  }

  /**
   * Replace the designated element.
   *
   * @param val New value of the element.
   * @throws {@link OutOfRange} when `index()` is outside `[0, size())`.
   */
  public set value(val: T) {
    this.base_.value = val;
  }
}
