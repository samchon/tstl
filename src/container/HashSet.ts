//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IHashSet } from "../base/container/IHashSet";
import { UniqueSet } from "../base/container/UniqueSet";
import { SetElementList } from "../internal/container/associative/SetElementList";
import { _Associative_arguments } from "../internal/container/associative/_Associative_arguments";
import { _Construct_hash } from "../internal/container/associative/_Construct_hash";
import { BinaryPredicator } from "../internal/functional/BinaryPredicator";
import { Hasher } from "../internal/functional/Hasher";
import { BucketIterator } from "../internal/hash/BucketIterator";
import { SetHashBuckets } from "../internal/hash/SetHashBuckets";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { Pair } from "../utility/Pair";

/**
 * Hash-based set with one element per equivalent key.
 *
 * Custom equality must be an equivalence relation. Equivalent keys must have
 * the same nonnegative integer hash, and each hash must remain stable while
 * its key is stored.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class HashSet<Key>
  extends UniqueSet<
    Key,
    HashSet<Key>,
    HashSet.Iterator<Key>,
    HashSet.ReverseIterator<Key>
  >
  implements IHashSet<Key, true, HashSet<Key>>
{
  /**
   * The element storage, as the constructor's factory creates it.
   *
   * @internal
   */
  protected declare data_: SetElementList<Key, true, HashSet<Key>>;
  private buckets_!: SetHashBuckets<Key, true, HashSet<Key>>;

  /* =========================================================
        CONSTRUCTORS & SEMI-CONSTRUCTORS
            - CONSTRUCTORS
            - ASSIGN & CLEAR
    ============================================================
        CONSTURCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty HashSet.
   *
   * @param hash Hash function for keys. Defaults to the library’s hash
   * function.
   * @param equal Predicate for equivalence. Defaults to {@link equal_to}.
   */
  public constructor(hash?: Hasher<Key>, equal?: BinaryPredicator<Key>);

  /**
   * Create a HashSet from the supplied entries using the given hash and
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
   * Create a HashSet from an existing instance.
   *
   * @param obj Source object to copy.
   */
  public constructor(obj: HashSet<Key>);

  /**
   * Create a HashSet from the elements in `[first, last)`.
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
      HashSet<Key>,
      [hash?: Hasher<Key>, equal?: BinaryPredicator<Key>]
    >
  ) {
    super((thisArg) => new SetElementList(thisArg));

    const container: HashSet<Key> = this;
    _Construct_hash(container, HashSet, args, (hash, pred) => {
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
  public swap(obj: HashSet<Key>): void {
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
  public find(key: Key): HashSet.Iterator<Key> {
    return this.buckets_.find(key);
  }

  /**
   * @inheritDoc
   */
  public begin(): HashSet.Iterator<Key>;
  /**
   * @inheritDoc
   */
  public begin(index: number): HashSet.Iterator<Key>;
  public begin(index: number | null = null): HashSet.Iterator<Key> {
    if (index === null) return super.begin();
    else return BucketIterator.create(this.buckets_, index, super.end(), false);
  }

  /**
   * @inheritDoc
   */
  public end(): HashSet.Iterator<Key>;
  /**
   * @inheritDoc
   */
  public end(index: number): HashSet.Iterator<Key>;
  public end(index: number | null = null): HashSet.Iterator<Key> {
    if (index === null) return super.end();
    else return BucketIterator.create(this.buckets_, index, super.end(), true);
  }

  /**
   * @inheritDoc
   */
  public rbegin(): HashSet.ReverseIterator<Key>;
  /**
   * @inheritDoc
   */
  public rbegin(index: number): HashSet.ReverseIterator<Key>;
  public rbegin(index: number | null = null): HashSet.ReverseIterator<Key> {
    return this.end(index!).reverse();
  }

  /**
   * @inheritDoc
   */
  public rend(): HashSet.ReverseIterator<Key>;
  /**
   * @inheritDoc
   */
  public rend(index: number): HashSet.ReverseIterator<Key>;
  public rend(index: number | null = null): HashSet.ReverseIterator<Key> {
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

  /* =========================================================
        ELEMENTS I/O
            - INSERT
            - POST-PROCESS
            - SWAP
    ============================================================
        INSERT
    --------------------------------------------------------- */
  protected _Insert_by_key(key: Key): Pair<HashSet.Iterator<Key>, boolean> {
    // TEST WHETHER EXIST
    let it: HashSet.Iterator<Key> = this.find(key);
    if (!it.equals(this.end())) return new Pair(it, false);

    // INSERT
    this.data_.push(key);
    it = it.prev();

    // POST-PROCESS
    this._Handle_insert(it, it.next());

    return new Pair(it, true);
  }

  protected _Insert_by_hint(
    hint: HashSet.Iterator<Key>,
    key: Key,
  ): HashSet.Iterator<Key> {
    // FIND DUPLICATED KEY
    let it: HashSet.Iterator<Key> = this.find(key);
    if (it.equals(this.end())) {
      // INSERT
      it = this.data_.insert(BucketIterator.base(hint), key);

      // POST-PROCESS
      this._Handle_insert(it, it.next());
    }
    return it;
  }

  /* ---------------------------------------------------------
        POST-PROCESS
    --------------------------------------------------------- */
  protected _Handle_insert(
    first: HashSet.Iterator<Key>,
    last: HashSet.Iterator<Key>,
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
    first: HashSet.Iterator<Key>,
    last: HashSet.Iterator<Key>,
  ): void {
    for (; !first.equals(last); first = first.next())
      this.buckets_.erase(first);
  }
}

/**
 * Iterator types for HashSet.
 */
export namespace HashSet {
  // HEAD
  /**
   * Iterator over the elements of `HashSet`.
   */
  export type Iterator<Key> = SetElementList.Iterator<Key, true, HashSet<Key>>;

  /**
   * Iterator for reverse traversal of `HashSet`.
   */
  export type ReverseIterator<Key> = SetElementList.ReverseIterator<
    Key,
    true,
    HashSet<Key>
  >;

  // BODY
  export const Iterator: typeof SetElementList.Iterator =
    SetElementList.Iterator;
  export const ReverseIterator: typeof SetElementList.ReverseIterator =
    SetElementList.ReverseIterator;
}
