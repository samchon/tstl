//================================================================

/**
 * @packageDocumentation
 * @module std.base
 */
//================================================================
import { IAssociativeContainer } from "../../internal/container/associative/IAssociativeContainer";
import { _Insert_arguments } from "../../internal/container/associative/_Insert_arguments";
import { _Is_iterator_of } from "../../internal/container/associative/_Is_iterator_of";
import { ILinearContainerBase } from "../../internal/container/linear/ILinearContainerBase";
import { BucketIterator } from "../../internal/hash/BucketIterator";
import { _Is_iterator_range } from "../../internal/iterator/_Is_iterator_range";
import { NativeArrayIterator } from "../../internal/iterator/disposable/NativeArrayIterator";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { Entry } from "../../utility/Entry";
import { IPair } from "../../utility/IPair";
import { Pair } from "../../utility/Pair";
import { Container } from "./Container";
import { IContainer } from "./IContainer";

/**
 * Base class for containers that associate keys with mapped values.
 *
 * @template Key Key type
 * @template T Mapped type
 * @template Unique Whether duplicated key is blocked or not
 * @template Source Derived type extending this {@link MapContainer}
 * @template IteratorT Iterator type
 * @template ReverseT Reverse iterator type
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export abstract class MapContainer<
    Key,
    T,
    Unique extends boolean,
    Source extends MapContainer<Key, T, Unique, Source, IteratorT, ReverseT>,
    IteratorT extends MapContainer.Iterator<
      Key,
      T,
      Unique,
      Source,
      IteratorT,
      ReverseT
    >,
    ReverseT extends MapContainer.ReverseIterator<
      Key,
      T,
      Unique,
      Source,
      IteratorT,
      ReverseT
    >,
  >
  extends Container<Entry<Key, T>, Source, IteratorT, ReverseT, IPair<Key, T>>
  implements
    IAssociativeContainer<
      Key,
      Entry<Key, T>,
      Source,
      IteratorT,
      ReverseT,
      IPair<Key, T>
    >
{
  protected data_: ILinearContainerBase<
    Entry<Key, T>,
    Source,
    IteratorT,
    ReverseT
  >;

  /* ---------------------------------------------------------
        CONSTURCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty MapContainer.
   */
  protected constructor(
    factory: (
      thisArg: Source,
    ) => ILinearContainerBase<Entry<Key, T>, Source, IteratorT, ReverseT>,
  ) {
    super();

    // A CLASS CANNOT STATE THAT ITS INSTANCES ARE OF ITS F-BOUNDED SOURCE TYPE
    const container: MapContainer<Key, T, Unique, Source, IteratorT, ReverseT> =
      this;
    this.data_ = factory(container as Source);
  }

  /**
   * @inheritDoc
   */
  public assign<
    InputIterator extends Readonly<
      IForwardIterator<IPair<Key, T>, InputIterator>
    >,
  >(first: InputIterator, last: InputIterator): void {
    // INSERT
    this.clear();
    this.insert(first, last);
  }

  /**
   * @inheritDoc
   */
  public clear(): void {
    // TO BE ABSTRACT
    this.data_.clear();
  }

  /* =========================================================
        ACCESSORS
            - ITERATORS
            - ELEMENTS
    ============================================================
        ITERATOR
    --------------------------------------------------------- */
  /**
   * @inheritDoc
   */
  public abstract find(key: Key): IteratorT;

  /**
   * @inheritDoc
   */
  public begin(): IteratorT {
    return this.data_.begin();
  }

  /**
   * @inheritDoc
   */
  public end(): IteratorT {
    return this.data_.end();
  }

  /* ---------------------------------------------------------
        ELEMENTS
    --------------------------------------------------------- */
  /**
   * @inheritDoc
   */
  public has(key: Key): boolean {
    return !this.find(key).equals(this.end());
  }

  /**
   * @inheritDoc
   */
  public abstract count(key: Key): number;

  /**
   * @inheritDoc
   */
  public size(): number {
    return this.data_.size();
  }

  /* =========================================================
        ELEMENTS I/O
            - INSERT
            - ERASE
            - UTILITY
            - POST-PROCESS
    ============================================================
        INSERT
    --------------------------------------------------------- */
  /**
   * @inheritDoc
   */
  public push(...items: IPair<Key, T>[]): number {
    // INSERT BY RANGE
    const first: NativeArrayIterator<IPair<Key, T>> = new NativeArrayIterator(
      items,
      0,
    );
    const last: NativeArrayIterator<IPair<Key, T>> = new NativeArrayIterator(
      items,
      items.length,
    );

    this.insert(first, last);

    // RETURN SIZE
    return this.size();
  }

  public abstract emplace(
    key: Key,
    val: T,
  ): MapContainer.InsertRet<Key, T, Unique, Source, IteratorT, ReverseT>;
  public abstract emplace_hint(hint: IteratorT, key: Key, val: T): IteratorT;

  public insert(
    pair: IPair<Key, T>,
  ): MapContainer.InsertRet<Key, T, Unique, Source, IteratorT, ReverseT>;
  public insert(hint: IteratorT, pair: IPair<Key, T>): IteratorT;
  public insert<
    InputIterator extends Readonly<
      IForwardIterator<IPair<Key, T>, InputIterator>
    >,
  >(first: InputIterator, last: InputIterator): void;

  public insert(
    ...args: _Insert_arguments<IPair<Key, T>, IteratorT>
  ):
    | MapContainer.InsertRet<Key, T, Unique, Source, IteratorT, ReverseT>
    | IteratorT
    | undefined {
    if (args.length === 1) return this.emplace(args[0].first, args[0].second);
    else if (!_Is_iterator_range(args))
      return this.emplace_hint(args[0], args[1].first, args[1].second);

    this._Insert_by_range(args[0], args[1]);
    return undefined;
  }

  protected abstract _Insert_by_range<
    InputIterator extends Readonly<
      IForwardIterator<IPair<Key, T>, InputIterator>
    >,
  >(first: InputIterator, last: InputIterator): void;

  /* ---------------------------------------------------------
        ERASE
    --------------------------------------------------------- */
  /**
   * @inheritDoc
   */
  public erase(key: Key): number;

  /**
   * @inheritDoc
   */
  public erase(it: IteratorT): IteratorT;

  /**
   * @inheritDoc
   */
  public erase(begin: IteratorT, end: IteratorT): IteratorT;

  public erase(
    ...args: [key: Key] | [it: IteratorT] | [begin: IteratorT, end: IteratorT]
  ): number | IteratorT {
    if (args.length === 2)
      return BucketIterator.erase(args[0], args[1], (first, last) =>
        this._Erase_by_range(first, last),
      );
    const [value]: [key: Key] | [it: IteratorT] = args;
    return _Is_iterator_of(this, value)
      ? this._Erase_by_range(BucketIterator.base(value))
      : this._Erase_by_key(value);
  }

  protected abstract _Erase_by_key(key: Key): number;

  protected _Erase_by_range(
    first: IteratorT,
    last: IteratorT = first.next(),
  ): IteratorT {
    // ERASE
    const it: IteratorT = this.data_.erase(first, last);
    if (first.equals(this.data_.end())) return it; // ERASING END() IS A NO-OP

    // POST-PROCESS
    this._Handle_erase(first, last);

    return it;
  }

  /* ---------------------------------------------------------
        UTILITY
    --------------------------------------------------------- */
  /**
   * @inheritDoc
   */
  public abstract swap(obj: Source): void;

  /**
   * Insert entries from a separate map and remove the transferred entries
   * from the source. For unique-key maps, entries whose keys are already
   * present remain in the source. Multimaps transfer every entry.
   * Obtain new iterators from the destination for transferred entries.
   *
   * @param source Map whose entries are transferred.
   */
  public abstract merge(source: Source): void;

  /* ---------------------------------------------------------
        POST-PROCESS
    --------------------------------------------------------- */
  protected abstract _Handle_insert(first: IteratorT, last: IteratorT): void;

  protected abstract _Handle_erase(first: IteratorT, last: IteratorT): void;
}

