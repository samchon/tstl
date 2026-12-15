//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IArrayContainer } from "../base/container/IArrayContainer";
import { VectorContainer } from "../internal/container/linear/VectorContainer";
import { _Construct_linear } from "../internal/container/linear/_Construct_linear";
import { _Linear_arguments } from "../internal/container/linear/_Linear_arguments";
import { ArrayIterator } from "../internal/iterator/ArrayIterator";
import { ArrayReverseIterator } from "../internal/iterator/ArrayReverseIterator";
import { IForwardIterator } from "../iterator/IForwardIterator";

/**
 * Growable sequence backed by a JavaScript array, with random-access
 * iterators.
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
   * Create an empty Vector.
   */
  public constructor();

  /**
   * Initialize a Vector from the supplied arguments.
   *
   * @param items Initial elements in traversal order.
   */
  public constructor(items: Array<T>);

  /**
   * Create a Vector from an existing instance.
   *
   * @param obj Source object to copy.
   */
  public constructor(obj: Vector<T>);

  /**
   * Create a Vector with `n` copies of `val`.
   *
   * @param n Number of initial elements.
   * @param val Value assigned to each element.
   */
  public constructor(n: number, val: T);

  /**
   * Create a Vector from the elements in `[first, last)`.
   *
   * @param first Start of the input range.
   * @param last Exclusive end of the input range.
   */
  public constructor(
    first: Readonly<IForwardIterator<T>>,
    last: Readonly<IForwardIterator<T>>,
  );

  public constructor(...args: _Linear_arguments<T, Vector<T>>) {
    super();
    _Construct_linear<T, Vector<T>>(Vector, args, {
      empty: () => {
        this.data_ = [];
      },
      items: (items) => {
        this.data_ = items.slice();
      },
      copy: (container) => {
        this.data_ = container.data_.slice();
      },
      assign: (args) => {
        this.data_ = [];
        this._Assign_by_arguments(args);
      },
    });
  }

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Use an existing JavaScript array as the vector's backing storage. Writes
   * through either reference affect the same array.
   *
   * @param data Array to use directly as storage.
   * @returns A vector backed by `data`.
   */
  public static wrap<T>(data: Array<T>): Vector<T> {
    const vector: Vector<T> = new Vector();
    vector.data_ = data;
    return vector;
  }

  /**
   * @inheritDoc
   */
  public nth(index: number): Vector.Iterator<T> {
    return new Vector.Iterator(this as Vector<T>, index);
  }

  protected source(): Vector<T> {
    return this;
  }
}

/**
 * Iterator types for Vector.
 */
export namespace Vector {
  // HEAD
  /**
   * Iterator over the elements of `Vector`.
   */
  export type Iterator<T> = ArrayIterator<T, Vector<T>>;

  /**
   * Iterator for reverse traversal of `Vector`.
   */
  export type ReverseIterator<T> = ArrayReverseIterator<T, Vector<T>>;

  // BODY
  export const Iterator: typeof ArrayIterator = ArrayIterator;
  export const ReverseIterator: typeof ArrayReverseIterator =
    ArrayReverseIterator;
}
