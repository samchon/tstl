//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { ITreeMap } from "../../../base/container/ITreeMap";
import { Entry } from "../../../utility/Entry";
import { IPair } from "../../../utility/IPair";
import { ArrayIteratorBase } from "../../iterator/ArrayIteratorBase";
import { ArrayReverseIteratorBase } from "../../iterator/ArrayReverseIteratorBase";
import { VectorContainer } from "../linear/VectorContainer";

/**
 * Array of the entries of a flat map, in key order.
 *
 * @template T Type of the mapped values.
 * @template Unique `true` when the map keeps at most one entry per key.
 * @template Source Map that owns the array.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class MapElementVector<
  Key,
  T,
  Unique extends boolean,
  Source extends ITreeMap<
    Key,
    T,
    Unique,
    Source,
    MapElementVector.Iterator<Key, T, Unique, Source>,
    MapElementVector.ReverseIterator<Key, T, Unique, Source>
  >,
> extends VectorContainer<
  Entry<Key, T>,
  Source,
  MapElementVector<Key, T, Unique, Source>,
  MapElementVector.Iterator<Key, T, Unique, Source>,
  MapElementVector.ReverseIterator<Key, T, Unique, Source>
> {
  /**
   * Map that owns the array.
   */
  private associative_: Source;

  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty array for `associative`.
   *
   * @param associative Map that owns the array.
   */
  public constructor(associative: Source) {
    super();

    this.data_ = [];
    this.associative_ = associative;
  }

  /**
   * Get an iterator at `index`.
   *
   * The index is not checked.
   *
   * @param index Position in `[0, size()]`; `size()` gives `end()`.
   */
  public nth(index: number): MapElementVector.Iterator<Key, T, Unique, Source> {
    return new MapElementVector.Iterator(this, index);
  }

  /**
   * Exchange the owning maps of two arrays, after the maps swap their arrays.
   *
   * @param x First array.
   * @param y Second array.
   *
   * @internal
   */
  public static _Swap_associative<
    Key,
    T,
    Unique extends boolean,
    Source extends ITreeMap<
      Key,
      T,
      Unique,
      Source,
      MapElementVector.Iterator<Key, T, Unique, Source>,
      MapElementVector.ReverseIterator<Key, T, Unique, Source>
    >,
  >(
    x: MapElementVector<Key, T, Unique, Source>,
    y: MapElementVector<Key, T, Unique, Source>,
  ): void {
    [x.associative_, y.associative_] = [y.associative_, x.associative_];
  }

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Get the map that owns the array.
   */
  public source(): Source {
    return this.associative_;
  }
}

/**
 * Iterator types for the element storage.
 */
export namespace MapElementVector {
  /**
   * Iterator over the entries of a flat map.
   *
   * @template T Type of the mapped values.
   * @template Unique `true` when the map keeps at most one entry per key.
   * @template Source Map that owns the entries.
   *
   * @author Jeongho Nam - https://github.com/samchon
   */
  export class Iterator<
      Key,
      T,
      Unique extends boolean,
      Source extends ITreeMap<
        Key,
        T,
        Unique,
        Source,
        Iterator<Key, T, Unique, Source>,
        ReverseIterator<Key, T, Unique, Source>
      >,
    >
    extends ArrayIteratorBase<
      Entry<Key, T>,
      Source,
      MapElementVector<Key, T, Unique, Source>,
      Iterator<Key, T, Unique, Source>,
      ReverseIterator<Key, T, Unique, Source>,
      IPair<Key, T>
    >
    implements
      ITreeMap.Iterator<
        Key,
        T,
        Unique,
        Source,
        Iterator<Key, T, Unique, Source>,
        ReverseIterator<Key, T, Unique, Source>
      >
  {
    /* ---------------------------------------------------------
            CONSTRUCTORS
        --------------------------------------------------------- */
    /**
     * Get the map that owns the entry.
     */
    public source(): Source {
      return this._Get_array().source();
    }

    /**
     * Get a reverse iterator to the entry before this one.
     */
    public reverse(): ReverseIterator<Key, T, Unique, Source> {
      return new ReverseIterator(this);
    }

    /* ---------------------------------------------------------
            ACCESSORS
        --------------------------------------------------------- */
    /**
     * Key of the entry.
     */
    public get first(): Key {
      return this.value.first;
    }

    /**
     * Mapped value of the entry.
     */
    public get second(): T {
      return this.value.second;
    }

    /**
     * Mapped value of the entry.
     *
     * @param val New mapped value.
     */
    public set second(val: T) {
      this.value.second = val;
    }
  }

  /**
   * Reverse iterator over the entries of a flat map.
   *
   * @template T Type of the mapped values.
   * @template Unique `true` when the map keeps at most one entry per key.
   * @template Source Map that owns the entries.
   *
   * @author Jeongho Nam - https://github.com/samchon
   */
  export class ReverseIterator<
      Key,
      T,
      Unique extends boolean,
      Source extends ITreeMap<
        Key,
        T,
        Unique,
        Source,
        Iterator<Key, T, Unique, Source>,
        ReverseIterator<Key, T, Unique, Source>
      >,
    >
    extends ArrayReverseIteratorBase<
      Entry<Key, T>,
      Source,
      MapElementVector<Key, T, Unique, Source>,
      Iterator<Key, T, Unique, Source>,
      ReverseIterator<Key, T, Unique, Source>,
      IPair<Key, T>
    >
    implements
      ITreeMap.ReverseIterator<
        Key,
        T,
        Unique,
        Source,
        Iterator<Key, T, Unique, Source>,
        ReverseIterator<Key, T, Unique, Source>
      >
  {
    /* ---------------------------------------------------------
            CONSTRUCTORS
        --------------------------------------------------------- */
    /**
     * Create a reverse iterator over `base`.
     *
     * @param base Iterator after the entry to read.
     * @returns The new reverse iterator.
     */
    protected _Create_neighbor(
      base: Iterator<Key, T, Unique, Source>,
    ): ReverseIterator<Key, T, Unique, Source> {
      return new ReverseIterator(base);
    }

    /* ---------------------------------------------------------
            ACCESSORS
        --------------------------------------------------------- */
    /**
     * Key of the entry.
     */
    public get first(): Key {
      return this.value.first;
    }

    /**
     * Mapped value of the entry.
     */
    public get second(): T {
      return this.value.second;
    }

    /**
     * Mapped value of the entry.
     *
     * @param val New mapped value.
     */
    public set second(val: T) {
      this.value.second = val;
    }
  }
}
