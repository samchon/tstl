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
import { HashBuckets } from "../internal/hash/HashBuckets";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { Entry } from "../utility/Entry";
import { IPair } from "../utility/IPair";
import { Pair } from "../utility/Pair";

/**
 * Hash map with unique keys, the counterpart of C++ `std::unordered_map`.
 *
 * Entries are kept in a linked list and indexed by hash buckets. Insertion
 * without a hint appends the new entry to the traversal order; insertion
 * with a hint places it before the hint. C++ leaves the order unspecified.
 * Lookup, insertion and erasure of one entry take average constant and
 * worst-case linear time. Unlike C++, a rehash invalidates no iterator: each
 * stays valid until its entry is erased. A bucket iterator, though, stops
 * following its bucket after a rehash. Its iterators are bidirectional, so it
 * also offers `rbegin()` and `rend()`, where C++ has forward iterators.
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
  private buckets_!: HashBuckets<Key, HashMap.Iterator<Key, T>>;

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
   * Passes the entries to `push` as call arguments, or to `assign` as a range
   * when they number more than 32,768.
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
   * The copy takes the hash function, equivalence relation and maximum load
   * factor of `obj`, and its entries in traversal order.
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
      this.buckets_ = new HashBuckets((it) => it.first, hash, pred);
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
   * Exchange the entries and buckets of this map and `obj`.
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
    [this.buckets_, obj.buckets_] = [obj.buckets_, this.buckets_];
  }

  /**
   * Relink the nodes of `source` whose keys are absent into this map.
   *
   * @param source Map whose entries are transferred.
   *
   * @internal
   */
  public merge(source: HashMap<Key, T>): void {
    let it: HashMap.Iterator<Key, T> = source.begin();
    while (!it.equals(source.end())) {
      const node: HashMap.Iterator<Key, T> = it;
      it = it.next();

      const hash: number = this.buckets_.hash_function()(node.first);
      if (this.buckets_.find(node.first, hash) !== undefined) continue;

      source.erase(node);
      this.data_._Adopt(this.data_.end(), node);
      this.buckets_.prepare(node, hash);
      this._Handle_insert(node, node.next());
    }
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
    return this.buckets_.find(key) ?? this.end();
  }

  /**
   * Get an iterator to the first entry.
   *
   * @returns Iterator to the first entry, or `end()` when the map is empty.
   */
  public begin(): HashMap.Iterator<Key, T>;
  /**
   * @inheritDoc
   */
  public begin(index: number): HashMap.Iterator<Key, T>;
  public begin(index: number | null = null): HashMap.Iterator<Key, T> {
    if (index === null) return super.begin();
    else return BucketIterator.begin(this.buckets_, index, super.end());
  }

  /**
   * Get the iterator past the last entry.
   */
  public end(): HashMap.Iterator<Key, T>;
  /**
   * @inheritDoc
   */
  public end(index: number): HashMap.Iterator<Key, T>;
  public end(index: number | null = null): HashMap.Iterator<Key, T> {
    if (index === null) return super.end();
    else return BucketIterator.end(this.buckets_, index, super.end());
  }

  /**
   * Get the reverse iterator to the last entry.
   *
   * @returns Reverse iterator to the last entry, or `rend()` when the map is
   * empty.
   */
  public rbegin(): HashMap.ReverseIterator<Key, T>;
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
  public rbegin(index: number): HashMap.ReverseIterator<Key, T>;
  public rbegin(index: number | null = null): HashMap.ReverseIterator<Key, T> {
    return this.end(index!).reverse();
  }

  /**
   * Get the reverse past-the-end iterator, whose base is `begin()`.
   */
  public rend(): HashMap.ReverseIterator<Key, T>;
  /**
   * Get the reverse iterator before the first entry of bucket `index`.
   *
   * Not in C++, whose bucket iterators are forward iterators. Bucket `index`
   * must exist and hold an entry.
   *
   * @param index Index of the bucket.
   * @returns Reverse iterator whose base is `begin(index)`.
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
   * Bucket `index` must exist.
   *
   * @param index Index of the bucket.
   */
  public bucket_size(index: number): number {
    return this.buckets_.bucket_size(index);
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
    const hash: number = this.buckets_.hash_function()(key);
    const found: HashMap.Iterator<Key, T> | undefined = this.buckets_.find(
      key,
      hash,
    );
    if (found !== undefined) return new Pair(found, false);

    // INSERT
    this.data_.push(new Entry(key, val));
    const it: HashMap.Iterator<Key, T> = this.data_.end().prev();
    this.buckets_.prepare(it, hash);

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
    const hash: number = this.buckets_.hash_function()(key);
    const found: HashMap.Iterator<Key, T> | undefined = this.buckets_.find(
      key,
      hash,
    );
    if (found !== undefined) return found;

    // INSERT
    const it: HashMap.Iterator<Key, T> = this.data_.insert(
      BucketIterator.base(hint),
      new Entry(key, val),
    );
    this.buckets_.prepare(it, hash);

    // POST-PROCESS
    this._Handle_insert(it, it.next());

    return it;
  }

  /* ---------------------------------------------------------
        POST-PROCESS
    --------------------------------------------------------- */
  /**
   * Add the entries in `[first, last)` to the buckets.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  protected _Handle_insert(
    first: HashMap.Iterator<Key, T>,
    last: HashMap.Iterator<Key, T>,
  ): void {
    for (; !first.equals(last); first = first.next())
      this.buckets_.insert(first);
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
