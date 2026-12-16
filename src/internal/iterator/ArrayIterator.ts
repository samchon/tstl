//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IArrayContainer } from "../../base/container/IArrayContainer";
import { ArrayContainer } from "../container/linear/ArrayContainer";
import { ArrayIteratorBase } from "./ArrayIteratorBase";
import { ArrayReverseIterator } from "./ArrayReverseIterator";

/**
 * Random-access iterator of the array containers.
 *
 * It serves {@link Vector}, {@link Deque} and {@link VectorBoolean}.
 *
 * It holds its container and an index, so no mutation invalidates it:
 * afterward, it designates the element at its index, or lies at or past the
 * end.
 *
 * @template SourceT Container type that the iterator traverses.
 */
export class ArrayIterator<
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
  extends ArrayIteratorBase<
    T,
    SourceT,
    SourceT,
    ArrayIterator<T, SourceT>,
    ArrayReverseIterator<T, SourceT>,
    T
  >
  implements
    IArrayContainer.Iterator<
      T,
      SourceT,
      ArrayIterator<T, SourceT>,
      ArrayReverseIterator<T, SourceT>
    >
{
  /**
   * Create the reverse iterator whose base is this iterator.
   *
   * @returns A reverse iterator to the element preceding this position.
   */
  public reverse(): ArrayReverseIterator<T, SourceT> {
    return new ArrayReverseIterator(this);
  }

  /**
   * Get the container that this iterator traverses.
   */
  public source(): SourceT {
    return this._Get_array();
  }
}