/**
 * Type utilities for MapContainer.
 */
export namespace MapContainer {
  /**
   * Result type of `MapContainer.insert` for the concrete map.
   */
  export type InsertRet<
    Key,
    T,
    Unique extends boolean,
    SourceT extends MapContainer<Key, T, Unique, SourceT, IteratorT, Reverse>,
    IteratorT extends Iterator<Key, T, Unique, SourceT, IteratorT, Reverse>,
    Reverse extends ReverseIterator<
      Key,
      T,
      Unique,
      SourceT,
      IteratorT,
      Reverse
    >,
  > = Unique extends true ? Pair<IteratorT, boolean> : IteratorT;

  /**
   * Iterator over the elements of `MapContainer`.
   *
   * @author Jenogho Nam <http://samchon.org>
   */
  export type Iterator<
    Key,
    T,
    Unique extends boolean,
    SourceT extends MapContainer<Key, T, Unique, SourceT, IteratorT, ReverseT>,
    IteratorT extends Iterator<Key, T, Unique, SourceT, IteratorT, ReverseT>,
    ReverseT extends ReverseIterator<
      Key,
      T,
      Unique,
      SourceT,
      IteratorT,
      ReverseT
    >,
  > = IteratorBase<Key, T> &
    Readonly<
      IContainer.Iterator<
        Entry<Key, T>,
        SourceT,
        IteratorT,
        ReverseT,
        IPair<Key, T>
      >
    >;

  /**
   * Iterator for reverse traversal of `MapContainer`.
   *
   * @author Jenogho Nam <http://samchon.org>
   */
  export type ReverseIterator<
    Key,
    T,
    Unique extends boolean,
    SourceT extends MapContainer<Key, T, Unique, SourceT, IteratorT, ReverseT>,
    IteratorT extends Iterator<Key, T, Unique, SourceT, IteratorT, ReverseT>,
    ReverseT extends ReverseIterator<
      Key,
      T,
      Unique,
      SourceT,
      IteratorT,
      ReverseT
    >,
  > = IteratorBase<Key, T> &
    Readonly<
      IContainer.ReverseIterator<
        Entry<Key, T>,
        SourceT,
        IteratorT,
        ReverseT,
        IPair<Key, T>
      >
    >;

  interface IteratorBase<Key, T> {
    /**
     * The key associated with the entry.
     */
    readonly first: Key;

    /**
     * The value stored for this entry's key.
     */
    second: T;
  }
}
