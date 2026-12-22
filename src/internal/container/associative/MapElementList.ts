//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { MapContainer } from "../../../base/container/MapContainer";
import { Entry } from "../../../utility/Entry";
import { IPair } from "../../../utility/IPair";
import { ListIterator } from "../../iterator/ListIterator";
import { ReverseIterator as _ReverseIterator } from "../../iterator/ReverseIterator";
import { ListContainer } from "../linear/ListContainer";

/**
 * Linked list of the entries of a tree or hash map.
 *
 * @template T Type of the mapped values.
 * @template Unique `true` when the map keeps at most one entry per key.
 * @template Source Map that owns the list.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class MapElementList<
  Key,
  T,
  Unique extends boolean,
  Source extends MapContainer<
    Key,
    T,
    Unique,
    Source,
    MapElementList.Iterator<Key, T, Unique, Source>,
    MapElementList.ReverseIterator<Key, T, Unique, Source>
  >,
> extends ListContainer<
  Entry<Key, T>,
  Source,
  MapElementList.Iterator<Key, T, Unique, Source>,
  MapElementList.ReverseIterator<Key, T, Unique, Source>
> {
  /**
   * Map that owns the list.
   */
  private associative_: Source;

  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty list for `associative`.
   *
   * @param associative Map that owns the list.
   */
  public constructor(associative: Source) {
    super();

    this.associative_ = associative;
  }

  /**
   * Create a node between `prev` and `next`.
   *
   * @param prev Node before the new one.
   * @param next Node after the new one.
   * @param val Entry of the new node; omitted for the end node.
   * @returns The new node.
   */
  protected _Create_iterator(
    prev: MapElementList.Iterator<Key, T, Unique, Source>,
    next: MapElementList.Iterator<Key, T, Unique, Source>,
    val: Entry<Key, T>,
  ): MapElementList.Iterator<Key, T, Unique, Source> {
    return MapElementList.Iterator.create(this, prev, next, val);
  }

  /**
   * Exchange the owning maps of two lists, after the maps swap their lists.
   *
   * @param x First list.
   * @param y Second list.
   *
   * @internal
   */
  public static _Swap_associative<
    Key,
    T,
    Unique extends boolean,
    Source extends MapContainer<
      Key,
      T,
      Unique,
      Source,
      MapElementList.Iterator<Key, T, Unique, Source>,
      MapElementList.ReverseIterator<Key, T, Unique, Source>
    >,
  >(
    x: MapElementList<Key, T, Unique, Source>,
    y: MapElementList<Key, T, Unique, Source>,
  ): void {
    [x.associative_, y.associative_] = [y.associative_, x.associative_];
  }

  /**
   * Link a node before `position`, after its list erased it.
   *
   * @param position Position to insert before, in this list.
   * @param node Erased node.
   *
   * @internal
   */
  public _Adopt(
    position: MapElementList.Iterator<Key, T, Unique, Source>,
    node: MapElementList.Iterator<Key, T, Unique, Source>,
  ): void {
    MapElementList.Iterator._Set_list(node, this);
    super._Adopt(position, node);
  }

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Get the map that owns the list.
   */
  public associative(): Source {
    return this.associative_;
  }
}

/**
 * Iterator types for the element storage.
 */
export namespace MapElementList {
  /**
   * Iterator over the entries of a tree or hash map.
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
      Source extends MapContainer<
        Key,
        T,
        Unique,
        Source,
        Iterator<Key, T, Unique, Source>,
        ReverseIterator<Key, T, Unique, Source>
      >,
    >
    extends ListIterator<
      Entry<Key, T>,
      Source,
      Iterator<Key, T, Unique, Source>,
      ReverseIterator<Key, T, Unique, Source>,
      IPair<Key, T>
    >
    implements
      MapContainer.Iterator<
        Key,
        T,
        Unique,
        Source,
        Iterator<Key, T, Unique, Source>,
        ReverseIterator<Key, T, Unique, Source>
      >
  {
    /**
     * List that holds the node.
     */
    private list_: MapElementList<Key, T, Unique, Source>;

    /**
     * Tree or bucket node of the iterator, as {@link IPlaced} defines it.
     *
     * @internal
     */
    public place_?: unknown;

    /* ---------------------------------------------------------
            CONSTRUCTORS
        --------------------------------------------------------- */
    /**
     * Create a node of `list` between `prev` and `next`.
     *
     * @param list List that holds the node.
     * @param prev Node before the new one.
     * @param next Node after the new one.
     * @param val Entry of the node; `undefined` for the end node.
     */
    private constructor(
      list: MapElementList<Key, T, Unique, Source>,
      prev: Iterator<Key, T, Unique, Source>,
      next: Iterator<Key, T, Unique, Source>,
      val: Entry<Key, T>,
    ) {
      super(prev, next, val);
      this.list_ = list;
      this.place_ = undefined;
    }

    /**
     * Create a node of `list` between `prev` and `next`.
     *
     * @param list List that holds the node.
     * @param prev Node before the new one.
     * @param next Node after the new one.
     * @param val Entry of the node; `undefined` for the end node.
     * @returns The new node.
     *
     * @internal
     */
    public static create<
      Key,
      T,
      Unique extends boolean,
      Source extends MapContainer<
        Key,
        T,
        Unique,
        Source,
        Iterator<Key, T, Unique, Source>,
        ReverseIterator<Key, T, Unique, Source>
      >,
    >(
      list: MapElementList<Key, T, Unique, Source>,
      prev: Iterator<Key, T, Unique, Source>,
      next: Iterator<Key, T, Unique, Source>,
      val: Entry<Key, T>,
    ): Iterator<Key, T, Unique, Source> {
      return new Iterator(list, prev, next, val);
    }

    /**
     * Change the list that holds a node.
     *
     * @param it Node to change.
     * @param list List that holds it from now on.
     *
     * @internal
     */
    public static _Set_list<
      Key,
      T,
      Unique extends boolean,
      Source extends MapContainer<
        Key,
        T,
        Unique,
        Source,
        Iterator<Key, T, Unique, Source>,
        ReverseIterator<Key, T, Unique, Source>
      >,
    >(
      it: Iterator<Key, T, Unique, Source>,
      list: MapElementList<Key, T, Unique, Source>,
    ): void {
      it.list_ = list;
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
     * Get the map that owns the entry.
     */
    public source(): Source {
      return this.list_.associative();
    }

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
   * Reverse iterator over the entries of a tree or hash map.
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
      Source extends MapContainer<
        Key,
        T,
        Unique,
        Source,
        Iterator<Key, T, Unique, Source>,
        ReverseIterator<Key, T, Unique, Source>
      >,
    >
    extends _ReverseIterator<
      Entry<Key, T>,
      Source,
      Iterator<Key, T, Unique, Source>,
      ReverseIterator<Key, T, Unique, Source>,
      IPair<Key, T>
    >
    implements
      MapContainer.ReverseIterator<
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
