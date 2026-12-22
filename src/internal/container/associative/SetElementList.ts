//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { SetContainer } from "../../../base/container/SetContainer";
import { ListIterator } from "../../iterator/ListIterator";
import { ReverseIterator as _ReverseIterator } from "../../iterator/ReverseIterator";
import { ListContainer } from "../linear/ListContainer";

/**
 * Doubly linked list that stores the elements of a tree or hash set.
 *
 * @template Unique `true` when equivalent keys are unique, `false` when the
 * set permits them.
 * @template Source Set that owns the list.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class SetElementList<
  Key,
  Unique extends boolean,
  Source extends SetContainer<
    Key,
    Unique,
    Source,
    SetElementList.Iterator<Key, Unique, Source>,
    SetElementList.ReverseIterator<Key, Unique, Source>
  >,
> extends ListContainer<
  Key,
  Source,
  SetElementList.Iterator<Key, Unique, Source>,
  SetElementList.ReverseIterator<Key, Unique, Source>
> {
  /**
   * Set that owns the list.
   */
  private associative_: Source;

  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty list for a set.
   *
   * @param associative Set that owns the list.
   */
  public constructor(associative: Source) {
    super();

    this.associative_ = associative;
  }

  /**
   * Create a node of the list.
   *
   * @param prev Node before the new one.
   * @param next Node after the new one.
   * @param val Element of the new node; omitted for the end node.
   * @returns The iterator to the new node.
   */
  protected _Create_iterator(
    prev: SetElementList.Iterator<Key, Unique, Source>,
    next: SetElementList.Iterator<Key, Unique, Source>,
    val: Key,
  ): SetElementList.Iterator<Key, Unique, Source> {
    return SetElementList.Iterator.create(this, prev, next, val);
  }

  /**
   * Exchange the owning sets of two lists, after the sets exchanged lists.
   *
   * @param x First list.
   * @param y Second list.
   *
   * @internal
   */
  public static _Swap_associative<
    Key,
    Unique extends boolean,
    Source extends SetContainer<
      Key,
      Unique,
      Source,
      SetElementList.Iterator<Key, Unique, Source>,
      SetElementList.ReverseIterator<Key, Unique, Source>
    >,
  >(
    x: SetElementList<Key, Unique, Source>,
    y: SetElementList<Key, Unique, Source>,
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
    position: SetElementList.Iterator<Key, Unique, Source>,
    node: SetElementList.Iterator<Key, Unique, Source>,
  ): void {
    SetElementList.Iterator._Set_list(node, this);
    super._Adopt(position, node);
  }

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Get the set that owns the list.
   */
  public associative(): Source {
    return this.associative_;
  }
}

/**
 * Iterator types of `SetElementList`.
 */
export namespace SetElementList {
  /**
   * Iterator over the elements of a tree or hash set.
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
      Source extends SetContainer<
        Key,
        Unique,
        Source,
        Iterator<Key, Unique, Source>,
        ReverseIterator<Key, Unique, Source>
      >,
    >
    extends ListIterator<
      Key,
      Source,
      Iterator<Key, Unique, Source>,
      ReverseIterator<Key, Unique, Source>,
      Key
    >
    implements
      SetContainer.Iterator<
        Key,
        Unique,
        Source,
        Iterator<Key, Unique, Source>,
        ReverseIterator<Key, Unique, Source>
      >
  {
    /**
     * List that holds the node.
     */
    private source_: SetElementList<Key, Unique, Source>;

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
     * Create a node of a list.
     *
     * @param list List that holds the node.
     * @param prev Node before the new one.
     * @param next Node after the new one.
     * @param val Element of the new node; `undefined` for the end node.
     */
    private constructor(
      list: SetElementList<Key, Unique, Source>,
      prev: Iterator<Key, Unique, Source>,
      next: Iterator<Key, Unique, Source>,
      val: Key,
    ) {
      super(prev, next, val);
      this.source_ = list;
      this.place_ = undefined;
    }

    /**
     * Create a node of a list.
     *
     * @param list List that holds the node.
     * @param prev Node before the new one.
     * @param next Node after the new one.
     * @param val Element of the new node; `undefined` for the end node.
     * @returns The iterator to the new node.
     *
     * @internal
     */
    public static create<
      Key,
      Unique extends boolean,
      Source extends SetContainer<
        Key,
        Unique,
        Source,
        Iterator<Key, Unique, Source>,
        ReverseIterator<Key, Unique, Source>
      >,
    >(
      list: SetElementList<Key, Unique, Source>,
      prev: Iterator<Key, Unique, Source>,
      next: Iterator<Key, Unique, Source>,
      val: Key,
    ): Iterator<Key, Unique, Source> {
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
      Unique extends boolean,
      Source extends SetContainer<
        Key,
        Unique,
        Source,
        Iterator<Key, Unique, Source>,
        ReverseIterator<Key, Unique, Source>
      >,
    >(
      it: Iterator<Key, Unique, Source>,
      list: SetElementList<Key, Unique, Source>,
    ): void {
      it.source_ = list;
    }

    /**
     * @inheritDoc
     */
    public reverse(): ReverseIterator<Key, Unique, Source> {
      return new ReverseIterator(this);
    }

    /* ---------------------------------------------------------
            ACCESSORS
        --------------------------------------------------------- */
    /**
     * @inheritDoc
     */
    public source(): Source {
      return this.source_.associative();
    }
  }

  /**
   * Reverse iterator over the elements of a tree or hash set.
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
      Source extends SetContainer<
        Key,
        Unique,
        Source,
        Iterator<Key, Unique, Source>,
        ReverseIterator<Key, Unique, Source>
      >,
    >
    extends _ReverseIterator<
      Key,
      Source,
      Iterator<Key, Unique, Source>,
      ReverseIterator<Key, Unique, Source>,
      Key
    >
    implements
      SetContainer.ReverseIterator<
        Key,
        Unique,
        Source,
        Iterator<Key, Unique, Source>,
        ReverseIterator<Key, Unique, Source>
      >
  {
    /**
     * Create a reverse iterator over `base`.
     *
     * @param base Iterator after the element to read.
     * @returns The new reverse iterator.
     */
    protected _Create_neighbor(
      base: Iterator<Key, Unique, Source>,
    ): ReverseIterator<Key, Unique, Source> {
      return new ReverseIterator(base);
    }
  }
}
