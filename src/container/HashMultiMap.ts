//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IHashMap } from "../base/container/IHashMap";
import { MultiMap } from "../base/container/MultiMap";
import { MapElementList } from "../internal/container/associative/MapElementList";
import { ScatteredEquivalents } from "../internal/container/associative/ScatteredEquivalents";
import { _Associative_arguments } from "../internal/container/associative/_Associative_arguments";
import { _Construct_hash } from "../internal/container/associative/_Construct_hash";
import { BinaryPredicator } from "../internal/functional/BinaryPredicator";
import { Hasher } from "../internal/functional/Hasher";
import { BucketIterator } from "../internal/hash/BucketIterator";
import { MapHashBuckets } from "../internal/hash/MapHashBuckets";
import { NativeArrayIterator } from "../internal/iterator/disposable/NativeArrayIterator";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { Entry } from "../utility/Entry";
import { IPair } from "../utility/IPair";

/**
 * Hash multimap, the counterpart of C++ `std::unordered_multimap`.
 *
 * Entries are kept in a linked list and indexed by hash buckets. A new entry
 * goes last in traversal order, or before the hint of a hint overload, so
 * entries with equivalent keys can be apart, where C++ keeps them adjacent.
 * Lookup and insertion take average constant and worst-case linear time.
 * Erasing one entry takes average time linear in the number of entries with
 * an equivalent key. Unlike C++, a rehash invalidates no iterator: each stays
 * valid until its entry is erased. A bucket iterator, though, stops following
 * its bucket after a rehash. Its iterators are bidirectional, so it also
 * offers `rbegin()` and `rend()`, where C++ has forward iterators.
 *
 * The hash function must give equivalent keys equal finite hashes, and the
 * hash of a stored key must not change.
 *
 * @template T Type of the mapped values.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class HashMultiMap<Key, T>
  extends MultiMap<
    Key,
    T,
    HashMultiMap<Key, T>,
    HashMultiMap.Iterator<Key, T>,
    HashMultiMap.ReverseIterator<Key, T>
  >
  implements IHashMap<Key, T, false, HashMultiMap<Key, T>>
{
  /**
   * The element storage, as the constructor's factory creates it.
   *
   * @internal
   */
  protected declare data_: MapElementList<Key, T, false, HashMultiMap<Key, T>>;
  /**
   * Hash buckets that index the entries.
   */
  private buckets_!: MapHashBuckets<Key, T, false, HashMultiMap<Key, T>>;

  /* =========================================================
        CONSTRUCTORS & SEMI-CONSTRUCTORS
            - CONSTRUCTORS
            - ASSIGN & CLEAR
    ============================================================
        CONSTURCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty multimap.
   *
   * @param hash Hash function. Defaults to {@link tstl!hash | hash}.
   * @param equal Equivalence relation: returns `true` when the arguments are
   * equal. Defaults to {@link equal_to}.
   */
  public constructor(hash?: Hasher<Key>, equal?: BinaryPredicator<Key>);

  /**
   * Create a multimap of the entries in `items`.
   *
   * Passes the entries to `push` as call arguments, or to `assign` as a range
   * when they number more than 32,768.
   *
   * @param items Entries to insert, in order.
   * @param hash Hash function. Defaults to {@link tstl!hash | hash}.
   * @param equal Equivalence relation: returns `true` when the arguments are
   * equal. Defaults to {@link equal_to}.
   */
  public constructor(
    items: IPair<Key, T>[],
    hash?: Hasher<Key>,
    equal?: BinaryPredicator<Key>,
  );

  /**
   * Create a copy of `obj`.
   *
   * The copy takes the hash function and equivalence relation of `obj`, and
   * its entries in traversal order. Unlike C++, it does not take the maximum
   * load factor of `obj`, but starts with 1.
   *
   * @param obj Multimap to copy.
   */
  public constructor(obj: HashMultiMap<Key, T>);

  /**
   * Create a multimap of the entries in `[first, last)`.
   *
   * @param first Start of the range.
   * @param last End of the range.
   * @param hash Hash function. Defaults to {@link tstl!hash | hash}.
   * @param equal Equivalence relation: returns `true` when the arguments are
   * equal. Defaults to {@link equal_to}.
   */
  public constructor(
    first: Readonly<IForwardIterator<IPair<Key, T>>>,
    last: Readonly<IForwardIterator<IPair<Key, T>>>,
    hash?: Hasher<Key>,
    equal?: BinaryPredicator<Key>,
  );

  public constructor(
    ...args: _Associative_arguments<
      IPair<Key, T>,
      HashMultiMap<Key, T>,
      [hash?: Hasher<Key>, equal?: BinaryPredicator<Key>]
    >
  ) {
    super((thisArg) => new MapElementList(thisArg));

    const container: HashMultiMap<Key, T> = this;
    ScatteredEquivalents.register(container);
    _Construct_hash(container, HashMultiMap, args, (hash, pred) => {
      this.buckets_ = new MapHashBuckets(container, hash, pred);
    });
  }

  /* ---------------------------------------------------------
        ASSIGN & CLEAR
    --------------------------------------------------------- */
  /**
   * Erase every entry.
   *
   * Also resets the bucket count to 10.
   */
  public clear(): void {
    this.buckets_.clear();

    super.clear();
  }

  /**
   * Exchange the entries and buckets of this multimap and `obj`.
   *
   * The hash functions, equivalence relations and maximum load factors are
   * exchanged too. Iterators stay valid and then belong to the other
   * multimap.
   *
   * @param obj Multimap to exchange with.
   */
  public swap(obj: HashMultiMap<Key, T>): void {
    // SWAP CONTENTS
    [this.data_, obj.data_] = [obj.data_, this.data_];
    MapElementList._Swap_associative(this.data_, obj.data_);

    // SWAP BUCKETS
    MapHashBuckets._Swap_source(this.buckets_, obj.buckets_);
    [this.buckets_, obj.buckets_] = [obj.buckets_, this.buckets_];
  }

  /* =========================================================
        ACCESSORS
            - MEMBER
            - HASH
    ============================================================
        MEMBER
    --------------------------------------------------------- */
  /**
   * Find an entry whose key is equivalent to `key`.
   *
   * Takes average constant and worst-case linear time.
   *
   * @param key Key to search for.
   * @returns Iterator to the earliest inserted such entry, or `end()` when
   * there is none. It need not be the first in traversal order.
   */
  public find(key: Key): HashMultiMap.Iterator<Key, T> {
    return this.buckets_.find(key);
  }

  /**
   * Count the entries whose key is equivalent to `key`.
   *
   * Scans the key's bucket, taking average time linear in the count and
   * worst-case linear time.
   *
   * @param key Key to search for.
   */
  public count(key: Key): number {
    // FIND MATCHED BUCKET
    const index: number = this.bucket(key);
    const bucket: HashMultiMap.Iterator<Key, T>[] = this.buckets_.at(index);

    // ITERATE THE BUCKET
    let cnt: number = 0;
    for (const it of bucket) if (this.buckets_.key_eq()(it.first, key)) ++cnt;

    return cnt;
  }

  /**
   * Get an iterator to the first entry.
   *
   * @returns Iterator to the first entry, or `end()` when the multimap is
   * empty.
   */
  public begin(): HashMultiMap.Iterator<Key, T>;
  /**
   * @inheritDoc
   */
  public begin(index: number): HashMultiMap.Iterator<Key, T>;
  public begin(index: number | null = null): HashMultiMap.Iterator<Key, T> {
    if (index === null) return super.begin();
    else return BucketIterator.begin(this.buckets_, index, super.end());
  }

  /**
   * Get the iterator past the last entry.
   */
  public end(): HashMultiMap.Iterator<Key, T>;
  /**
   * @inheritDoc
   */
  public end(index: number): HashMultiMap.Iterator<Key, T>;
  public end(index: number | null = null): HashMultiMap.Iterator<Key, T> {
    if (index === null) return super.end();
    else return BucketIterator.end(this.buckets_, index, super.end());
  }

  /**
   * Get the reverse iterator to the last entry.
   *
   * @returns Reverse iterator to the last entry, or `rend()` when the
   * multimap is empty.
   */
  public rbegin(): HashMultiMap.ReverseIterator<Key, T>;
  /**
   * Get a reverse iterator to the last entry of bucket `index`.
   *
   * Not in C++, whose bucket iterators are forward iterators. It traverses
   * the entries before it in reverse traversal order, which include the
   * entries of other buckets. Bucket `index` must exist and hold an entry.
   *
   * @param index Index of the bucket.
   * @returns Reverse iterator whose base is `end(index)`.
   */
  public rbegin(index: number): HashMultiMap.ReverseIterator<Key, T>;
  public rbegin(
    index: number | null = null,
  ): HashMultiMap.ReverseIterator<Key, T> {
    return this.end(index!).reverse();
  }

  /**
   * Get the reverse past-the-end iterator, whose base is `begin()`.
   */
  public rend(): HashMultiMap.ReverseIterator<Key, T>;
  /**
   * Get the reverse iterator before the first entry of bucket `index`.
   *
   * Not in C++, whose bucket iterators are forward iterators. Bucket `index`
   * must exist and hold an entry.
   *
   * @param index Index of the bucket.
   * @returns Reverse iterator whose base is `begin(index)`.
   */
  public rend(index: number): HashMultiMap.ReverseIterator<Key, T>;
  public rend(
    index: number | null = null,
  ): HashMultiMap.ReverseIterator<Key, T> {
    return this.begin(index!).reverse();
  }

  /* ---------------------------------------------------------
        HASH
    --------------------------------------------------------- */
  /**
   * @inheritDoc
   */
  public bucket_count(): number {
    return this.buckets_.length();
  }

  /**
   * Count the entries in bucket `index`.
   *
   * Bucket `index` must exist.
   *
   * @param index Index of the bucket.
   */
  public bucket_size(index: number): number {
    return this.buckets_.at(index).length;
  }

  /**
   * @inheritDoc
   */
  public load_factor(): number {
    return this.buckets_.load_factor();
  }

  /**
   * @inheritDoc
   */
  public hash_function(): Hasher<Key> {
    return this.buckets_.hash_function();
  }

  /**
   * @inheritDoc
   */
  public key_eq(): BinaryPredicator<Key> {
    return this.buckets_.key_eq();
  }

  /**
   * @inheritDoc
   */
  public bucket(key: Key): number {
    return this.buckets_.index(key);
  }

  /**
   * @inheritDoc
   */
  public max_load_factor(): number;
  /**
   * @inheritDoc
   */
  public max_load_factor(z: number): void;
  public max_load_factor(z: number | null = null): number | undefined {
    if (z === null) return this.buckets_.max_load_factor();
    this.buckets_.max_load_factor(z);
    return undefined;
  }

  /**
   * @inheritDoc
   */
  public reserve(n: number): void {
    this.buckets_.reserve(n);
  }

  /**
   * Rebuild the buckets with at least `n` buckets.
   *
   * Does nothing when `n` does not exceed `bucket_count()`, where C++ can
   * reduce the bucket count. Otherwise the new bucket count is the larger of
   * `ceil(n)` and `ceil(size() / max_load_factor())`. Unlike C++, it
   * invalidates no iterator, but bucket iterators stop following their bucket.
   * Takes average time linear in `size()` plus the old and new bucket counts.
   *
   * @param n Minimum number of buckets.
   */
  public rehash(n: number): void {
    if (n <= this.bucket_count()) return;

    this.buckets_.rehash(n);
  }

  /**
   * Test whether two keys are equivalent under `key_eq()`.
   *
   * @param x First key.
   * @param y Second key.
   */
  protected _Key_eq(x: Key, y: Key): boolean {
    return this.key_eq()(x, y);
  }

  /* =========================================================
        ELEMENTS I/O
            - INSERT
            - POST-PROCESS
    ============================================================
        INSERT
    --------------------------------------------------------- */
  /**
   * Insert an entry made of `key` and `val`.
   *
   * The entry goes last in traversal order. Takes average constant and
   * worst-case linear time.
   *
   * @param key Key of the new entry.
   * @param val Mapped value of the new entry.
   * @returns Iterator to the new entry.
   */
  public emplace(key: Key, val: T): HashMultiMap.Iterator<Key, T> {
    // INSERT
    const it: HashMultiMap.Iterator<Key, T> = this.data_.insert(
      this.data_.end(),
      new Entry(key, val),
    );

    this._Handle_insert(it, it.next()); // POST-PROCESS
    return it;
  }

  /**
   * Insert an entry made of `key` and `val` before `hint`.
   *
   * The entry goes before `hint` in traversal order, or before the entry of
   * `hint` when it is a bucket iterator. The end of a bucket stands for
   * `end()`. Takes the time of `emplace()`.
   *
   * @param hint Position to insert before.
   * @param key Key of the new entry.
   * @param val Mapped value of the new entry.
   * @returns Iterator to the new entry.
   * @throws {@link InvalidArgument} when `hint` belongs to another multimap or
   * was erased.
   */
  public emplace_hint(
    hint: HashMultiMap.Iterator<Key, T>,
    key: Key,
    val: T,
  ): HashMultiMap.Iterator<Key, T> {
    // INSERT
    const it: HashMultiMap.Iterator<Key, T> = this.data_.insert(
      BucketIterator.base(hint),
      new Entry(key, val),
    );

    // POST-PROCESS
    this._Handle_insert(it, it.next());

    return it;
  }

  /**
   * Append the entries in `[first, last)` to the traversal order.
   *
   * Copies and links all the entries first. Then, when the size exceeds
   * `bucket_count() * max_load_factor()`, it calls `reserve()` with the
   * larger of the size and twice that product, before adding the entries to
   * the buckets. When the hash function throws during that call, the new
   * entries are erased and the exception propagates.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  protected _Insert_by_range<
    InputIterator extends Readonly<
      IForwardIterator<IPair<Key, T>, InputIterator>
    >,
  >(first: InputIterator, last: InputIterator): void {
    //--------
    // INSERTIONS
    //--------
    // PRELIMINARIES
    const entries: Array<Entry<Key, T>> = [];
    for (let it: InputIterator = first; !it.equals(last); it = it.next())
      entries.push(new Entry(it.value.first, it.value.second));

    // INSERT ELEMENTS
    const my_first: HashMultiMap.Iterator<Key, T> = this.data_.insert(
      this.data_.end(),
      new NativeArrayIterator(entries, 0),
      new NativeArrayIterator(entries, entries.length),
    );

    //--------
    // HASHING INSERTED ITEMS
    //--------
    // IF NEEDED, HASH_BUCKET TO HAVE SUITABLE SIZE
    try {
      if (this.size() > this.buckets_.capacity())
        this.reserve(Math.max(this.size(), this.buckets_.capacity() * 2));
    } catch (error) {
      // NO BUCKET HOLDS THE NEW ELEMENTS YET, SO NO LOOKUP WOULD FIND THEM
      this.data_.erase(my_first, this.data_.end());
      throw error;
    }

    // POST-PROCESS
    this._Handle_insert(my_first, this.end());
  }

  /* ---------------------------------------------------------
        POST-PROCESS
    --------------------------------------------------------- */
  /**
   * Add the entries in `[first, last)` to the buckets.
   *
   * When hashing throws, the entries not yet added are erased from the
   * storage before the exception propagates.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  protected _Handle_insert(
    first: HashMultiMap.Iterator<Key, T>,
    last: HashMultiMap.Iterator<Key, T>,
  ): void {
    try {
      for (; !first.equals(last); first = first.next())
        this.buckets_.insert(first);
    } catch (error) {
      // Unindexed elements from this point onward still reside in the list.
      this.data_.erase(first, last);
      throw error;
    }
  }

  /**
   * Remove the entries in `[first, last)` from the buckets.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  protected _Handle_erase(
    first: HashMultiMap.Iterator<Key, T>,
    last: HashMultiMap.Iterator<Key, T>,
  ): void {
    const erased: Array<HashMultiMap.Iterator<Key, T>> = [];
    for (; !first.equals(last); first = first.next()) erased.push(first);
    this.buckets_.erase(erased);
  }
}

/**
 * Iterator types for HashMultiMap.
 */
export namespace HashMultiMap {
  //----
  // PASCAL NOTATION
  //----
  // HEAD
  /**
   * Iterator over the entries of a `HashMultiMap`.
   */
  export type Iterator<Key, T> = MapElementList.Iterator<
    Key,
    T,
    false,
    HashMultiMap<Key, T>
  >;

  /**
   * Reverse iterator over the entries of a `HashMultiMap`.
   */
  export type ReverseIterator<Key, T> = MapElementList.ReverseIterator<
    Key,
    T,
    false,
    HashMultiMap<Key, T>
  >;

  // BODY
  /**
   * Class of the iterators of a `HashMultiMap`.
   */
  export const Iterator: typeof MapElementList.Iterator =
    MapElementList.Iterator;
  /**
   * Class of the reverse iterators of a `HashMultiMap`.
   */
  export const ReverseIterator: typeof MapElementList.ReverseIterator =
    MapElementList.ReverseIterator;
}
