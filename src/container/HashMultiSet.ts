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
 * Hash-based set that permits multiple equivalent keys.
 *
 * Custom equality must be an equivalence relation. Equivalent keys must have
 * the same nonnegative integer hash, and each hash must remain stable while
 * its key is stored.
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
   * The element storage, as the constructor's factory creates it.
   *
   * @internal
   */
  protected declare data_: SetElementList<Key, false, HashMultiSet<Key>>;
  private buckets_!: SetHashBuckets<Key, false, HashMultiSet<Key>>;

  /* =========================================================
        CONSTRUCTORS & SEMI-CONSTRUCTORS
            - CONSTRUCTORS
            - ASSIGN & CLEAR
    ============================================================
        CONSTURCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty HashMultiSet.
   *
   * @param hash Hash function for keys. Defaults to the library’s hash
   * function.
   * @param equal Predicate for equivalence. Defaults to {@link equal_to}.
   */
  public constructor(hash?: Hasher<Key>, equal?: BinaryPredicator<Key>);

  /**
   * Create a HashMultiSet from the supplied entries using the given hash and
   * equality functions.
   *
   * @param items Initial elements in traversal order.
   * @param hash Hash function for keys. Defaults to the library’s hash
   * function.
   * @param equal Predicate for equivalence. Defaults to {@link equal_to}.
   */
  public constructor(
    items: Key[],
    hash?: Hasher<Key>,
    equal?: BinaryPredicator<Key>,
  );

  /**
   * Create a HashMultiSet from an existing instance.
   *
   * @param obj Source object to copy.
   */
  public constructor(obj: HashMultiSet<Key>);

  /**
   * Create a HashMultiSet from the elements in `[first, last)`.
   *
   * @param first Start of the input range.
   * @param last Exclusive end of the input range.
   * @param hash Hash function for keys. Defaults to the library’s hash
   * function.
   * @param equal Predicate for equivalence. Defaults to {@link equal_to}.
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
   * @inheritDoc
   */
  public clear(): void {
    this.buckets_.clear();

    super.clear();
  }

  /**
   * @inheritDoc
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
   * @inheritDoc
   */
  public find(key: Key): HashMultiSet.Iterator<Key> {
    return this.buckets_.find(key);
  }

  /**
   * @inheritDoc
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
   * @inheritDoc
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
   * @inheritDoc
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
   * @inheritDoc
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
  protected _Insert_by_key(key: Key): HashMultiSet.Iterator<Key> {
    return this._Insert_by_hint(this.end(), key);
  }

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

  protected _Handle_erase(
    first: HashMultiSet.Iterator<Key>,
    last: HashMultiSet.Iterator<Key>,
  ): void {
    for (; !first.equals(last); first = first.next())
      this.buckets_.erase(first);
  }
}

/**
 * Iterator types for HashMultiSet.
 */
export namespace HashMultiSet {
  // HEAD
  /**
   * Iterator over the elements of `HashMultiSet`.
   */
  export type Iterator<Key> = SetElementList.Iterator<
    Key,
    false,
    HashMultiSet<Key>
  >;

  /**
   * Iterator for reverse traversal of `HashMultiSet`.
   */
  export type ReverseIterator<Key> = SetElementList.ReverseIterator<
    Key,
    false,
    HashMultiSet<Key>
  >;

  // BODY
  export const Iterator: typeof SetElementList.Iterator =
    SetElementList.Iterator;
  export const ReverseIterator: typeof SetElementList.ReverseIterator =
    SetElementList.ReverseIterator;
}
