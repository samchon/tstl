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
import { HashBuckets } from "../internal/hash/HashBuckets";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { Pair } from "../utility/Pair";

/**
 * Hash set with unique keys, the counterpart of C++ `std::unordered_set`.
 *
 * Elements are kept in a linked list and indexed by hash buckets. Insertion
 * without a hint appends the new element to the traversal order; insertion
 * with a hint places it before the hint. C++ leaves the order unspecified.
 * Lookup, insertion and erasure of one element take average constant and
 * worst-case linear time. Unlike C++, a rehash invalidates no iterator: each
 * stays valid until its element is erased. A bucket iterator, though, stops
 * following its bucket after a rehash. Its iterators are bidirectional, so it
 * also offers `rbegin()` and `rend()`, where C++ has forward iterators.
 *
 * The hash function must give equivalent keys equal finite hashes, and the
 * hash of a stored key must not change.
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
   * Element storage, a doubly linked list in traversal order.
   *
   * @internal
   */
  protected declare data_: SetElementList<Key, true, HashSet<Key>>;
  /**
   * Buckets that index the elements by key hash.
   */
  private buckets_!: HashBuckets<Key, HashSet.Iterator<Key>>;

  /* =========================================================
        CONSTRUCTORS & SEMI-CONSTRUCTORS
            - CONSTRUCTORS
            - ASSIGN & CLEAR
    ============================================================
        CONSTURCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty set.
   *
   * @param hash Hash function. Defaults to {@link tstl!hash | hash}.
   * @param equal Equivalence relation: returns `true` when the arguments are
   * equal. Defaults to {@link equal_to}.
   */
  public constructor(hash?: Hasher<Key>, equal?: BinaryPredicator<Key>);

  /**
   * Create a set from the elements of an array.
   *
   * Skips each element whose key is equivalent to an earlier one.
   *
   * Passes the elements to `push` as call arguments, or to `assign` as a range
   * when they number more than 32,768.
   *
   * @param items Elements to insert, in traversal order.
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
   * Create a copy of a set.
   *
   * The copy takes the hash function, equivalence relation and maximum load
   * factor of `obj`, and its elements in traversal order.
   *
   * @param obj Set to copy.
   */
  public constructor(obj: HashSet<Key>);

  /**
   * Create a set from the elements of `[first, last)`.
   *
   * Skips each element whose key is equivalent to an earlier one.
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
      HashSet<Key>,
      [hash?: Hasher<Key>, equal?: BinaryPredicator<Key>]
    >
  ) {
    super((thisArg) => new SetElementList(thisArg));

    const container: HashSet<Key> = this;
    _Construct_hash(container, HashSet, args, (hash, pred) => {
      this.buckets_ = new HashBuckets((it) => it.value, hash, pred);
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
   * Exchange the elements and buckets of this set and `obj`.
   *
   * The hash functions, equivalence relations and maximum load factors are
   * exchanged too. Iterators stay valid and then belong to the other set.
   *
   * @param obj Set to exchange with.
   */
  public swap(obj: HashSet<Key>): void {
    // SWAP CONTENTS
    [this.data_, obj.data_] = [obj.data_, this.data_];
    SetElementList._Swap_associative(this.data_, obj.data_);

    // SWAP BUCKETS
    [this.buckets_, obj.buckets_] = [obj.buckets_, this.buckets_];
  }

  /**
   * Relink the nodes of `source` whose keys are absent into this set.
   *
   * @param source Set whose elements are transferred.
   *
   * @internal
   */
  public merge(source: HashSet<Key>): void {
    let it: HashSet.Iterator<Key> = source.begin();
    while (!it.equals(source.end())) {
      const node: HashSet.Iterator<Key> = it;
      it = it.next();

      const hash: number = this.buckets_.hash_function()(node.value);
      if (this.buckets_.find(node.value, hash) !== undefined) continue;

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
   * Find the element with a key equivalent to `key`.
   *
   * Takes average constant and worst-case linear time.
   *
   * @param key Key to search for.
   * @returns An iterator to the element, or `end()` when there is none.
   */
  public find(key: Key): HashSet.Iterator<Key> {
    return this.buckets_.find(key) ?? this.end();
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
    else return BucketIterator.begin(this.buckets_, index, super.end());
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
    else return BucketIterator.end(this.buckets_, index, super.end());
  }

  /**
   * @inheritDoc
   */
  public rbegin(): HashSet.ReverseIterator<Key>;
  /**
   * Get a reverse iterator to the last element of bucket `index`.
   *
   * Not in C++, whose bucket iterators are forward iterators. It traverses
   * the elements before it in reverse traversal order, which include the
   * elements of other buckets. Bucket `index` must exist and hold an element.
   *
   * @param index Index of the bucket.
   * @returns Reverse iterator whose base is `end(index)`.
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
   * Get the reverse iterator before the first element of bucket `index`.
   *
   * Not in C++, whose bucket iterators are forward iterators. Bucket `index`
   * must exist and hold an element.
   *
   * @param index Index of the bucket.
   * @returns Reverse iterator whose base is `begin(index)`.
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
   * Count the elements in bucket `n`.
   *
   * Bucket `n` must exist.
   *
   * @param n Index of the bucket.
   */
  public bucket_size(n: number): number {
    return this.buckets_.bucket_size(n);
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
  /**
   * Append an element unless one with an equivalent key exists.
   *
   * @param key Element to insert.
   * @returns A pair of an iterator to the element with the key and whether
   * the insertion took place.
   */
  protected _Insert_by_key(key: Key): Pair<HashSet.Iterator<Key>, boolean> {
    // TEST WHETHER EXIST
    const hash: number = this.buckets_.hash_function()(key);
    const found: HashSet.Iterator<Key> | undefined = this.buckets_.find(
      key,
      hash,
    );
    if (found !== undefined) return new Pair(found, false);

    // INSERT
    this.data_.push(key);
    const it: HashSet.Iterator<Key> = this.data_.end().prev();
    this.buckets_.prepare(it, hash);

    // POST-PROCESS
    this._Handle_insert(it, it.next());

    return new Pair(it, true);
  }

  /**
   * Insert an element before `hint` unless one with an equivalent key exists.
   *
   * @param hint Position before which to insert the element.
   * @param key Element to insert.
   * @returns An iterator to the inserted element, or to the element with an
   * equivalent key.
   */
  protected _Insert_by_hint(
    hint: HashSet.Iterator<Key>,
    key: Key,
  ): HashSet.Iterator<Key> {
    // FIND DUPLICATED KEY
    const hash: number = this.buckets_.hash_function()(key);
    const found: HashSet.Iterator<Key> | undefined = this.buckets_.find(
      key,
      hash,
    );
    if (found !== undefined) return found;

    // INSERT
    const it: HashSet.Iterator<Key> = this.data_.insert(
      BucketIterator.base(hint),
      key,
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
   * Add the elements of `[first, last)` to the buckets.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  protected _Handle_insert(
    first: HashSet.Iterator<Key>,
    last: HashSet.Iterator<Key>,
  ): void {
    for (; !first.equals(last); first = first.next())
      this.buckets_.insert(first);
  }

  /**
   * Remove the elements of `[first, last)` from the buckets.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  protected _Handle_erase(
    first: HashSet.Iterator<Key>,
    last: HashSet.Iterator<Key>,
  ): void {
    for (; !first.equals(last); first = first.next())
      this.buckets_.erase(first);
  }
}

/**
 * Iterator types of {@link HashSet}.
 */
export namespace HashSet {
  // HEAD
  /**
   * Iterator over the elements of a {@link HashSet}.
   */
  export type Iterator<Key> = SetElementList.Iterator<Key, true, HashSet<Key>>;

  /**
   * Reverse iterator over the elements of a {@link HashSet}.
   */
  export type ReverseIterator<Key> = SetElementList.ReverseIterator<
    Key,
    true,
    HashSet<Key>
  >;

  // BODY
  /**
   * Class of the iterators of a {@link HashSet}.
   */
  export const Iterator: typeof SetElementList.Iterator =
    SetElementList.Iterator;
  /**
   * Class of the reverse iterators of a {@link HashSet}.
   */
  export const ReverseIterator: typeof SetElementList.ReverseIterator =
    SetElementList.ReverseIterator;
}
