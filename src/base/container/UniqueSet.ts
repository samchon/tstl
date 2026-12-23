//================================================================

/**
 * @packageDocumentation
 * @module std.base
 */
//================================================================
import { _Insert_arguments } from "../../internal/container/associative/_Insert_arguments";
import { _Is_iterator_of } from "../../internal/container/associative/_Is_iterator_of";
import { _Is_iterator_type } from "../../internal/container/associative/_Is_iterator_type";
import { ErrorGenerator } from "../../internal/exception/ErrorGenerator";
import { BucketIterator } from "../../internal/hash/BucketIterator";
import { ListIterator } from "../../internal/iterator/ListIterator";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { Pair } from "../../utility/Pair";
import { SetContainer } from "./SetContainer";

/**
 * Base class for sets that keep at most one element per equivalent key.
 *
 * @template Source Derived set type.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export abstract class UniqueSet<
  Key,
  Source extends UniqueSet<Key, Source, IteratorT, ReverseT>,
  IteratorT extends UniqueSet.Iterator<Key, Source, IteratorT, ReverseT>,
  ReverseT extends UniqueSet.ReverseIterator<Key, Source, IteratorT, ReverseT>,
> extends SetContainer<Key, true, Source, IteratorT, ReverseT> {
  /* ---------------------------------------------------------
        ACCESSOR
    --------------------------------------------------------- */
  /**
   * Count the elements with a key equivalent to `key`.
   *
   * Takes the time of `find()`.
   *
   * @param key Key to search for.
   * @returns 1 when such an element exists, 0 otherwise.
   */
  public count(key: Key): number {
    return this.find(key).equals(this.end()) ? 0 : 1;
  }

  /* ---------------------------------------------------------
        INSERT
    --------------------------------------------------------- */
  /**
   * Insert an element unless one with an equivalent key exists.
   *
   * A tree or flat set inserts the element at its sorted position. A hash set
   * appends it to the end of the traversal order. Takes `O(log N)` time in a
   * tree set, linear time in a flat set, and average constant, worst-case
   * linear time in a hash set.
   *
   * Iterators stay valid, except the bucket iterators whose element a rehash
   * moves to another bucket, and except in a flat set, where each iterator at
   * or after the insertion position keeps its index, so it refers to another
   * element or lies at or past the end.
   *
   * @param key Element to insert.
   * @returns A pair of an iterator to the element with the key and `true`
   * when the insertion took place, or an iterator to the element with an
   * equivalent key and `false`.
   */
  public insert(key: Key): Pair<IteratorT, boolean>;

  /**
   * Insert an element, placing it before `hint` when the order allows.
   *
   * A tree or flat set inserts before `hint` when the key sorts strictly
   * between the predecessor of `hint` and `hint`, and otherwise inserts as
   * `insert(key)` does. A hash set inserts before `hint` in traversal order.
   * `hint` must be an iterator of this set in `[begin(), end()]` that was not
   * erased; otherwise the call can also throw {@link OutOfRange} or a native
   * `TypeError`. A `key` with a `next` method, such as an iterator, makes the
   * call insert the range `[hint, key)` and return `undefined` instead. The
   * call takes the time of `insert(key)`, except that a tree set takes
   * amortized constant time when the insertion goes just before
   * `hint`. Iterators stay valid, except the bucket iterators
   * whose element a rehash moves to another bucket, and except in a flat set,
   * where each iterator at or after the insertion position keeps its index, so
   * it refers to another element or lies at or past the end.
   *
   * @param hint Position the new element is suggested to precede.
   * @param key Element to insert.
   * @returns An iterator to the inserted element, or to the element with an
   * equivalent key that prevented the insertion.
   * @throws {@link InvalidArgument} when the set is to insert the element
   * just before a `hint` that belongs to another set or was erased from a
   * tree or hash set.
   */
  public insert(hint: IteratorT, key: Key): IteratorT;

  /**
   * Insert the elements of `[first, last)`.
   *
   * Inserts each element as `insert(key)` does, skipping each key equivalent
   * to one already present. For `M` elements, a tree set takes constant time
   * for each one that belongs at the end, and a flat set takes
   * `O(N + M log M)` time.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  public insert<
    InputIterator extends Readonly<IForwardIterator<Key, InputIterator>>,
  >(first: InputIterator, last: InputIterator): void;

  public insert(
    ...args: _Insert_arguments<Key, IteratorT>
  ): Pair<IteratorT, boolean> | IteratorT | undefined {
    // AN OVERLOAD IMPLEMENTATION IS NOT CALLABLE, SO RESTORE ITS SIGNATURE
    return (
      super.insert as (
        ...args: _Insert_arguments<Key, IteratorT>
      ) => Pair<IteratorT, boolean> | IteratorT | undefined
    )(...args);
  }

  /**
   * Insert the elements of `[first, last)` one by one, as `insert(key)` does.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  protected _Insert_by_range<
    InputIterator extends Readonly<IForwardIterator<Key, InputIterator>>,
  >(first: InputIterator, last: InputIterator): void {
    for (; !first.equals(last); first = first.next())
      this._Insert_by_key(first.value);
  }

  /* ---------------------------------------------------------
        ERASE
    --------------------------------------------------------- */
  /**
   * Erase the element with a key equivalent to `key` and return `key`.
   *
   * C++ `set` and `unordered_set` return a node handle that owns the erased
   * element, and an empty handle when no element matches; C++ `flat_set` has
   * no `extract(key)`. This overload returns the argument, not the erased
   * element, while `UniqueMap.extract(key)` returns the erased entry. Takes
   * the time and invalidates the iterators of `erase(key)`.
   *
   * @param key Key to search for.
   * @returns `key`.
   * @throws {@link OutOfRange} when no element has a key equivalent to `key`.
   */
  public extract(key: Key): Key;

  /**
   * Erase the element at `it` and return `it`.
   *
   * C++ `set` and `unordered_set` return a node handle that owns the erased
   * element, and C++ `flat_set` has no `extract(pos)`. This overload returns
   * `end()` without erasing when `it` is `end()` or when no element of the
   * set has a key equivalent to the value of `it`. C++ leaves extracting
   * `end()` undefined. `UniqueMap.extract(pos)` checks only for `end()`.
   * Under {@link less}, a nonempty flat set throws a native `TypeError` when
   * `it` refers to no element and is not the `end()` of this set: the `end()`
   * of another flat set, or a position before `begin()` or past the end.
   * Takes the time and invalidates the iterators of `erase(pos)`.
   *
   * @param it Iterator to the element, or a bucket iterator of a hash set.
   * @returns The erased element's own iterator, or `end()`. In a flat set, the
   * returned position then holds the element that followed the erased one, or
   * is `end()` when the erased element was the last.
   * @throws {@link InvalidArgument} when this set holds an element with a
   * key equivalent to the value of `it`, and `it` belongs to another set with
   * the same iterator class or was already erased from a tree or hash set.
   * @throws {@link OutOfRange} when a tree or hash set gets the `end()` of
   * another set with the same iterator class.
   */
  public extract(it: IteratorT): IteratorT;

  public extract(param: Key | IteratorT): Key | IteratorT {
    if (_Is_iterator_type(this.end(), param))
      return this._Extract_by_iterator(BucketIterator.base(param));
    else return this._Extract_by_val(param);
  }

  /**
   * Erase the element with a key equivalent to `key`.
   *
   * @param key Key to search for.
   * @returns `key`.
   * @throws {@link OutOfRange} when no element has a key equivalent to `key`.
   */
  private _Extract_by_val(key: Key): Key {
    const it: IteratorT = this.find(key);
    if (it.equals(this.end()))
      throw ErrorGenerator.key_nout_found(this, "extract", key);

    this._Erase_by_range(it);
    return key;
  }

  /**
   * Erase the element at `it`, unless `it` is `end()` or its key is absent.
   *
   * @param it Iterator to the element to erase, not a bucket iterator.
   * @returns `it`, or `end()` when nothing was erased.
   * @throws {@link InvalidArgument} when this set holds an element with a
   * key equivalent to the value of `it`, and `it` belongs to another set or
   * was already erased from a tree or hash set.
   * @throws {@link OutOfRange} when a tree or hash set gets the `end()` of
   * another set.
   */
  private _Extract_by_iterator(it: IteratorT): IteratorT {
    if (it.equals(this.end())) return this.end();

    // A NODE THAT THIS SET STILL HOLDS NEEDS NO SEARCH
    const held: boolean =
      it instanceof ListIterator &&
      it.erased_ !== true &&
      _Is_iterator_of(this, it);
    if (!held && !this.has(it.value)) return this.end();

    this._Erase_by_range(it);
    return it;
  }

  /**
   * Erase the element with a key equivalent to `key`, if any.
   *
   * @param key Key to search for.
   * @returns 1 when an element was erased, 0 otherwise.
   */
  protected _Erase_by_val(key: Key): number {
    const it: IteratorT = this.find(key);
    if (it.equals(this.end())) return 0;

    this._Erase_by_range(it);
    return 1;
  }

  /* ---------------------------------------------------------
        UTILITY
    --------------------------------------------------------- */
  /**
   * Transfer the elements of `source` whose keys are absent from this set.
   *
   * The other elements stay in `source`, so merging this set into itself
   * changes nothing. A tree or hash set takes over the nodes, so iterators to the
   * transferred elements stay valid and then belong to this set; C++
   * `unordered_set` invalidates them. A flat set moves the elements in time
   * linear in both sizes, plus the comparisons to sort and place them, and C++
   * `flat_set` has no `merge()`. Any other set costs one lookup per element of
   * `source`, plus one insertion and one erasure per transferred element.
   *
   * @param source Set whose elements are transferred.
   */
  public merge(source: Source): void {
    for (let it: IteratorT = source.begin(); !it.equals(source.end()); ) {
      if (!this.has(it.value)) {
        this.insert(it.value);
        it = source.erase(it);
      } else it = it.next();
    }
  }
}

/**
 * Types of {@link UniqueSet}.
 */
export namespace UniqueSet {
  /**
   * Iterator over the elements of a unique set.
   *
   * @author Jeongho Nam <http://samchon.org>
   */
  export type Iterator<
    Key,
    SourceT extends UniqueSet<Key, SourceT, IteratorT, ReverseT>,
    IteratorT extends Iterator<Key, SourceT, IteratorT, ReverseT>,
    ReverseT extends ReverseIterator<Key, SourceT, IteratorT, ReverseT>,
  > = SetContainer.Iterator<Key, true, SourceT, IteratorT, ReverseT>;

  /**
   * Reverse iterator over the elements of a unique set.
   *
   * @author Jeongho Nam <http://samchon.org>
   */
  export type ReverseIterator<
    Key,
    SourceT extends UniqueSet<Key, SourceT, IteratorT, ReverseT>,
    IteratorT extends Iterator<Key, SourceT, IteratorT, ReverseT>,
    ReverseT extends ReverseIterator<Key, SourceT, IteratorT, ReverseT>,
  > = SetContainer.ReverseIterator<Key, true, SourceT, IteratorT, ReverseT>;
}
