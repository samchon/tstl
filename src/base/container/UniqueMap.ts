//================================================================

/**
 * @packageDocumentation
 * @module std.base
 */
//================================================================
import { _Insert_arguments } from "../../internal/container/associative/_Insert_arguments";
import { _Is_iterator_type } from "../../internal/container/associative/_Is_iterator_type";
import { ErrorGenerator } from "../../internal/exception/ErrorGenerator";
import { BucketIterator } from "../../internal/hash/BucketIterator";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { Entry } from "../../utility/Entry";
import { IPair } from "../../utility/IPair";
import { Pair } from "../../utility/Pair";
import { MapContainer } from "./MapContainer";

/**
 * Base class for maps that keep at most one entry per equivalent key.
 *
 * @template Key Key type
 * @template T Mapped type
 * @template Source Derived type extending this {@link UniqueMap}
 * @template IteratorT Iterator type
 * @template ReverseT Reverse iterator type
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export abstract class UniqueMap<
  Key,
  T,
  Source extends UniqueMap<Key, T, Source, Iterator, Reverse>,
  Iterator extends UniqueMap.Iterator<Key, T, Source, Iterator, Reverse>,
  Reverse extends UniqueMap.ReverseIterator<Key, T, Source, Iterator, Reverse>,
> extends MapContainer<Key, T, true, Source, Iterator, Reverse> {
  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * @inheritDoc
   */
  public count(key: Key): number {
    return this.find(key).equals(this.end()) ? 0 : 1;
  }

  /**
   * Look up the value for the given key. The key must exist.
   *
   * @param key Key to search for.
   * @returns The mapped value for the key.
   */
  public get(key: Key): T {
    const it: Iterator = this.find(key);
    if (it.equals(this.end()))
      throw ErrorGenerator.key_nout_found(this, "get", key);

    return it.second;
  }

  /**
   * Retrieve a mapped value, inserting the result of `generator` when the key
   * has no entry.
   *
   * @param key Key to search for.
   * @param generator Value generator when the matched key not found
   * @returns The existing or newly generated value.
   */
  public take(key: Key, generator: () => T): T {
    const it: Iterator = this.find(key);
    return it.equals(this.end())
      ? this.emplace(key, generator()).first.second
      : it.second;
  }

  /**
   * Set the value for the given key, creating an entry if needed.
   *
   * @param key Key to be mapped or search for.
   * @param val Value to insert or assign.
   */
  public set(key: Key, val: T): void {
    this.insert_or_assign(key, val);
  }

  /* ---------------------------------------------------------
        INSERT
    --------------------------------------------------------- */
  /**
   * Construct and insert an entry when its key is absent.
   *
   * @param key Key to be mapped or search for.
   * @param value Value to emplace.
   * @returns A pair containing the inserted or existing iterator and whether
   * insertion took place.
   */
  public abstract emplace(key: Key, value: T): Pair<Iterator, boolean>;

  /**
   * Construct an element using the supplied insertion hint.
   *
   * @param hint Suggested position for the insertion.
   * @param key Key of the new element.
   * @param val Value of the new element.
   * @returns An iterator to the inserted element or to the existing element
   * with an equivalent key.
   */
  public abstract emplace_hint(hint: Iterator, key: Key, val: T): Iterator;

  /**
   * Insert the supplied element.
   *
   * @param pair Key and mapped value to insert.
   * @returns {@link Pair} of an iterator to the newly inserted element and `true`, if the specified *key* doesn't exist, otherwise {@link Pair} of iterator to the ordinary element and `false`.
   */
  public insert(pair: IPair<Key, T>): Pair<Iterator, boolean>;

  /**
   * Insert an element using the supplied position as a hint.
   *
   * @param hint Suggested position for the insertion.
   * @param pair Key and mapped value to insert.
   * @returns An iterator to the inserted element or to the existing element
   * with an equivalent key.
   */
  public insert(hint: Iterator, pair: IPair<Key, T>): Iterator;

  /**
   * Insert the elements in the half-open input range.
   *
   * @param first Start of the input range.
   * @param last Exclusive end of the input range.
   */
  public insert<
    InputIterator extends Readonly<
      IForwardIterator<IPair<Key, T>, InputIterator>
    >,
  >(first: InputIterator, last: InputIterator): void;

  public insert(
    ...args: _Insert_arguments<IPair<Key, T>, Iterator>
  ): Pair<Iterator, boolean> | Iterator | undefined {
    // AN OVERLOAD IMPLEMENTATION IS NOT CALLABLE, SO RESTORE ITS SIGNATURE
    return (
      super.insert as (
        ...args: _Insert_arguments<IPair<Key, T>, Iterator>
      ) => Pair<Iterator, boolean> | Iterator | undefined
    )(...args);
  }

  protected _Insert_by_range<
    InputIterator extends Readonly<
      IForwardIterator<IPair<Key, T>, InputIterator>
    >,
  >(first: InputIterator, last: InputIterator): void {
    for (let it: InputIterator = first; !it.equals(last); it = it.next())
      this.emplace(it.value.first, it.value.second);
  }

  /* ---------------------------------------------------------
        ASSIGNS
    --------------------------------------------------------- */
  /**
   * Insert a new entry or assign to the mapped value when the key already
   * exists.
   *
   * @param key Key to be mapped or search for.
   * @param value Value to insert or assign.
   * @returns A pair containing the entry iterator and whether insertion took
   * place.
   */
  public insert_or_assign(key: Key, value: T): Pair<Iterator, boolean>;

  /**
   * Insert or assign an element with hint.
   *
   * @param hint Suggested position for the insertion.
   * @param key Key to be mapped or search for.
   * @param value Value to insert or assign.
   * @returns An iterator to the inserted element or to the existing element
   * with an equivalent key.
   */
  public insert_or_assign(hint: Iterator, key: Key, value: T): Iterator;

  public insert_or_assign(
    ...args: [key: Key, value: T] | [hint: Iterator, key: Key, value: T]
  ): Pair<Iterator, boolean> | Iterator {
    if (args.length === 2)
      return this._Insert_or_assign_with_key_value(args[0], args[1]);
    return this._Insert_or_assign_with_hint(args[0], args[1], args[2]);
  }

  private _Insert_or_assign_with_key_value(
    key: Key,
    value: T,
  ): Pair<Iterator, boolean> {
    const ret: Pair<Iterator, boolean> = this.emplace(key, value);
    if (!ret.second) ret.first.second = value;

    return ret;
  }

  private _Insert_or_assign_with_hint(
    hint: Iterator,
    key: Key,
    value: T,
  ): Iterator {
    const ret: Iterator = this.emplace_hint(hint, key, value);
    if (ret.second !== value) ret.second = value;

    return ret;
  }

  /* ---------------------------------------------------------
        ERASE
    --------------------------------------------------------- */
  /**
   * Remove and return the entry for an existing key.
   *
   * @param key Key to search for.
   * @returns The removed entry.
   */
  public extract(key: Key): Entry<Key, T>;

  /**
   * Remove the entry at `pos`.
   *
   * @param pos Iterator to the entry to remove.
   * @returns The removed iterator, or the end iterator when `pos` is the end.
   */
  public extract(pos: Iterator): Iterator;

  public extract(param: Key | Iterator): Entry<Key, T> | Iterator {
    if (_Is_iterator_type(this.end(), param))
      return this._Extract_by_iterator(BucketIterator.base(param));
    else return this._Extract_by_key(param);
  }

  private _Extract_by_key(key: Key): Entry<Key, T> {
    const it: Iterator = this.find(key);
    if (it.equals(this.end()))
      throw ErrorGenerator.key_nout_found(this, "extract", key);

    const ret: Entry<Key, T> = it.value;
    this._Erase_by_range(it);

    return ret;
  }

  private _Extract_by_iterator(it: Iterator): Iterator {
    if (it.equals(this.end())) return this.end();

    this._Erase_by_range(it);
    return it;
  }

  protected _Erase_by_key(key: Key): number {
    const it: Iterator = this.find(key);
    if (it.equals(this.end())) return 0;

    this._Erase_by_range(it);
    return 1;
  }

  /* ---------------------------------------------------------
        UTILITY
    --------------------------------------------------------- */
  /**
   * @inheritDoc
   */
  public merge(source: Source): void {
    for (let it: Iterator = source.begin(); !it.equals(source.end()); )
      if (!this.has(it.first)) {
        this.insert(it.value);
        it = source.erase(it);
      } else it = it.next();
  }
}

/**
 * Type utilities for UniqueMap.
 */
export namespace UniqueMap {
  /**
   * Iterator over the elements of `UniqueMap`.
   *
   * @author Jenogho Nam <http://samchon.org>
   */
  export type Iterator<
    Key,
    T,
    SourceT extends UniqueMap<Key, T, SourceT, IteratorT, ReverseT>,
    IteratorT extends Iterator<Key, T, SourceT, IteratorT, ReverseT>,
    ReverseT extends ReverseIterator<Key, T, SourceT, IteratorT, ReverseT>,
  > = MapContainer.Iterator<Key, T, true, SourceT, IteratorT, ReverseT>;

  /**
   * Iterator for reverse traversal of `UniqueMap`.
   *
   * @author Jenogho Nam <http://samchon.org>
   */
  export type ReverseIterator<
    Key,
    T,
    SourceT extends UniqueMap<Key, T, SourceT, IteratorT, ReverseT>,
    IteratorT extends Iterator<Key, T, SourceT, IteratorT, ReverseT>,
    ReverseT extends ReverseIterator<Key, T, SourceT, IteratorT, ReverseT>,
  > = MapContainer.ReverseIterator<Key, T, true, SourceT, IteratorT, ReverseT>;
}
