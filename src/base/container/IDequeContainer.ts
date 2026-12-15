//================================================================

/**
 * @packageDocumentation
 * @module std.base
 */
//================================================================
import { IDeque } from "../../internal/container/partial/IDeque";
import { IContainer } from "./IContainer";
import { ILinearContainer } from "./ILinearContainer";

/**
 * Sequence container with insertion and erasure at both ends.
 *
 * @template SourceT Implementing container type, which its iterators report as
 * their source.
 * @template PElem Supertype of `T` that assignment from a range and `push`
 * accept.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export interface IDequeContainer<
  T extends PElem,
  SourceT extends IDequeContainer<T, SourceT, IteratorT, ReverseT, PElem>,
  IteratorT extends IContainer.Iterator<T, SourceT, IteratorT, ReverseT, PElem>,
  ReverseT extends IContainer.ReverseIterator<
    T,
    SourceT,
    IteratorT,
    ReverseT,
    PElem
  >,
  PElem = T,
> extends IDeque<T>,
    ILinearContainer<T, SourceT, IteratorT, ReverseT, PElem> {}

/**
 * Iterator types of {@link IDequeContainer}.
 */
export namespace IDequeContainer {
  /**
   * Iterator of an {@link IDequeContainer}.
   *
   * @template ElemT Supertype of `T` that the source container's insertion
   * accepts.
   *
   * @author Jeongho Nam - https://github.com/samchon
   */
  export type Iterator<
    T extends ElemT,
    SourceT extends IDequeContainer<T, SourceT, IteratorT, ReverseT, T>,
    IteratorT extends IDequeContainer.Iterator<
      T,
      SourceT,
      IteratorT,
      ReverseT,
      T
    >,
    ReverseT extends IDequeContainer.ReverseIterator<
      T,
      SourceT,
      IteratorT,
      ReverseT,
      T
    >,
    ElemT = T,
  > = ILinearContainer.Iterator<T, SourceT, IteratorT, ReverseT, ElemT>;

  /**
   * Reverse iterator of an {@link IDequeContainer}.
   *
   * @template ElemT Supertype of `T` that the source container's insertion
   * accepts.
   *
   * @author Jeongho Nam - https://github.com/samchon
   */
  export type ReverseIterator<
    T extends ElemT,
    SourceT extends IDequeContainer<T, SourceT, IteratorT, ReverseT, T>,
    IteratorT extends IDequeContainer.Iterator<
      T,
      SourceT,
      IteratorT,
      ReverseT,
      T
    >,
    ReverseT extends IDequeContainer.ReverseIterator<
      T,
      SourceT,
      IteratorT,
      ReverseT,
      T
    >,
    ElemT = T,
  > = ILinearContainer.ReverseIterator<T, SourceT, IteratorT, ReverseT, ElemT>;
}
