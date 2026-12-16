//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IArrayContainer } from "../base/container/IArrayContainer";
import { VectorContainer } from "../internal/container/linear/VectorContainer";
import { ArrayIterator } from "../internal/iterator/ArrayIterator";
import { ArrayReverseIterator } from "../internal/iterator/ArrayReverseIterator";
import { IForwardIterator } from "../iterator/IForwardIterator";

/**
 * Sequence container stored in a native array.
 *
 * Each iterator holds an index, so no mutation invalidates it: afterward, it
 * designates the element at its index, or lies at or past the end. C++ instead
 * invalidates the iterators that a mutation shifts or reallocates.
 *
 * Inserting before the end cuts off the elements from the position to the end,
 * appends the new elements, and then appends the cut elements back as call
 * arguments. It throws a native `RangeError` when the cut elements outnumber
 * the engine's limit on call arguments, and an input range can throw while it
 * is read. A throw at either point loses the cut elements: the vector keeps the
 * elements before the position and the new elements appended before the throw.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class Vector<T>
  extends VectorContainer<
    T,
    Vector<T>,
    Vector<T>,
    Vector.Iterator<T>,
    Vector.ReverseIterator<T>
  >
  implements
    IArrayContainer<
      T,
      Vector<T>,
      Vector.Iterator<T>,
      Vector.ReverseIterator<T>
    >
{
  /* ---------------------------------------------------------
        CONSTURCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty vector.
   */
  public constructor();

  /**
   * Create a vector holding a copy of an array.
   *
   * @param items Elements in order.
   */
  public constructor(items: Array<T>);

  /**
   * Create a vector that stores `items` itself, without copying.
   *
   * @internal
   * @param items Array to store the elements in.
   * @param move `true`.
   */
  public constructor(items: Array<T>, move: true);

  /**
   * Create a copy of a vector.
   *
   * @param obj Vector to copy.
   */
  public constructor(obj: Vector<T>);

  /**
   * Create a vector of `n` copies of `val`.
   *
   * @param n Number of elements; a non-negative integer.
   * @param val Value of each element.
   */
  public constructor(n: number, val: T);

  /**
   * Create a vector from the elements of `[first, last)`.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  public constructor(
    first: Readonly<IForwardIterator<T>>,
    last: Readonly<IForwardIterator<T>>,
  );

  public constructor(...args: any[]) {
    super();

    // CONSTRUCTORS BRANCH
    if (args.length === 0) {
      // DEFAULT CONSTRUCTOR
      this.data_ = [];
    } else if (args[0] instanceof Array || Array.isArray(args[0])) {
      // INITIALIZER CONSTRUCTOR, WHICH ADMITS AN ARRAY OF ANOTHER REALM AND
      // STORES THE ARRAY ITSELF WHEN THE SECOND ARGUMENT IS true
      const array: Array<T> = args[0];
      this.data_ = args[1] === true ? array : array.slice();
    } else if (args.length === 1 && args[0] instanceof Vector) {
      // COPY CONSTRUCTOR
      const v: Vector<T> = args[0];
      this.data_ = v.data_.slice();
    } else if (args.length === 2) {
      // ASSIGN CONSTRUCTOR
      this.data_ = [];
      this.assign(args[0], args[1]);
    }
  }

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Create a vector that stores its elements in `data` without copying.
   *
   * Until `swap` exchanges the storage, mutating either the array or the vector
   * mutates the other.
   *
   * @param data Array to store the elements in.
   */
  public static wrap<T>(data: Array<T>): Vector<T> {
    const vector: Vector<T> = new Vector();
    vector.data_ = data;
    return vector;
  }

  /**
   * Get the iterator at an index.
   *
   * C++ has no `nth`: TSTL adds it as `begin() + index`. The index is not
   * checked.
   *
   * @param index Zero-based integer index; `size()` gives `end()`.
   * @returns An iterator at `index`.
   */
  public nth(index: number): Vector.Iterator<T> {
    return new Vector.Iterator(this as Vector<T>, index);
  }

  /**
   * Get this vector, which the iterators report as their source.
   */
  protected source(): Vector<T> {
    return this;
  }
}

/**
 * Iterator types of {@link Vector}.
 */
export namespace Vector {
  // HEAD
  /**
   * Random-access iterator of {@link Vector}.
   */
  export type Iterator<T> = ArrayIterator<T, Vector<T>>;

  /**
   * Random-access reverse iterator of {@link Vector}.
   */
  export type ReverseIterator<T> = ArrayReverseIterator<T, Vector<T>>;

  // BODY
  /**
   * Constructor of {@link Vector.Iterator}.
   */
  export const Iterator: typeof ArrayIterator = ArrayIterator;
  /**
   * Constructor of {@link Vector.ReverseIterator}.
   */
  export const ReverseIterator: typeof ArrayReverseIterator =
    ArrayReverseIterator;
}
