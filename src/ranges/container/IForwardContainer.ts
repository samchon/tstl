//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import { Vector } from "../../container/Vector";
import { IPointer } from "../../functional/IPointer";
import { ISize } from "../../internal/container/partial/ISize";
import { IForwardIterator } from "../../iterator/IForwardIterator";

/**
 * Range whose iterators move forward.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export interface IForwardContainer<
  Iterator extends IForwardIterator<IPointer.ValueType<Iterator>, Iterator>,
> extends ISize {
  /**
   * Get the iterator to the first element.
   *
   * @returns The first position, equal to `end()` when the range is empty.
   */
  begin(): Iterator;

  /**
   * Get the iterator past the last element.
   */
  end(): Iterator;
}

/**
 * Type helpers for {@link IForwardContainer}.
 */
export namespace IForwardContainer {
  /**
   * Iterator type of an array or forward container.
   *
   * An array maps to {@link Vector.Iterator}.
   */
  export type IteratorType<
    Container extends Array<any> | IForwardContainer<any>,
  > = Container extends Array<infer T>
    ? Vector.Iterator<T>
    : Container extends IForwardContainer<infer Iterator>
    ? Iterator
    : unknown;

  /**
   * Element type of an array or forward container.
   */
  export type ValueType<Container extends Array<any> | IForwardContainer<any>> =
    IPointer.ValueType<IteratorType<Container>>;

  /**
   * Array or forward container with the element type of `Container`.
   */
  export type SimilarType<
    Container extends Array<any> | IForwardContainer<any>,
  > =
    | Array<ValueType<Container>>
    | IForwardContainer<IForwardIterator<ValueType<Container>, any>>;
}
