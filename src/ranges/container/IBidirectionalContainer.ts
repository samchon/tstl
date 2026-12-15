//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import { Vector } from "../../container/Vector";
import { IPointer } from "../../functional/IPointer";
import { IReversableIterator } from "../../iterator/IReversableIterator";
import { IReverseIterator } from "../../iterator/IReverseIterator";
import { IForwardContainer } from "./IForwardContainer";

/**
 * Range whose iterators move in either direction.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export interface IBidirectionalContainer<
  IteratorT extends IReversableIterator<
    IPointer.ValueType<IteratorT>,
    IteratorT,
    ReverseIteratorT
  >,
  ReverseIteratorT extends IReverseIterator<
    IPointer.ValueType<IteratorT>,
    IteratorT,
    ReverseIteratorT
  >,
> extends IForwardContainer<IteratorT> {
  /**
   * Get the reverse iterator to the last element.
   *
   * @returns The last position, equal to `rend()` when the range is empty.
   */
  rbegin(): ReverseIteratorT;

  /**
   * Get the reverse iterator before the first element.
   */
  rend(): ReverseIteratorT;
}

/**
 * Type helpers for {@link IBidirectionalContainer}.
 */
export namespace IBidirectionalContainer {
  /**
   * Iterator type of an array or bidirectional container.
   *
   * An array maps to {@link Vector.Iterator}.
   */
  export type IteratorType<
    Container extends Array<any> | IBidirectionalContainer<any, any>,
  > = Container extends Array<infer T>
    ? Vector.Iterator<T>
    : Container extends IBidirectionalContainer<infer Iterator, any>
    ? Iterator
    : unknown;

  /**
   * Reverse iterator type of an array or bidirectional container.
   *
   * An array maps to {@link Vector.ReverseIterator}.
   */
  export type ReverseIteratorType<
    Container extends Array<any> | IBidirectionalContainer<any, any>,
  > = Container extends Array<infer T>
    ? Vector.ReverseIterator<T>
    : Container extends IBidirectionalContainer<any, infer ReverseIterator>
    ? ReverseIterator
    : unknown;

  /**
   * Element type of an array or bidirectional container.
   */
  export type ValueType<
    Container extends Array<any> | IBidirectionalContainer<any, any>,
  > = IPointer.ValueType<IteratorType<Container>>;
}
