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
 * Base class for sets, whose elements are their own keys.
 *
 * Tree and hash sets keep their elements in a doubly linked list, so an
 * iterator other than a bucket iterator stays valid until its element is
 * erased. `clear()`, `assign()` and the `merge()` of a multiset, which clears
 * `source`, leave the iterators they invalidate unmarked, so the checks that
 * throw {@link InvalidArgument} for an erased iterator miss them. Erasing
 * through one corrupts its set or throws {@link OutOfRange} or a native
 * `TypeError`, and inserting with one as the hint can do the same. Flat sets
 * keep their elements in a sorted array, and their iterators are positions in
 * it.
 *
 * @template Unique `true` when equivalent keys are unique, `false` when the
 * set permits them.
 * @template SourceT Derived set type.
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
  /**
   * Element storage, in traversal order.
   */
  protected data_: ILinearContainerBase<Key, SourceT, IteratorT, ReverseT>;

  /* ---------------------------------------------------------
        CONSTURCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty set.
   *
   * @param factory Creates the element storage for the set under
   * construction.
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
   * Replace the elements with those of `[first, last)`.
   *
   * Not in C++. Erases every element, then inserts the range as
   * `insert(first, last)` does, so a unique set keeps the first element of each
   * key. `[first, last)` must not be a nonempty range of this set in a flat
   * set, whose elements the call erases before reading them, nor in a hash set
   * when `first` is a bucket iterator, whose bucket the call empties before
   * walking it.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  public assign<
    InputIterator extends Readonly<IForwardIterator<Key, InputIterator>>,
  >(first: InputIterator, last: InputIterator): void {
    // INSERT
    this.clear();
    this.insert(first, last);
  }

  /**
   * Erase every element.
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
   * Find an element with a key equivalent to `key`.
   *
   * Takes `O(log N)` time in a tree or flat set, and average constant,
   * worst-case linear time in a hash set.
   *
   * @param key Key to search for.
   * @returns An iterator to the first such element in traversal order, or
   * `end()` when there is none.
   */
  public abstract find(key: Key): IteratorT;

  /**
   * Get an iterator to the first element.
   *
   * @returns An iterator to the first element, or `end()` when the set is
   * empty.
   */
  public begin(): IteratorT {
    return this.data_.begin();
  }

  /**
   * Get the iterator past the last element.
   */
  public end(): IteratorT {
    return this.data_.end();
  }

  /* ---------------------------------------------------------
        ELEMENTS
    --------------------------------------------------------- */
  /**
   * Test whether an element has a key equivalent to `key`.
   *
   * C++20 names this `contains()`. Takes the time of `find()`.
   *
   * @param key Key to search for.
   */
  public has(key: Key): boolean {
    return !this.find(key).equals(this.end());
  }

  /**
   * Count the elements with a key equivalent to `key`.
   *
   * Takes the time of `find()`, plus time linear in the count in a multiset.
   *
   * @param key Key to search for.
   */
  public abstract count(key: Key): number;

  /**
   * Get the number of elements.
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
   * Insert elements and return the new size.
   *
   * Not in C++; it mirrors `Array.prototype.push()`. Inserts the elements in
   * order as `insert(key)` does, so a unique set skips an element whose key
   * is already present.
   *
   * @param items Elements to insert.
   * @returns The number of elements after the insertion.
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

  /**
   * Insert an element.
   *
   * A unique set inserts nothing when an element with an equivalent key
   * exists. A multiset inserts the element after the elements with
   * equivalent keys.
   *
   * Takes `O(log N)` time in a tree set, linear time in a flat set, and
   * average constant, worst-case linear time in a `HashSet`. A `HashMultiSet`
   * takes average time linear in the number of elements with an equivalent
   * key, where C++ takes average constant time.
   *
   * Iterators stay valid, except the bucket iterators whose element a rehash
   * moves to another bucket, and except in a flat set, where each iterator at
   * or after the insertion position keeps its index, so it refers to another
   * element or lies at or past the end.
   *
   * @param key Element to insert.
   * @returns In a unique set, a pair of an iterator to the element with the
   * key and whether the insertion took place. In a multiset, an iterator to
   * the inserted element.
   */
  public insert(
    key: Key,
  ): SetContainer.InsertRet<Key, Unique, SourceT, IteratorT, ReverseT>;
  /**
   * Insert an element, placing it before `hint` when the order allows.
   *
   * `hint` must be an iterator of this set in `[begin(), end()]` that was not
   * erased; otherwise the call can also throw {@link OutOfRange} or a native
   * `TypeError`. A `key` with a `next` method, such as an iterator, makes the
   * call insert the range `[hint, key)` and return `undefined` instead. The
   * call takes the time of `insert(key)`, plus, in a `HashMultiSet` given a new
   * key, time linear in the number of elements from `hint` to the end of a run
   * of equivalent keys that `hint` splits. A C++ `set` takes amortized constant
   * time when the element goes just before the hint. Iterators stay valid,
   * except the bucket iterators whose element a rehash moves to another bucket,
   * and except in a flat set, where each iterator at or after the insertion
   * position keeps its index, so it refers to another element or lies at or
   * past the end.
   *
   * @param hint Position the new element is suggested to precede.
   * @param key Element to insert.
   * @returns An iterator to the inserted element, or in a unique set, to the
   * element with an equivalent key that prevented the insertion.
   * @throws {@link InvalidArgument} when the set is to insert the element
   * just before a position that belongs to another set or was erased from a
   * tree or hash set: `hint`, or in a hash multiset the end of the run of
   * equivalent keys that `hint` splits.
   */
  public insert(hint: IteratorT, key: Key): IteratorT;
  /**
   * Insert the elements of `[first, last)`.
   *
   * Inserts each element as `insert(key)` does, so a flat set takes
   * `O(M (N + M))` time for `M` elements, where C++ `flat_set` takes
   * `O(N + M log M)`. As in C++, `[first, last)` must not lie in this set: a
   * tree multiset can then loop forever, and a flat multiset can insert
   * elements other than those of the range.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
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

  /**
   * Insert an element as `insert(key)` does.
   *
   * @param key Element to insert.
   * @returns The result `insert(key)` returns.
   */
  protected abstract _Insert_by_key(
    key: Key,
  ): SetContainer.InsertRet<Key, Unique, SourceT, IteratorT, ReverseT>;
  /**
   * Insert an element as `insert(hint, key)` does.
   *
   * @param hint Position the new element is suggested to precede.
   * @param key Element to insert.
   * @returns An iterator to the inserted element, or in a unique set, to the
   * element with an equivalent key.
   */
  protected abstract _Insert_by_hint(hint: IteratorT, key: Key): IteratorT;
  /**
   * Insert the elements of `[begin, end)` as `insert(first, last)` does.
   *
   * @param begin Start of the range.
   * @param end End of the range.
   */
  protected abstract _Insert_by_range<
    InputIterator extends Readonly<IForwardIterator<Key, InputIterator>>,
  >(begin: InputIterator, end: InputIterator): void;

  /* ---------------------------------------------------------
        ERASE
    --------------------------------------------------------- */
  /**
   * Erase the elements with a key equivalent to `key`.
   *
   * Takes `O((K + 1) log N)` time in a tree set, for `K` erased elements, where
   * C++ takes `O(log N + K)`. Takes linear time in a flat set, average
   * constant, worst-case linear time in a `HashSet`, and average `O(K^2 + 1)`
   * time in a `HashMultiSet`, where C++ takes average `O(K + 1)`. Only
   * iterators to the erased elements become invalid, except in a flat set,
   * where each iterator at or after the first erased position keeps its index
   * and then refers to another element, to the end or past the end.
   *
   * @param key Key to search for.
   * @returns The number of erased elements.
   */
  public erase(key: Key): number;

  /**
   * Erase the element at `pos`.
   *
   * Erasing `end()`, or a flat set's iterator past the end, erases nothing and
   * returns `end()`, where C++ leaves it undefined. Takes `O(log N)` time in a
   * tree set, where C++ takes amortized constant time. Takes linear time in a
   * flat set, average constant, worst-case linear time in a `HashSet`, and in a
   * `HashMultiSet` average time linear in the number of elements with a key
   * equivalent to that of `pos`, where C++ takes average constant time. Only
   * iterators to the erased element become invalid, except in a flat set, where
   * each iterator at or after `pos` keeps its index and then refers to another
   * element, to the end or past the end.
   *
   * An iterator of another set is taken as a key: the call erases as
   * `erase(key)` does and returns the number of erased elements, not an
   * iterator. Under {@link less}, such an iterator compares equivalent to
   * keys unrelated to it, every number key among them, so a tree or flat set
   * then erases one of those elements, and a multiset the run of them that
   * `find()` reaches.
   *
   * @param pos Iterator to the element, or a bucket iterator of a hash set.
   * @returns An iterator to the element that followed the erased one in
   * traversal order, or `end()`.
   * @throws {@link InvalidArgument} when `pos` was already erased from a tree
   * or hash set.
   * @throws {@link OutOfRange} when a flat set gets an iterator before
   * `begin()`.
   */
  public erase(pos: IteratorT): IteratorT;

  /**
   * Erase the elements of `[first, last)`.
   *
   * `[first, last)` must be a valid range of this set. In a tree or hash set,
   * when `first` is a valid iterator to an element of this set, a `last` of
   * another set or one that precedes `first`, in a range bounded by no bucket
   * iterator, makes the call throw {@link OutOfRange} or a native `TypeError`
   * and leaves the set corrupt. A `last` of another set leaves that set corrupt
   * too.
   *
   * Takes `O(K log N)` time in a tree set, for `K` erased elements, where C++
   * takes `O(log N + K)`. Takes linear time in a flat set, average `O(K)` time
   * in a `HashSet`, and in a `HashMultiSet` average time linear in the number
   * of elements with a key equivalent to that of each erased element, so
   * `O(K^2)` for `K` elements with equivalent keys, where C++ takes average
   * `O(K)`. When `first` or `last` is a bucket iterator of a hash set, the call
   * erases one by one the elements `first` visits through `next()` before it
   * reaches `last`. Only iterators to the erased elements become invalid,
   * except in a flat set, where each iterator at or after `first` keeps its
   * index and then refers to another element, to the end or past the end.
   *
   * @param first Start of the range.
   * @param last End of the range.
   * @returns `last`, or in a flat set, the position of `first`, which now
   * holds the element `last` referred to.
   * @throws {@link InvalidArgument} when `first`, or in a flat set `last`,
   * belongs to another set; when `first` was erased from a tree or hash set;
   * when the call moves a bucket iterator whose element has left its bucket; or
   * when a range bounded by a bucket iterator reaches an end before `last`.
   * @throws {@link RangeError} when `first` follows `last` in a flat set that
   * owns both, unless `first` lies before `begin()`.
   * @throws {@link OutOfRange} when `first` of a flat set lies before
   * `begin()`, and the set owns `first` and `last`.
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

  /**
   * Erase the elements with a key equivalent to `key`, as `erase(key)` does.
   *
   * @param key Key to search for.
   * @returns The number of erased elements.
   */
  protected abstract _Erase_by_val(key: Key): number;

  /**
   * Erase the elements of `[first, last)` from the storage and the index.
   *
   * Erasing from `end()` erases nothing.
   *
   * @param first Start of the range; not a bucket iterator.
   * @param last End of the range. Defaults to the successor of `first`.
   * @returns Iterator to the element that followed the range, or `end()`.
   * @throws {@link InvalidArgument} when `first`, or in a flat set `last`,
   * belongs to another set, or when `first` was erased from a tree or hash
   * set.
   * @throws {@link RangeError} when `first` follows `last` in a flat set that
   * owns both, unless `first` lies before `begin()`.
   * @throws {@link OutOfRange} when `first` of a flat set lies before
   * `begin()`, and the set owns `first` and `last`.
   */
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
   * Exchange the elements of this set and `obj`.
   *
   * The orderings, or the hash functions, equivalence relations and maximum
   * load factors, are exchanged too. Iterators stay valid and then belong to
   * the other set.
   *
   * @param obj Set to exchange with.
   */
  public abstract swap(obj: SourceT): void;

  /**
   * Transfer the elements of `source` into this set.
   *
   * A unique set leaves in `source` each element whose key is equivalent to one
   * in this set; a multiset takes every element. A multiset must not merge
   * itself: the call then empties a hash or flat multiset and never returns in
   * a nonempty tree multiset. This set inserts each element anew and erases it
   * from `source`, so iterators to the transferred elements become invalid. C++
   * tree sets relink the nodes instead, so those iterators refer into this set.
   * C++ hash sets also relink them, but invalidate those iterators, and C++
   * flat sets have no `merge()`. A multiset costs one insertion per element of
   * `source`. A unique set costs one lookup per element of `source`, plus one
   * insertion and one erasure per transferred element.
   *
   * @param source Set whose elements are transferred.
   */
  public abstract merge(source: SourceT): void;

  /* ---------------------------------------------------------
        POST-PROCESS
    --------------------------------------------------------- */
  /**
   * Index the elements of `[first, last)`, just added to the storage.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  protected abstract _Handle_insert(first: IteratorT, last: IteratorT): void;

  /**
   * Unindex the elements of `[first, last)`, just erased from the storage.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  protected abstract _Handle_erase(first: IteratorT, last: IteratorT): void;
}

/**
 * Types of {@link SetContainer}.
 */
