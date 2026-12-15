//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { ITreeSet } from "../../../base/container/ITreeSet";
import { ArrayIteratorBase } from "../../iterator/ArrayIteratorBase";
import { ArrayReverseIteratorBase } from "../../iterator/ArrayReverseIteratorBase";
import { VectorContainer } from "../linear/VectorContainer";

/**
 * Sorted array that stores the elements of a flat set.
 *
 * @template Unique `true` when equivalent keys are unique, `false` when the
 * set permits them.
 * @template Source Set that owns the array.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class SetElementVector<
  Key,
  Unique extends boolean,
  Source extends ITreeSet<
    Key,
    Unique,
    Source,
    SetElementVector.Iterator<Key, Unique, Source>,
    SetElementVector.ReverseIterator<Key, Unique, Source>
  >,
> extends VectorContainer<
  Key,
  Source,
  SetElementVector<Key, Unique, Source>,
  SetElementVector.Iterator<Key, Unique, Source>,
  SetElementVector.ReverseIterator<Key, Unique, Source>
> {
  /**
   * Set that owns the array.
   */
  private associative_: Source;

  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty array for a set.
   *
   * @param associative Set that owns the array.
   */
  public constructor(associative: Source) {
    super();

    this.data_ = [];
    this.associative_ = associative;
  }

  /**
   * Get an iterator to the element at position `index`.
   *
   * @param index Position in `[0, size()]`.
   * @returns An iterator to the element at `index`, or `end()` when `index`
   * is `size()`.
   */
  public nth(index: number): SetElementVector.Iterator<Key, Unique, Source> {
    return new SetElementVector.Iterator(this, index);
  }

  /**
   * Exchange the owning sets of two arrays, after the sets exchanged arrays.
   *
   * @param x First array.
   * @param y Second array.
   *
   * @internal
   */
  public static _Swap_associative<
    Key,
    Unique extends boolean,
    Source extends ITreeSet<
      Key,
      Unique,
      Source,
      SetElementVector.Iterator<Key, Unique, Source>,
      SetElementVector.ReverseIterator<Key, Unique, Source>
    >,
  >(
    x: SetElementVector<Key, Unique, Source>,
    y: SetElementVector<Key, Unique, Source>,
  ): void {
    [x.associative_, y.associative_] = [y.associative_, x.associative_];
  }

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Get the set that owns the array.
   */
  public source(): Source {
    return this.associative_;
  }
}

/**
 * Iterator types of `SetElementVector`.
 */
export namespace SetElementVector {
  /**
   * Iterator over the elements of a flat set, as a position in its array.
   *
   * @template Unique `true` when equivalent keys are unique, `false` when the
   * set permits them.
   * @template Source Set that owns the elements.
   *
   * @author Jeongho Nam - https://github.com/samchon
   */
  export class Iterator<
      Key,
      Unique extends boolean,
      Source extends ITreeSet<
        Key,
        Unique,
        Source,
        SetElementVector.Iterator<Key, Unique, Source>,
        SetElementVector.ReverseIterator<Key, Unique, Source>
      >,
    >
    extends ArrayIteratorBase<
      Key,
      Source,
      SetElementVector<Key, Unique, Source>,
      SetElementVector.Iterator<Key, Unique, Source>,
      SetElementVector.ReverseIterator<Key, Unique, Source>,
      Key
    >
    implements
      ITreeSet.Iterator<
        Key,
        Unique,
        Source,
        SetElementVector.Iterator<Key, Unique, Source>,
        SetElementVector.ReverseIterator<Key, Unique, Source>
      >
  {
    /**
     * @inheritDoc
     */
    public source(): Source {
      return this._Get_array().source();
    }

    /**
     * @inheritDoc
     */
    public reverse(): ReverseIterator<Key, Unique, Source> {
      return new ReverseIterator(this);
    }
  }

  /**
   * Reverse iterator over the elements of a flat set.
   *
   * @template Unique `true` when equivalent keys are unique, `false` when the
   * set permits them.
   * @template Source Set that owns the elements.
   *
   * @author Jeongho Nam - https://github.com/samchon
   */
  export class ReverseIterator<
      Key,
      Unique extends boolean,
      Source extends ITreeSet<
        Key,
        Unique,
        Source,
        SetElementVector.Iterator<Key, Unique, Source>,
        SetElementVector.ReverseIterator<Key, Unique, Source>
      >,
    >
    extends ArrayReverseIteratorBase<
      Key,
      Source,
      SetElementVector<Key, Unique, Source>,
      SetElementVector.Iterator<Key, Unique, Source>,
      SetElementVector.ReverseIterator<Key, Unique, Source>,
      Key
    >
    implements
      ITreeSet.ReverseIterator<
        Key,
        Unique,
        Source,
        SetElementVector.Iterator<Key, Unique, Source>,
        SetElementVector.ReverseIterator<Key, Unique, Source>
      >
  {
    /**
     * Create the reverse iterator of a neighboring position.
     *
     * @param base Iterator to the neighboring position.
     * @returns The reverse iterator of `base`.
     */
    protected _Create_neighbor(
      base: Iterator<Key, Unique, Source>,
    ): ReverseIterator<Key, Unique, Source> {
      return new ReverseIterator(base);
    }
  }
}
