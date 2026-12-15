//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IHashMap } from "../base/container/IHashMap";
import { UniqueMap } from "../base/container/UniqueMap";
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
import { Pair } from "../utility/Pair";

/**
 * Hash map with unique keys, the counterpart of C++ `std::unordered_map`.
 *
 * Entries are kept in a linked list and indexed by hash buckets. Insertion
 * without a hint appends the new entry to the traversal order; insertion
 * with a hint places it before the hint. Lookup, insertion and erasure of
 * one entry take average constant and worst-case linear time. Unlike C++, a
 * rehash invalidates no iterator except bucket iterators, so any other
 * iterator stays valid until its entry is erased.
 *
 * The hash function must give equivalent keys equal finite hashes, and the
 * hash of a stored key must not change.
 *
 * @template T Type of the mapped values.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class HashMap<Key, T>
  extends UniqueMap<
    Key,
    T,
    HashMap<Key, T>,
    HashMap.Iterator<Key, T>,
    HashMap.ReverseIterator<Key, T>
  >
  implements IHashMap<Key, T, true, HashMap<Key, T>>
{
  /**
   * The element storage, as the constructor's factory creates it.
   *
   * @internal
   */
  protected declare data_: MapElementList<Key, T, true, HashMap<Key, T>>;
  /**
   * Hash buckets that index the entries.
   */
  private buckets_!: MapHashBuckets<Key, T, true, HashMap<Key, T>>;

  /* =========================================================
        CONSTRUCTORS & SEMI-CONSTRUCTORS
            - CONSTRUCTORS
            - ASSIGN & CLEAR
    ============================================================
        CONSTURCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty map.
   *
   * @param hash Hash function. Defaults to {@link tstl!hash | hash}.
   * @param equal Equivalence relation: returns `true` when the arguments are
   * equal. Defaults to {@link equal_to}.
   */
  public constructor(hash?: Hasher<Key>, equal?: BinaryPredicator<Key>);

  /**
   * Create a map of the entries in `items`.
   *
   * Inserts the entries in order, skipping an entry whose key appeared
   * earlier.
   *
   * @param items Entries to insert.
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
   * @param obj Map to copy.
   */
  public constructor(obj: HashMap<Key, T>);

  /**
   * Create a map of the entries in `[first, last)`.
   *
   * Inserts the entries in order, skipping an entry whose key appeared
   * earlier.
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
      HashMap<Key, T>,
      [hash?: Hasher<Key>, equal?: BinaryPredicator<Key>]
    >
  ) {
    super((thisArg) => new MapElementList(thisArg));

    const container: HashMap<Key, T> = this;
    _Construct_hash(container, HashMap, args, (hash, pred) => {
      this.buckets_ = new MapHashBuckets(container, hash, pred);
    });
  }

  /* ---------------------------------------------------------
        ASSIGN & CLEAR
    --------------------------------------------------------- */
  /**
   * Erase all entries.
   *
   * Also resets the bucket count to 10.
   */
  public clear(): void {
    this.buckets_.clear();

    super.clear();
  }

  /**
   * Exchange the entries and bucket tables of this map and `obj`.
   *
   * The hash functions, equivalence relations and maximum load factors are
   * exchanged too. Iterators stay valid and then belong to the other map.
   *
   * @param obj Map to exchange with.
   */
  public swap(obj: HashMap<Key, T>): void {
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
   * Find the entry whose key is equivalent to `key`.
   *
   * Takes average constant and worst-case linear time.
   *
   * @param key Key to search for.
   * @returns Iterator to the entry, or `end()` when no key is equivalent.
   */
  public find(key: Key): HashMap.Iterator<Key, T> {
    return this.buckets_.find(key);
  }

  /**
   * Get an iterator to the first entry.
   *
   * @returns Iterator to the first entry, or `end()` when the map is empty.
   */
  public begin(): HashMap.Iterator<Key, T>;
  /**
   * Get a bucket iterator to the first entry of bucket `index`.
   *
   * Where C++ returns a separate `local_iterator`, TSTL returns an iterator
   * of the map's own type. It reads its entry as an ordinary iterator does,
   * but `next()` and `prev()` move within the bucket, whose end lies before
   * its first entry and after its last. Its `equals()` compares the entries
   * pointed to, so the end of a bucket equals `end()`; an ordinary
   * iterator's `equals()` returns `false` for a bucket iterator. Once its
   * entry leaves the bucket by erasure or rehash, its `next()` and `prev()`
   * throw {@link InvalidArgument}. Once a rehash or `clear()` leaves no
   * bucket at `index`, they throw a native `TypeError` instead, as do those
   * of `end(index)`.
   *
   * @param index Bucket index in `[0, bucket_count())`.
   * @returns Bucket iterator to the first entry of the bucket, or to the end
   * of the bucket when it is empty.
   * @throws {@link OutOfRange} when `index` is not an integer in
   * `[0, bucket_count())`.
   */
  public begin(index: number): HashMap.Iterator<Key, T>;
  public begin(index: number | null = null): HashMap.Iterator<Key, T> {
    if (index === null) return super.begin();
    else return BucketIterator.create(this.buckets_, index, super.end(), false);
  }

  /**
   * Get the iterator past the last entry.
   */
  public end(): HashMap.Iterator<Key, T>;
  /**
   * Get the bucket iterator past the last entry of bucket `index`.
   *
   * `[begin(index), end(index))` traverses the entries of the bucket. The end
   * of a bucket reads as `end()` does.
   *
   * @param index Bucket index in `[0, bucket_count())`.
   * @throws {@link OutOfRange} when `index` is not an integer in
   * `[0, bucket_count())`.
   */
  public end(index: number): HashMap.Iterator<Key, T>;
  public end(index: number | null = null): HashMap.Iterator<Key, T> {
    if (index === null) return super.end();
    else return BucketIterator.create(this.buckets_, index, super.end(), true);
  }

  /**
   * Get a reverse iterator to the last entry.
   *
   * @returns Reverse iterator to the last entry, or `rend()` when the map is
   * empty.
   */
  public rbegin(): HashMap.ReverseIterator<Key, T>;
  /**
   * Get a reverse bucket iterator to the last entry of bucket `index`.
   *
   * It traverses the bucket backward, over the bucket iterators that
   * `begin(index)` describes.
   *
   * @param index Bucket index in `[0, bucket_count())`.
   * @returns Reverse iterator over `end(index)`.
   * @throws {@link OutOfRange} when `index` is not an integer in
   * `[0, bucket_count())`.
   */
  public rbegin(index: number): HashMap.ReverseIterator<Key, T>;
  public rbegin(index: number | null = null): HashMap.ReverseIterator<Key, T> {
    return this.end(index!).reverse();
  }

  /**
   * Get the reverse iterator before the first entry.
   */
  public rend(): HashMap.ReverseIterator<Key, T>;
  /**
   * Get the reverse bucket iterator before the first entry of bucket `index`.
   *
   * @param index Bucket index in `[0, bucket_count())`.
   * @returns Reverse iterator over `begin(index)`.
   * @throws {@link OutOfRange} when `index` is not an integer in
   * `[0, bucket_count())`.
   */
  public rend(index: number): HashMap.ReverseIterator<Key, T>;
  public rend(index: number | null = null): HashMap.ReverseIterator<Key, T> {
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
   * @param index Bucket index in `[0, bucket_count())`.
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
   * Get the maximum load factor.
   *
   * An insertion that would exceed it grows the bucket table. Defaults to 1.
   */
  public max_load_factor(): number;
  /**
   * Set the maximum load factor.
   *
   * Rehashes nothing now; the next insertion that would exceed `z` grows the
   * bucket table.
   *
   * @param z New maximum load factor, a positive number.
   */
  public max_load_factor(z: number): void;
  public max_load_factor(z: number | null = null): number | undefined {
    if (z === null) return this.buckets_.max_load_factor();
    this.buckets_.max_load_factor(z);
    return undefined;
  }

  /**
   * Rehash so that `n` entries fit within the maximum load factor.
   *
   * Does nothing when they already fit. Otherwise rehashes to
   * `ceil(n / max_load_factor())` buckets, or more as `rehash()` requires.
   * Unlike C++, the rehash invalidates no iterator except bucket iterators.
   * Takes average time linear in `size()` plus the new bucket count when it
   * rehashes.
   *
   * @param n Number of entries to fit.
   */
  public reserve(n: number): void {
    this.buckets_.reserve(n);
  }

  /**
   * Rebuild the bucket table with at least `n` buckets.
   *
   * The new bucket count is the largest of `n`,
   * `ceil(size() / max_load_factor())` and 10, so the table may shrink.
   * Unlike C++, it invalidates no iterator except bucket iterators. Takes
   * average time linear in `size()` plus the new bucket count.
   *
   * @param n Requested number of buckets.
   */
  public rehash(n: number): void {
    this.buckets_.rehash(n);
  }

  /* =========================================================
        ELEMENTS I/O
            - INSERT
            - POST-PROCESS
    ============================================================
        INSERT
    --------------------------------------------------------- */
  /**
   * Append an entry made of `key` and `val` unless the key is present.
   *
   * The new entry goes last in traversal order. Takes average constant and
   * worst-case linear time.
   *
   * @param key Key of the new entry.
   * @param val Mapped value of the new entry.
   * @returns {@link Pair} of the iterator to the entry with an equivalent key
   * and `true` when the entry was inserted, or `false` when one existed.
   */
  public emplace(key: Key, val: T): Pair<HashMap.Iterator<Key, T>, boolean> {
    // TEST WHETHER EXIST
    let it: HashMap.Iterator<Key, T> = this.find(key);
    if (!it.equals(this.end())) return new Pair(it, false);

    // INSERT
    this.data_.push(new Entry(key, val));
    it = it.prev();

    // POST-PROCESS
    this._Handle_insert(it, it.next());

    return new Pair(it, true);
  }

  /**
   * Insert an entry of `key` and `val` before `hint` unless the key exists.
   *
   * The new entry goes before `hint` in traversal order. `hint` must be an
   * iterator of this map that was not erased. Takes average constant and
   * worst-case linear time.
   *
   * @param hint Position the new entry is to precede.
   * @param key Key of the new entry.
   * @param val Mapped value of the new entry.
   * @returns Iterator to the new entry, or to the entry with an equivalent
   * key.
   * @throws {@link InvalidArgument} when the key is absent and `hint` belongs
   * to another map or was erased.
   */
  public emplace_hint(
    hint: HashMap.Iterator<Key, T>,
    key: Key,
    val: T,
  ): HashMap.Iterator<Key, T> {
    // FIND DUPLICATED KEY
    let it: HashMap.Iterator<Key, T> = this.find(key);
    if (it.equals(this.end())) {
      // INSERT
      it = this.data_.insert(BucketIterator.base(hint), new Entry(key, val));

      // POST-PROCESS
      this._Handle_insert(it, it.next());
    }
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
    first: HashMap.Iterator<Key, T>,
    last: HashMap.Iterator<Key, T>,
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
    first: HashMap.Iterator<Key, T>,
    last: HashMap.Iterator<Key, T>,
  ): void {
    for (; !first.equals(last); first = first.next())
      this.buckets_.erase(first);
  }
}

/**
 * Iterator types for HashMap.
 */
export namespace HashMap {
  // HEAD
  /**
   * Iterator over the entries of a `HashMap`.
   */
  export type Iterator<Key, T> = MapElementList.Iterator<
    Key,
    T,
    true,
    HashMap<Key, T>
  >;

  /**
   * Reverse iterator over the entries of a `HashMap`.
   */
  export type ReverseIterator<Key, T> = MapElementList.ReverseIterator<
    Key,
    T,
    true,
    HashMap<Key, T>
  >;

  // BODY
  /**
   * Class of the iterators of a `HashMap`.
   */
  export const Iterator: typeof MapElementList.Iterator =
    MapElementList.Iterator;
  /**
   * Class of the reverse iterators of a `HashMap`.
   */
  export const ReverseIterator: typeof MapElementList.ReverseIterator =
    MapElementList.ReverseIterator;
}