export namespace SetContainer {
  /**
   * Result type of `insert(key)`.
   *
   * @template Unique `true` for a pair of an iterator and whether the
   * insertion took place, `false` for an iterator.
   */
  export type InsertRet<
    Key,
    Unique extends boolean,
    Source extends SetContainer<Key, Unique, Source, IteratorT, ReverseT>,
    IteratorT extends Iterator<Key, Unique, Source, IteratorT, ReverseT>,
    ReverseT extends ReverseIterator<Key, Unique, Source, IteratorT, ReverseT>,
  > = Unique extends true ? Pair<IteratorT, boolean> : IteratorT;

  /**
   * Iterator over the elements of a set.
   *
   * @author Jeongho Nam <http://samchon.org>
   */
  export type Iterator<
    Key,
    Unique extends boolean,
    SourceT extends SetContainer<Key, Unique, SourceT, IteratorT, ReverseT>,
    IteratorT extends Iterator<Key, Unique, SourceT, IteratorT, ReverseT>,
    ReverseT extends ReverseIterator<Key, Unique, SourceT, IteratorT, ReverseT>,
  > = Readonly<IContainer.Iterator<Key, SourceT, IteratorT, ReverseT, Key>>;

  /**
   * Reverse iterator over the elements of a set.
   *
   * @author Jeongho Nam <http://samchon.org>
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
