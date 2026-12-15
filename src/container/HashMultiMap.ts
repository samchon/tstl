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
 * Hash-based map that permits multiple entries with equivalent keys.
 *
 * Custom equality must be an equivalence relation. Equivalent keys must have
 * the same nonnegative integer hash, and each hash must remain stable while
 * its key is stored.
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
  private buckets_!: MapHashBuckets<Key, T, false, HashMultiMap<Key, T>>;

  /* =========================================================
        CONSTRUCTORS & SEMI-CONSTRUCTORS
            - CONSTRUCTORS
            - ASSIGN & CLEAR
    ============================================================
        CONSTURCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty HashMultiMap.
   *
   * @param hash Hash function for keys. Defaults to the library’s hash
   * function.
   * @param equal Predicate for equivalence. Defaults to {@link equal_to}.
   */
  public constructor(hash?: Hasher<Key>, equal?: BinaryPredicator<Key>);

  /**
   * Create a HashMultiMap from the supplied entries using the given hash and
   * equality functions.
   *
   * @param items Initial elements in traversal order.
   * @param hash Hash function for keys. Defaults to the library’s hash
   * function.
   * @param equal Predicate for equivalence. Defaults to {@link equal_to}.
   */
  public constructor(
    items: IPair<Key, T>[],
    hash?: Hasher<Key>,
    equal?: BinaryPredicator<Key>,
  );

  /**
   * Create a HashMultiMap from an existing instance.
   *
   * @param obj Source object to copy.
   */
  public constructor(obj: HashMultiMap<Key, T>);

  /**
   * Create a HashMultiMap from the elements in `[first, last)`.
   *
   * @param first Start of the input range.
   * @param last Exclusive end of the input range.
   * @param hash Hash function for keys. Defaults to the library’s hash
   * function.
   * @param equal Predicate for equivalence. Defaults to {@link equal_to}.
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
   * @inheritDoc
   */
  public clear(): void {
    this.buckets_.clear();

    super.clear();
  }

  /**
   * @inheritDoc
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
   * @inheritDoc
   */
  public find(key: Key): HashMultiMap.Iterator<Key, T> {
    return this.buckets_.find(key);
  }

  /**
   * @inheritDoc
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
   * @inheritDoc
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
   * @inheritDoc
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
   * @inheritDoc
   */
  public rbegin(): HashMultiMap.ReverseIterator<Key, T>;
  /**
   * @inheritDoc
   */
  public rbegin(index: number): HashMultiMap.ReverseIterator<Key, T>;
  public rbegin(
    index: number | null = null,
  ): HashMultiMap.ReverseIterator<Key, T> {
    return this.end(index!).reverse();
  }

  /**
   * @inheritDoc
   */
  public rend(): HashMultiMap.ReverseIterator<Key, T>;
  /**
   * @inheritDoc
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
   * @inheritDoc
   */
  public bucket_size(index: number): number {
    return BucketIterator.bucket(
      this.buckets_,
      index,
      this,
      "bucket_size",
    ).length;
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
   * @inheritDoc
   */
  public emplace(key: Key, val: T): HashMultiMap.Iterator<Key, T> {
    return this.emplace_hint(this.end(), key, val);
  }

  /**
   * @inheritDoc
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

  protected _Insert_by_range<
    InputIterator extends Readonly<
      IForwardIterator<IPair<Key, T>, InputIterator>
    >,
  >(first: InputIterator, last: InputIterator): void {
    // COPY THE INPUT FIRST, SO THE BUCKETS GROW ONCE
    const entries: Array<Entry<Key, T>> = [];
    for (let it: InputIterator = first;!it.equals(last); it = it.next())
      entries.push(new Entry(it.value.first, it.value.second));

    this.reserve(this.size() + entries.length);
    for (const entry of entries) this.emplace(entry.first, entry.second);
  }

  /**
   * Find where an element with the given key keeps equal keys adjacent.
   *
   * Equal keys must stay adjacent in traversal order, so a key already
   * stored goes after the last equal one. A new key follows the hint, moved
   * past the run of equal keys the hint points into.
   *
   * @param hint Suggested position for a new key.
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
    while (!it.equals(this.end()) && this._Key_eq(it.first, run)) it = it.next();
    return it;
  }
  /* ---------------------------------------------------------
        POST-PROCESS
    --------------------------------------------------------- */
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
   * Iterator over the elements of `HashMultiMap`.
   */
  export type Iterator<Key, T> = MapElementList.Iterator<
    Key,
    T,
    false,
    HashMultiMap<Key, T>
  >;

  /**
   * Iterator for reverse traversal of `HashMultiMap`.
   */
  export type ReverseIterator<Key, T> = MapElementList.ReverseIterator<
    Key,
    T,
    false,
    HashMultiMap<Key, T>
  >;

  // BODY
  export const Iterator: typeof MapElementList.Iterator =
    MapElementList.Iterator;
  export const ReverseIterator: typeof MapElementList.ReverseIterator =
    MapElementList.ReverseIterator;
}
