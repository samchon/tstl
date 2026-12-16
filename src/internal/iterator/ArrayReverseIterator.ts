//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IArrayContainer } from "../../base/container/IArrayContainer";
import { ArrayContainer } from "../container/linear/ArrayContainer";
import { ArrayIterator } from "./ArrayIterator";
import { ArrayReverseIteratorBase } from "./ArrayReverseIteratorBase";

/**
 * Random-access reverse iterator of the array containers.
 *
 * It serves {@link Vector}, {@link Deque} and {@link VectorBoolean}.
 *
 * @template SourceT Container type that the iterator traverses.
 */
export class ArrayReverseIterator<
    T,
    SourceT extends ArrayContainer<
      T,
      SourceT,
      SourceT,
      ArrayIterator<T, SourceT>,
      ArrayReverseIterator<T, SourceT>,
      T
    >,
  >
  extends ArrayReverseIteratorBase<
    T,
    SourceT,
    SourceT,
    ArrayIterator<T, SourceT>,
    ArrayReverseIterator<T, SourceT>,
    T
  >
  implements
    IArrayContainer.ReverseIterator<
      T,
      SourceT,
      ArrayIterator<T, SourceT>,
      ArrayReverseIterator<T, SourceT>
    >
{
  /**
   * Create a reverse iterator of this type from a base iterator.
   *
   * @param base Base iterator, which follows the element to designate.
   * @returns A reverse iterator whose base is `base`.
   */
  protected _Create_neighbor(
    base: ArrayIterator<T, SourceT>,
  ): ArrayReverseIterator<T, SourceT> {
    return new ArrayReverseIterator(base);
  }
}
