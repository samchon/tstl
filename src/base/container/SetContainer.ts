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
import { Pair } from "../../utility/Pair";
import { Container } from "./Container";
import { IContainer } from "./IContainer";

/**
 * Base class for containers that store keys as their elements.
 *
 * @template Key Key type
 * @template Unique Whether duplicated key is blocked or not
 * @template Source Derived type extending this {@link SetContainer}
 * @template IteratorT Iterator type
 * @template ReverseT Reverse iterator type
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export abstract class SetContainer<
    Key,
    Unique extends boolean,
    SourceT extends SetContainer<Key, Unique, SourceT, IteratorT, ReverseT>,
    IteratorT extends SetContainer.Iterator<
      Key,
      Unique,
      SourceT,
      IteratorT,
      ReverseT
    >,
    ReverseT extends SetContainer.ReverseIterator<
      Key,
      Unique,
      SourceT,
      IteratorT,
      ReverseT
    >,
  >
  extends Container<Key, SourceT, IteratorT, ReverseT, Key>
  implements IAssociativeContainer<Key, Key, SourceT, IteratorT, ReverseT, Key>
{
  protected data_: ILinearContainerBase<Key, SourceT, IteratorT, ReverseT>;

  /* ---------------------------------------------------------
        CONSTURCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty SetContainer.
   */
  protected constructor(
    factory: (
      thisArg: SourceT,
    ) => ILinearContainerBase<Key, SourceT, IteratorT, ReverseT>,
  ) {
    super();

    // A CLASS CANNOT STATE THAT ITS INSTANCES ARE OF ITS F-BOUNDED SOURCE TYPE
    const container: SetContainer<Key, Unique, SourceT, IteratorT, ReverseT> =
      this;
    this.data_ = factory(container as SourceT);
  }

  /**
   * @inheritDoc
   */
  public assign<
    InputIterator extends Readonly<IForwardIterator<Key, InputIterator>>,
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
  public push(...items: Key[]): number {
    if (items.length === 0) return this.size();

    // INSERT BY RANGE
    const first: NativeArrayIterator<Key> = new NativeArrayIterator(items, 0);
    const last: NativeArrayIterator<Key> = new NativeArrayIterator(
      items,
      items.length,
    );

    this._Insert_by_range(first, last);

    // RETURN SIZE
    return this.size();
  }

  public insert(
    key: Key,
  ): SetContainer.InsertRet<Key, Unique, SourceT, IteratorT, ReverseT>;
  public insert(hint: IteratorT, key: Key): IteratorT;
  public insert<
    InputIterator extends Readonly<IForwardIterator<Key, InputIterator>>,
  >(first: InputIterator, last: InputIterator): void;

  public insert(
    ...args: _Insert_arguments<Key, IteratorT>
  ):
    | SetContainer.InsertRet<Key, Unique, SourceT, IteratorT, ReverseT>
    | IteratorT
    | undefined {
    if (args.length === 1) return this._Insert_by_key(args[0]);
    else if (!_Is_iterator_range(args))
      return this._Insert_by_hint(args[0], args[1]);

    this._Insert_by_range(args[0], args[1]);
    return undefined;
  }

  protected abstract _Insert_by_key(
    key: Key,
  ): SetContainer.InsertRet<Key, Unique, SourceT, IteratorT, ReverseT>;
  protected abstract _Insert_by_hint(hint: IteratorT, key: Key): IteratorT;
  protected abstract _Insert_by_range<
    InputIterator extends Readonly<IForwardIterator<Key, InputIterator>>,
  >(begin: InputIterator, end: InputIterator): void;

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
  public erase(pos: IteratorT): IteratorT;

  /**
   * @inheritDoc
   */
  public erase(first: IteratorT, last: IteratorT): IteratorT;

  public erase(
    ...args: [key: Key] | [pos: IteratorT] | [first: IteratorT, last: IteratorT]
  ): number | IteratorT {
    if (args.length === 2)
      return BucketIterator.erase(args[0], args[1], (first, last) =>
        this._Erase_by_range(first, last),
      );
    const [value]: [key: Key] | [pos: IteratorT] = args;
    return _Is_iterator_of(this, value)
      ? this._Erase_by_range(BucketIterator.base(value))
      : this._Erase_by_val(value);
  }

  protected abstract _Erase_by_val(key: Key): number;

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
  public abstract swap(obj: SourceT): void;

  /**
   * Insert elements from a separate set and remove the transferred elements
   * from the source. For unique-key sets, equivalent elements already in the
   * destination leave the corresponding source elements in place. Multisets
   * transfer every element. Obtain new destination iterators after transfer.
   *
   * @param source Set whose elements are transferred.
   */
  public abstract merge(source: SourceT): void;

  /* ---------------------------------------------------------
        POST-PROCESS
    --------------------------------------------------------- */
  protected abstract _Handle_insert(first: IteratorT, last: IteratorT): void;

  protected abstract _Handle_erase(first: IteratorT, last: IteratorT): void;
}

/**
 * Type utilities for SetContainer.
 */
export namespace SetContainer {
  /**
   * Result type of `SetContainer.insert` for the concrete set.
   */
  export type InsertRet<
    Key,
    Unique extends boolean,
    Source extends SetContainer<Key, Unique, Source, IteratorT, ReverseT>,
    IteratorT extends Iterator<Key, Unique, Source, IteratorT, ReverseT>,
    ReverseT extends ReverseIterator<Key, Unique, Source, IteratorT, ReverseT>,
  > = Unique extends true ? Pair<IteratorT, boolean> : IteratorT;

  /**
   * Iterator over the elements of `SetContainer`.
   *
   * @author Jenogho Nam <http://samchon.org>
   */
  export type Iterator<
    Key,
    Unique extends boolean,
    SourceT extends SetContainer<Key, Unique, SourceT, IteratorT, ReverseT>,
    IteratorT extends Iterator<Key, Unique, SourceT, IteratorT, ReverseT>,
    ReverseT extends ReverseIterator<Key, Unique, SourceT, IteratorT, ReverseT>,
  > = Readonly<IContainer.Iterator<Key, SourceT, IteratorT, ReverseT, Key>>;

  /**
   * Iterator for reverse traversal of `SetContainer`.
   *
   * @author Jenogho Nam <http://samchon.org>
   */
  export type ReverseIterator<
    Key,
    Unique extends boolean,
    SourceT extends SetContainer<Key, Unique, SourceT, IteratorT, ReverseT>,
    IteratorT extends Iterator<Key, Unique, SourceT, IteratorT, ReverseT>,
    ReverseT extends ReverseIterator<Key, Unique, SourceT, IteratorT, ReverseT>,
  > = Readonly<
    IContainer.ReverseIterator<Key, SourceT, IteratorT, ReverseT, Key>
  >;
}
