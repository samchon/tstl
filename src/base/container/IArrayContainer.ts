//================================================================

/**
 * @packageDocumentation
 * @module std.base
 */
//================================================================
import { IRandomAccessIterator } from "../../iterator/IRandomAccessIterator";
import { ILinearContainer } from "./ILinearContainer";

/**
 * Sequence container with indexed access and random-access iterators.
 *
 * @template SourceT Container type that the iterators report as their source.
 * @template PElem Supertype of `T` that assignment from a range and `push`
 * accept.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export interface IArrayContainer<
  T extends PElem,
  SourceT extends IArrayContainer<T, SourceT, IteratorT, ReverseT, T>,
  IteratorT extends IArrayContainer.Iterator<
    T,
    SourceT,
    IteratorT,
    ReverseT,
    T
  >,
  ReverseT extends IArrayContainer.ReverseIterator<
    T,
    SourceT,
    IteratorT,
    ReverseT,
    T
  >,
  PElem = T,
> extends ILinearContainer<T, SourceT, IteratorT, ReverseT, PElem> {
  /**
   * Get the iterator at an index.
   *
   * C++ has no `nth`: TSTL adds it as `begin() + index`. The index is not
   * checked.
   *
   * @param index Zero-based integer index; `size()` gives `end()`.
   * @returns An iterator at `index`.
   */
  nth(index: number): IteratorT;

  /**
   * Get the element at an index.
   *
   * @param index Zero-based index; an integer. A fractional or `NaN` index
   * passes the check, and the result of the read is not defined.
   * @returns The element at `index`.
   * @throws {@link OutOfRange} when `index` is outside `[0, size())`.
   */
  at(index: number): T;

  /**
   * Replace the element at an index.
   *
   * C++ assigns through the reference that `at` or `operator[]` returns. TSTL
   * adds `set` instead and checks the index as `at` does.
   *
   * @param index Zero-based index; an integer. A fractional or `NaN` index
   * passes the check, and the write can add a property to the storage, as in
   * a {@link Vector}, or change another element, as in a {@link VectorBoolean}.
   * @param val New value of the element.
   * @throws {@link OutOfRange} when `index` is outside `[0, size())`.
   */
  set(index: number, val: T): void;
}

/**
 * Iterator types of {@link IArrayContainer}.
 */
export namespace IArrayContainer {
  /**
   * Random-access iterator of an {@link IArrayContainer}.
   *
   * @template ElemT Supertype of `T` that the source container's insertion
   * accepts.
   *
   * @author Jeongho Nam <http://samchon.org>
   */
  export type Iterator<
    T extends ElemT,
    SourceT extends IArrayContainer<T, SourceT, IteratorT, ReverseT, T>,
    IteratorT extends IArrayContainer.Iterator<
      T,
      SourceT,
      IteratorT,
      ReverseT,
      T
    >,
    ReverseT extends IArrayContainer.ReverseIterator<
      T,
      SourceT,
      IteratorT,
      ReverseT,
      T
    >,
    ElemT = T,
  > = ILinearContainer.Iterator<T, SourceT, IteratorT, ReverseT, ElemT> &
    IRandomAccessIterator<T, IteratorT>;

  /**
   * Random-access reverse iterator of an {@link IArrayContainer}.
   *
   * @template ElemT Supertype of `T` that the source container's insertion
   * accepts.
   *
   * @author Jeongho Nam - https://github.com/samchon
   */
  export type ReverseIterator<
    T extends ElemT,
    SourceT extends IArrayContainer<T, SourceT, IteratorT, ReverseT, T>,
    IteratorT extends IArrayContainer.Iterator<
      T,
      SourceT,
      IteratorT,
      ReverseT,
      T
    >,
    ReverseT extends IArrayContainer.ReverseIterator<
      T,
      SourceT,
      IteratorT,
      ReverseT,
      T
    >,
    ElemT = T,
  > = ILinearContainer.ReverseIterator<T, SourceT, IteratorT, ReverseT, ElemT> &
    IRandomAccessIterator<T, ReverseT>;
}
