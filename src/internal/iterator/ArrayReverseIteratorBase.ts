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
 * It defines no `less()`, so {@link less} orders reverse iterators by their
 * {@link get_uid} identifiers, where C++ orders them by the reverse of their
 * base positions. It defines no `hashCode()` either, so {@link hash} hashes
 * them by identity, and two that `equals()` finds equal can hash differently.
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
   * @param n Signed integer offset in the reverse order; a negative one moves
   * toward `rbegin()`.
   * @returns A reverse iterator whose base is `base().advance(-n)`.
   */
  public advance(n: number): ReverseT {
    return this._Create_neighbor(this.base_.advance(-n));
  }

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Get the index of the designated element, one less than `base().index()`.
   */
  public index(): number {
    return this.base_.index() - 1;
  }

  /**
   * Get the designated element.
   *
   * The index is not checked. For an `index()` outside `[0, size())`, where
   * C++ leaves the read undefined, a {@link Vector} gives `undefined`, a
   * {@link Deque} gives `undefined` or another element, and a
   * {@link VectorBoolean} gives its last element for an `index()` at or past
   * the end. `rend().index()` is `-1`.
   *
   * @throws {@link OutOfRange} when the container is a {@link VectorBoolean}
   * and `index()` is negative or the vector is empty.
   */
  public get value(): T {
    return this.base_._Get_array().at(this.index());
  }

  /**
   * Replace the designated element.
   *
   * In a flat set or map, the write does not restore the key order, so `val`
   * must keep it. C++ makes the keys of a flat container read-only through its
   * iterators.
   *
   * @param val New value of the element.
   * @throws {@link OutOfRange} when `index()` is outside `[0, size())`.
   */
  public set value(val: T) {
    this.base_._Get_array().set(this.index(), val);
  }
}
