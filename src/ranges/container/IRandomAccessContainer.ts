//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import { Vector } from "../../container/Vector";
import { IPointer } from "../../functional/IPointer";
import { IRandomAccessIterator } from "../../iterator/IRandomAccessIterator";
import { IForwardContainer } from "./IForwardContainer";

/**
 * Range whose iterators move by any offset in constant time.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export interface IRandomAccessContainer<
  IteratorT extends IRandomAccessIterator<
    IPointer.ValueType<IteratorT>,
    IteratorT
  >,
> extends IForwardContainer<IteratorT> {}

/**
 * Type helpers for {@link IRandomAccessContainer}.
 */
export namespace IRandomAccessContainer {
  /**
   * Iterator type of an array or random-access container.
   *
   * An array maps to {@link Vector.Iterator}.
   */
  export type IteratorType<
    Container extends Array<any> | IRandomAccessContainer<any>,
  > = Container extends Array<infer T>
    ? Vector.Iterator<T>
    : Container extends IRandomAccessContainer<infer Iterator>
    ? Iterator
    : unknown;

  /**
   * Element type of an array or random-access container.
   */
  export type ValueType<
    Container extends Array<any> | IRandomAccessContainer<any>,
  > = IPointer.ValueType<IteratorType<Container>>;
}
