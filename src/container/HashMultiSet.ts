//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IHashSet } from "../base/container/IHashSet";
import { MultiSet } from "../base/container/MultiSet";
import { SetElementList } from "../internal/container/associative/SetElementList";
import { _Associative_arguments } from "../internal/container/associative/_Associative_arguments";
import { _Construct_hash } from "../internal/container/associative/_Construct_hash";
import { BinaryPredicator } from "../internal/functional/BinaryPredicator";
import { Hasher } from "../internal/functional/Hasher";
import { BucketIterator } from "../internal/hash/BucketIterator";
import { SetHashBuckets } from "../internal/hash/SetHashBuckets";
import { IForwardIterator } from "../iterator/IForwardIterator";

/**
 * Hash multiset, the counterpart of C++ `std::unordered_multiset`.
 *
 * Elements are kept in a linked list and indexed by hash buckets. Elements
 * with equivalent keys are adjacent in traversal order: a new element goes
 * after the last element with an equivalent key, and an element with a new
 * key goes last, or before the hint of a hint overload unless that would
 * split a run of equivalent keys, and then after that run. C++ leaves the
 * order unspecified. Lookup takes average constant and worst-case linear
 * time. Insertion and erasure of one element take average time linear in
 * the number of elements with an equivalent key, where C++ takes average
 * constant time, and a hint that splits a run of equivalent keys adds time
 * linear in the rest of that run. Unlike C++, a rehash invalidates no
 * iterator except bucket iterators, so any other iterator stays valid until
 * its element is erased. Its iterators are bidirectional, so it also offers
 * `rbegin()` and `rend()`, where C++ has forward iterators.
 *
 * The hash function must give equivalent keys equal finite hashes, and the
 * hash of a stored key must not change.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class HashMultiSet<Key>
  extends MultiSet<
    Key,
    HashMultiSet<Key>,
    HashMultiSet.Iterator<Key>,
    HashMultiSet.ReverseIterator<Key>
  >
  implements IHashSet<Key, false, HashMultiSet<Key>>
{
  /**
   * Element storage, a doubly linked list in traversal order.
   *
   * @internal
   */
  protected declare data_: SetElementList<Key, false, HashMultiSet<Key>>;
  /**
   * Buckets that index the elements by key hash.
   */
  private buckets_!: SetHashBuckets<Key, false, HashMultiSet<Key>>;

  /* =========================================================
        CONSTRUCTORS & SEMI-CONSTRUCTORS
            - CONSTRUCTORS
            - ASSIGN & CLEAR
    ============================================================
        CONSTURCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty multiset.
   *
   * @param hash Hash function. Defaults to {@link tstl!hash | hash}.
   * @param equal Equivalence relation: returns `true` when the arguments are
   * equal. Defaults to {@link equal_to}.
   */
  public constructor(hash?: Hasher<Key>, equal?: BinaryPredicator<Key>);

  /**
   * Create a multiset from the elements of an array.
   *
   * Passes the elements to `push` as call arguments, so it throws a native
   * `RangeError` when they outnumber the engine's limit on call arguments.
   *
   * @param items Elements to insert.
   * @param hash Hash function. Defaults to {@link tstl!hash | hash}.
   * @param equal Equivalence relation: returns `true` when the arguments are
   * equal. Defaults to {@link equal_to}.
   */
  public constructor(
    items: Key[],
    hash?: Hasher<Key>,
    equal?: BinaryPredicator<Key>,
  );

  /**
   * Create a copy of `obj`.
   *
   * The copy takes the hash function and equivalence relation of `obj`, and
   * its elements in traversal order. Unlike C++, it does not take the maximum
   * load factor of `obj`, but starts with 1.
   *
   * @param obj Multiset to copy.
   */
  public constructor(obj: HashMultiSet<Key>);

  /**
   * Create a multiset from the elements of `[first, last)`.
   *
   * @param first Start of the range.
   * @param last End of the range.
   * @param hash Hash function. Defaults to {@link tstl!hash | hash}.
   * @param equal Equivalence relation: returns `true` when the arguments are
   * equal. Defaults to {@link equal_to}.
   */
  public constructor(
    first: Readonly<IForwardIterator<Key>>,
    last: Readonly<IForwardIterator<Key>>,
    hash?: Hasher<Key>,
    equal?: BinaryPredicator<Key>,
  );

  public constructor(
    ...args: _Associative_arguments<
      Key,
      HashMultiSet<Key>,
      [hash?: Hasher<Key>, equal?: BinaryPredicator<Key>]
    >
  ) {
    super((thisArg) => new SetElementList(thisArg));

    const container: HashMultiSet<Key> = this;
    _Construct_hash(container, HashMultiSet, args, (hash, pred) => {
      this.buckets_ = new SetHashBuckets(container, hash, pred);
    });
  }

  /* ---------------------------------------------------------
        ASSIGN & CLEAR
    --------------------------------------------------------- */
  /**
   * Erase every element.
   *
   * Also resets the bucket count to 10.
   */
  public clear(): void {
    this.buckets_.clear();

    super.clear();
  }

  /**
   * Exchange the elements and buckets of this multiset and `obj`.
   *
   * The hash functions, equivalence relations and maximum load factors are
   * exchanged too. Iterators stay valid and then belong to the other multiset.
   *
   * @param obj Multiset to exchange with.
   */
  public swap(obj: HashMultiSet<Key>): void {
    // SWAP CONTENTS
    [this.data_, obj.data_] = [obj.data_, this.data_];
    SetElementList._Swap_associative(this.data_, obj.data_);

    // SWAP BUCKETS
    SetHashBuckets._Swap_source(this.buckets_, obj.buckets_);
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
   * Find the first element with a key equivalent to `key`.
   *
   * Takes average constant and worst-case linear time.
   *
   * @param key Key to search for.
   * @returns An iterator to the first such element in traversal order, or
   * `end()` when there is none.
   */
  public find(key: Key): HashMultiSet.Iterator<Key> {
    return this.buckets_.find(key);
  }

  /**
   * Count the elements with a key equivalent to `key`.
   *
   * Scans the key's bucket, taking average time linear in the count and
   * worst-case linear time.
   *
   * @param key Key to search for.
   */
  public count(key: Key): number {
    // FIND MATCHED BUCKET
    const index: number = this.bucket(key);
    const bucket: HashMultiSet.Iterator<Key>[] = this.buckets_.at(index);

    // ITERATE THE BUCKET
    let cnt: number = 0;
    for (const it of bucket) if (this.buckets_.key_eq()(it.value, key)) ++cnt;

    return cnt;
  }

  /**
   * @inheritDoc
   */
  public begin(): HashMultiSet.Iterator<Key>;
  /**
   * @inheritDoc
   */
  public begin(index: number): HashMultiSet.Iterator<Key>;
  public begin(index: number | null = null): HashMultiSet.Iterator<Key> {
    if (index === null) return super.begin();
    else return BucketIterator.create(this.buckets_, index, super.end(), false);
  }

  /**
   * @inheritDoc
   */
  public end(): HashMultiSet.Iterator<Key>;
  /**
   * @inheritDoc
   */
  public end(index: number): HashMultiSet.Iterator<Key>;
  public end(index: number | null = null): HashMultiSet.Iterator<Key> {
    if (index === null) return super.end();
    else return BucketIterator.create(this.buckets_, index, super.end(), true);
  }

  /**
   * @inheritDoc
   */
  public rbegin(): HashMultiSet.ReverseIterator<Key>;
  /**
   * Get a reverse bucket iterator to the last element of bucket `index`.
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
  public rbegin(index: number): HashMultiSet.ReverseIterator<Key>;
  public rbegin(
    index: number | null = null,
  ): HashMultiSet.ReverseIterator<Key> {
    return this.end(index!).reverse();
  }

  /**
   * @inheritDoc
   */
  public rend(): HashMultiSet.ReverseIterator<Key>;
  /**
   * Get the reverse bucket iterator before the first element of bucket `index`.
   *
   * Not in C++, whose bucket iterators are forward iterators.
   *
   * @param index Index of the bucket.
   * @returns Reverse iterator whose base is `begin(index)`.
   * @throws {@link OutOfRange} when `index` is not an integer in
   * `[0, bucket_count())`.
   */
  public rend(index: number): HashMultiSet.ReverseIterator<Key>;
  public rend(index: number | null = null): HashMultiSet.ReverseIterator<Key> {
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
   * Count the elements in bucket `n`.
   *
   * C++ leaves an index out of range undefined.
   *
   * @param n Index of the bucket.
   * @throws {@link OutOfRange} when `n` is not an integer in
   * `[0, bucket_count())`.
   */
  public bucket_size(n: number): number {
    return BucketIterator.bucket(this.buckets_, n, this, "bucket_size").length;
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
   * Insert an element after the elements with equivalent keys, or append it.
   *
   * @param key Element to insert.
   * @returns An iterator to the inserted element.
   */
  protected _Insert_by_key(key: Key): HashMultiSet.Iterator<Key> {
    return this._Insert_by_hint(this.end(), key);
  }

  /**
   * Insert an element at the position `_Group_end` finds from `hint`.
   *
   * @param hint Position before which to insert a new key.
   * @param key Element to insert.
   * @returns An iterator to the inserted element.
   */
  protected _Insert_by_hint(
    hint: HashMultiSet.Iterator<Key>,
    key: Key,
  ): HashMultiSet.Iterator<Key> {
    // INSERT
    const it: HashMultiSet.Iterator<Key> = this.data_.insert(
      this._Group_end(BucketIterator.base(hint), key),
      key,
    );

    // POST-PROCESS
    this._Handle_insert(it, it.next());

    return it;
  }

  /**
   * Insert the elements of `[first, last)` with `_Insert_by_key()`.
   *
   * Copies the range first and reserves buckets for all its elements before
   * inserting them.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  protected _Insert_by_range<
    InputIterator extends Readonly<IForwardIterator<Key, InputIterator>>,
  >(first: InputIterator, last: InputIterator): void {
    // COPY THE INPUT FIRST, SO THE BUCKETS GROW ONCE
    const keys: Key[] = [];
    for (let it: InputIterator = first; !it.equals(last); it = it.next())
      keys.push(it.value);

    this.reserve(this.size() + keys.length);
    for (const key of keys) this._Insert_by_key(key);
  }

  /**
   * Find where to insert an element so that equivalent keys stay adjacent.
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
    hint: HashMultiSet.Iterator<Key>,
    key: Key,
  ): HashMultiSet.Iterator<Key> {
    let it: HashMultiSet.Iterator<Key> = this.find(key);
    let run: Key = key;
    if (it.equals(this.end())) {
      // A NEW KEY MAY GO TO THE HINT, BUT NEVER INSIDE ANOTHER RUN
      if (hint.equals(this.begin()) || hint.equals(this.end())) return hint;
      it = hint;
      run = hint.prev().value;
    }
    while (!it.equals(this.end()) && this._Key_eq(it.value, run))
      it = it.next();
    return it;
  }
  /* ---------------------------------------------------------
        POST-PROCESS
    --------------------------------------------------------- */
  /**
   * Add the elements of `[first, last)` to the buckets.
   *
   * When the hash function throws, the elements not yet added are erased from
   * the storage and the exception propagates.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  protected _Handle_insert(
    first: HashMultiSet.Iterator<Key>,
    last: HashMultiSet.Iterator<Key>,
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
   * Remove the elements of `[first, last)` from the buckets.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  protected _Handle_erase(
    first: HashMultiSet.Iterator<Key>,
    last: HashMultiSet.Iterator<Key>,
  ): void {
    for (; !first.equals(last); first = first.next())
      this.buckets_.erase(first);
  }
}

/**
 * Iterator types of {@link HashMultiSet}.
 */
export namespace HashMultiSet {
  // HEAD
  /**
   * Iterator over the elements of a {@link HashMultiSet}.
   */
  export type Iterator<Key> = SetElementList.Iterator<
    Key,
    false,
    HashMultiSet<Key>
  >;

  /**
   * Reverse iterator over the elements of a {@link HashMultiSet}.
   */
  export type ReverseIterator<Key> = SetElementList.ReverseIterator<
    Key,
    false,
    HashMultiSet<Key>
  >;

  // BODY
  /**
   * Class of the iterators of a {@link HashMultiSet}.
   */
  export const Iterator: typeof SetElementList.Iterator =
    SetElementList.Iterator;
  /**
   * Class of the reverse iterators of a {@link HashMultiSet}.
   */
  export const ReverseIterator: typeof SetElementList.ReverseIterator =
    SetElementList.ReverseIterator;
}
