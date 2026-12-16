//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IHashMap } from "../base/container/IHashMap";
import { MultiMap } from "../base/container/MultiMap";
import { MapElementList } from "../internal/container/associative/MapElementList";
import { _Associative_arguments } from "../internal/container/associative/_Associative_arguments";
import { _Construct_hash } from "../internal/container/associative/_Construct_hash";
import { BinaryPredicator } from "../internal/functional/BinaryPredicator";
import { Hasher } from "../internal/functional/Hasher";
import { BucketIterator } from "../internal/hash/BucketIterator";
import { MapHashBuckets } from "../internal/hash/MapHashBuckets";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { Entry } from "../utility/Entry";
import { IPair } from "../utility/IPair";

/**
 * Hash multimap, the counterpart of C++ `std::unordered_multimap`.
 *
 * Entries are kept in a linked list and indexed by hash buckets. Entries with
 * equivalent keys are adjacent in traversal order: a new entry goes after the
 * last entry with an equivalent key, and an entry with a new key goes last,
 * or before the hint of a hint overload unless that would split a run of
 * equivalent keys, and then after that run. C++ leaves the order
 * unspecified. Lookup takes average constant and worst-case linear time.
 * Insertion and erasure of one entry take average time linear in the number
 * of entries with an equivalent key, where C++ takes average constant time,
 * and a hint that splits a run of equivalent keys adds time linear in the
 * rest of that run. Unlike C++, a rehash invalidates no iterator except bucket
 * iterators, so any other iterator stays valid until its entry is erased.
 * Its iterators are bidirectional, so it also offers `rbegin()` and `rend()`,
 * where C++ has forward iterators.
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
   * Passes the entries to `push` as call arguments, so it throws a native
   * `RangeError` when they outnumber the engine's limit on call arguments.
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
   * @returns Iterator to the first such entry in traversal order, or `end()`
   * when there is none.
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
    else return BucketIterator.create(this.buckets_, index, super.end(), false);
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
    else return BucketIterator.create(this.buckets_, index, super.end(), true);
  }

  /**
   * Get the reverse iterator to the last entry.
   *
   * @returns Reverse iterator to the last entry, or `rend()` when the
   * multimap is empty.
   */
  public rbegin(): HashMultiMap.ReverseIterator<Key, T>;
  /**
   * Get a reverse bucket iterator to the last entry of bucket `index`.
   *
   * Not in C++, whose bucket iterators are forward iterators. It traverses
   * the bucket backward, over the bucket iterators that `begin(index)`
   * describes.
   *
   * @param index Index of the bucket.
   * @returns Reverse iterator whose base is `end(index)`.
   * @throws {@link OutOfRange} when `index` is not an integer in
   * `[0, bucket_count())`.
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
   * Get the reverse bucket iterator before the first entry of bucket `index`.
   *
   * Not in C++, whose bucket iterators are forward iterators.
   *
   * @param index Index of the bucket.
   * @returns Reverse iterator whose base is `begin(index)`.
   * @throws {@link OutOfRange} when `index` is not an integer in
   * `[0, bucket_count())`.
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
   * C++ leaves an index out of range undefined.
   *
   * @param index Index of the bucket.
   * @throws {@link OutOfRange} when `index` is not an integer in
   * `[0, bucket_count())`.
   */
  public bucket_size(index: number): number {
    return BucketIterator.bucket(this.buckets_, index, this, "bucket_size")
      .length;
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
   * @inheritDoc
   */
  public rehash(n: number): void {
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
   * The entry goes after the last entry with an equivalent key, or last in
   * traversal order when the key is new. Takes worst-case linear time, and
   * average time linear in the number of entries with an equivalent key, where
   * C++ takes average constant time.
   *
   * @param key Key of the new entry.
   * @param val Mapped value of the new entry.
   * @returns Iterator to the new entry.
   */
  public emplace(key: Key, val: T): HashMultiMap.Iterator<Key, T> {
    return this.emplace_hint(this.end(), key, val);
  }

  /**
   * Insert an entry made of `key` and `val`, suggesting `hint` as its place.
   *
   * When the key is present, the entry goes after the last entry with an
   * equivalent key, and `hint` is ignored. An entry with a new key goes
   * before `hint` in traversal order. When `hint` and its predecessor have
   * equivalent keys, it goes after their run of equivalent entries instead.
   * `hint` must be an iterator of this multimap that was not erased; otherwise,
   * when the key is new, the call can also throw {@link OutOfRange}. Takes the
   * time of `emplace()`, plus, for a new key, time linear in the number of
   * entries from `hint` to the end of a run of equivalent keys that `hint`
   * splits.
   *
   * @param hint Position the new entry is suggested to precede.
   * @param key Key of the new entry.
   * @param val Mapped value of the new entry.
   * @returns Iterator to the new entry.
   * @throws {@link InvalidArgument} when the key is new and the position the
   * entry is to precede, `hint` or the end of the run of equivalent keys that
   * `hint` splits, belongs to another multimap or was erased.
   */
  public emplace_hint(
    hint: HashMultiMap.Iterator<Key, T>,
    key: Key,
    val: T,
  ): HashMultiMap.Iterator<Key, T> {
    // INSERT
    const it: HashMultiMap.Iterator<Key, T> = this.data_.insert(
      this._Group_end(BucketIterator.base(hint), key),
      new Entry(key, val),
    );

    // POST-PROCESS
    this._Handle_insert(it, it.next());

    return it;
  }

  /**
   * Insert the entries in `[first, last)` with `emplace()`.
   *
   * Copies the range first and reserves buckets for all its entries before
   * inserting them.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  protected _Insert_by_range<
    InputIterator extends Readonly<
      IForwardIterator<IPair<Key, T>, InputIterator>
    >,
  >(first: InputIterator, last: InputIterator): void {
    // COPY THE INPUT FIRST, SO THE BUCKETS GROW ONCE
    const entries: Array<Entry<Key, T>> = [];
    for (let it: InputIterator = first; !it.equals(last); it = it.next())
      entries.push(new Entry(it.value.first, it.value.second));

    this.reserve(this.size() + entries.length);
    for (const entry of entries) this.emplace(entry.first, entry.second);
  }

  /**
   * Find where to insert an entry so that equivalent keys stay adjacent.
   *
   * A key already stored goes after the last equivalent one. A new key goes
   * before `hint`, or when `hint` and its predecessor have equivalent keys,
   * after their run.
   *
   * @param hint Position before which to insert a new key.
   * @param key Key of the element to insert.
   * @returns The position to insert before.
   */
  private _Group_end(
    hint: HashMultiMap.Iterator<Key, T>,
    key: Key,
  ): HashMultiMap.Iterator<Key, T> {
    let it: HashMultiMap.Iterator<Key, T> = this.find(key);
    let run: Key = key;
    if (it.equals(this.end())) {
      // A NEW KEY MAY GO TO THE HINT, BUT NEVER INSIDE ANOTHER RUN
      if (hint.equals(this.begin()) || hint.equals(this.end())) return hint;
      it = hint;
      run = hint.prev().first;
    }
    while (!it.equals(this.end()) && this._Key_eq(it.first, run))
      it = it.next();
    return it;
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
    for (; !first.equals(last); first = first.next())
      this.buckets_.erase(first);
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
