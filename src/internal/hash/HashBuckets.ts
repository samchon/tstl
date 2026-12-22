//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IPlaced } from "../container/associative/IPlaced";
import { BinaryPredicator } from "../functional/BinaryPredicator";
import { Hasher } from "../functional/Hasher";
import { IHashNode } from "./IHashNode";

/**
 * Buckets that index the elements of a hash container by key hash.
 *
 * Each bucket chains its elements in insertion order, which a rehash keeps.
 * An insertion that would bring the load factor above the maximum first
 * rehashes to twice the number of buckets, or to the number that the maximum
 * requires when that is larger.
 *
 * @template Key Key of an element.
 * @template Elem Indexed element, which records its node as {@link IPlaced}
 * defines: the container's iterator to it. One object of buckets at a time can
 * hold it.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class HashBuckets<Key, Elem extends object> {
  /**
   * Function that gets the key of an element.
   */
  private readonly fetcher_: Fetcher<Key, Elem>;
  /**
   * Hash function of the keys.
   */
  private readonly hasher_: Hasher<Key>;
  /**
   * Equivalence relation of the keys.
   */
  private readonly key_eq_: BinaryPredicator<Key>;

  /**
   * Maximum load factor.
   */
  private max_load_factor_: number;
  /**
   * First node of each bucket, or `null` for a bucket without an element.
   */
  private heads_: Array<IHashNode<Elem> | null>;
  /**
   * Number of elements.
   */
  private size_: number;

  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Create 10 empty buckets.
   *
   * @param fetcher Function that gets the key of an element.
   * @param hasher Hash function of the keys.
   * @param pred Equivalence relation of the keys.
   */
  public constructor(
    fetcher: Fetcher<Key, Elem>,
    hasher: Hasher<Key>,
    pred: BinaryPredicator<Key>,
  ) {
    this.fetcher_ = fetcher;
    this.hasher_ = hasher;
    this.key_eq_ = pred;

    this.max_load_factor_ = DEFAULT_MAX_FACTOR;
    this.heads_ = _Create_heads(MIN_BUCKET_COUNT);
    this.size_ = 0;
  }

  /**
   * Remove every element and reset the buckets to 10 empty ones.
   */
  public clear(): void {
    for (const head of this.heads_)
      for (let it: IHashNode<Elem> | null = head; it !== null; it = it.next)
        _Set_node(it.elem, undefined);

    this.heads_ = _Create_heads(MIN_BUCKET_COUNT);
    this.size_ = 0;
  }

  /**
   * Rebuild the buckets with at least `length` buckets.
   *
   * The new bucket count is the largest of `ceil(length)`, the number that the
   * maximum load factor requires for the elements, and 10. It calls neither
   * the hash function nor the equivalence relation.
   *
   * @param length Minimum number of buckets.
   */
  public rehash(length: number): void {
    const heads: Array<IHashNode<Elem> | null> = _Create_heads(
      Math.max(length, this._Required_length(this.size_), MIN_BUCKET_COUNT),
    );
    for (const head of this.heads_)
      for (let it: IHashNode<Elem> | null = head; it !== null; ) {
        const next: IHashNode<Elem> | null = it.next;
        _Append(heads, it);
        it = next;
      }
    this.heads_ = heads;
  }

  /**
   * Rehash to hold `length` elements within the maximum load factor.
   *
   * Does nothing when the buckets already can.
   *
   * @param length Number of elements to hold.
   */
  public reserve(length: number): void {
    if (this._Overflows(length)) this.rehash(this._Required_length(length));
  }

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Get the number of buckets.
   */
  public length(): number {
    return this.heads_.length;
  }

  /**
   * Get the number of elements the buckets hold within the maximum load factor.
   *
   * @returns The bucket count times the maximum load factor.
   */
  public capacity(): number {
    return this.heads_.length * this.max_load_factor_;
  }

  /**
   * Get the first node of each bucket, in an array that a rehash replaces.
   */
  public heads(): ReadonlyArray<IHashNode<Elem> | null> {
    return this.heads_;
  }

  /**
   * Count the elements of bucket `index`, in time linear in that count.
   *
   * @param index Index of the bucket.
   * @throws A native `TypeError` when `index` names no bucket.
   */
  public bucket_size(index: number): number {
    let ret: number = 0;
    for (
      let it: IHashNode<Elem> | null = this.heads_[index];
      it !== null;
      it = it.next
    )
      ++ret;
    return ret;
  }

  /**
   * Get the index of the bucket a key belongs to.
   *
   * A hasher may return any finite number, negative or fractional, so the
   * hash is truncated and wrapped into the range of bucket indexes.
   *
   * @param key Key to locate.
   * @returns Index of the key's bucket.
   */
  public index(key: Key): number {
    return _Bucket_index(this.hasher_(key), this.heads_.length);
  }

  /**
   * Get the average number of elements per bucket.
   */
  public load_factor(): number {
    return this.size_ / this.heads_.length;
  }

  /**
   * Get the maximum load factor.
   */
  public max_load_factor(): number;
  /**
   * Set the maximum load factor, without rehashing.
   *
   * @param z New maximum load factor, a positive number.
   */
  public max_load_factor(z: number): void;
  public max_load_factor(z: number | null = null): number | undefined {
    if (z === null) return this.max_load_factor_;
    this.max_load_factor_ = z;
    return undefined;
  }

  /**
   * Get the hash function of the keys.
   */
  public hash_function(): Hasher<Key> {
    return this.hasher_;
  }

  /**
   * Get the equivalence relation of the keys.
   */
  public key_eq(): BinaryPredicator<Key> {
    return this.key_eq_;
  }

  /* ---------------------------------------------------------
        FINDERS
    --------------------------------------------------------- */
  /**
   * Find the earliest inserted element with a key equivalent to `key`.
   *
   * Takes average constant and worst-case linear time. Compares only the keys
   * of an equal hash.
   *
   * @param key Key to search for.
   * @param hash Hash of `key`.
   * @returns The element, or `undefined` when no key is equivalent.
   */
  public find(key: Key, hash: number = this.hasher_(key)): Elem | undefined {
    for (
      let it: IHashNode<Elem> | null = this._Head(hash);
      it !== null;
      it = it.next
    )
      if (this._Matches(it, key, hash)) return it.elem;
    return undefined;
  }

  /**
   * Count the elements with a key equivalent to `key`.
   *
   * Takes average time linear in that count and worst-case linear time.
   * Compares only the keys of an equal hash.
   *
   * @param key Key to search for.
   */
  public count(key: Key): number {
    const hash: number = this.hasher_(key);
    let ret: number = 0;
    for (
      let it: IHashNode<Elem> | null = this._Head(hash);
      it !== null;
      it = it.next
    )
      if (this._Matches(it, key, hash)) ++ret;
    return ret;
  }

  /**
   * Get the first node of the bucket a hash belongs to.
   *
   * @param hash Hash of a key.
   */
  private _Head(hash: number): IHashNode<Elem> | null {
    return this.heads_[_Bucket_index(hash, this.heads_.length)];
  }

  /**
   * Test whether a node has a key equivalent to `key`.
   *
   * @param node Node to test.
   * @param key Key to search for.
   * @param hash Hash of `key`.
   */
  private _Matches(node: IHashNode<Elem>, key: Key, hash: number): boolean {
    return node.hash === hash && this.key_eq_(this.fetcher_(node.elem), key);
  }

  /* ---------------------------------------------------------
        ELEMENTS I/O
    --------------------------------------------------------- */
  /**
   * Record the hash of an element, so that its insertion does not compute it.
   *
   * @param elem Element that no bucket holds.
   * @param hash Hash of its key.
   * @returns The node of the element, outside every bucket.
   */
  public prepare(elem: Elem, hash: number): IHashNode<Elem> {
    const node: IHashNode<Elem> = { elem, hash, prev: null, next: null };
    _Set_node(elem, node);
    return node;
  }

  /**
   * Add an element to the end of the bucket of its key.
   *
   * Rehashes first, as the class comment describes, when the insertion would
   * bring the load factor above the maximum. When the hash function throws,
   * the buckets stay unchanged.
   *
   * @param elem Element to add, which no bucket holds.
   */
  public insert(elem: Elem): void {
    const node: IHashNode<Elem> =
      _Get_node(elem) ?? this.prepare(elem, this.hasher_(this.fetcher_(elem)));
    if (this._Overflows(this.size_ + 1))
      this.rehash(
        Math.max(2 * this.heads_.length, this._Required_length(this.size_ + 1)),
      );

    _Append(this.heads_, node);
    ++this.size_;
  }

  /**
   * Remove an element from its bucket in constant time.
   *
   * Does nothing for an element that no bucket holds.
   *
   * @param elem Element to remove.
   */
  public erase(elem: Elem): void {
    const node: IHashNode<Elem> | undefined = _Get_node(elem);
    if (node === undefined || node.prev === null) return;

    const index: number = _Bucket_index(node.hash, this.heads_.length);
    const head: IHashNode<Elem> = this.heads_[index]!;
    if (node === head) this.heads_[index] = node.next;
    else node.prev.next = node.next;
    // THE NODE AFTER IT, OR THE FIRST ONE WHEN IT WAS THE LAST
    (node.next ?? head).prev = node.prev;
    node.prev = null;

    _Set_node(elem, undefined);
    --this.size_;
  }

  /**
   * Test whether a number of elements exceeds the maximum load factor.
   *
   * @param size Number of elements.
   */
  private _Overflows(size: number): boolean {
    return size / this.heads_.length > this.max_load_factor_;
  }

  /**
   * Get the least number of buckets that hold a number of elements within the
   * maximum load factor.
   *
   * @param size Number of elements.
   */
  private _Required_length(size: number): number {
    const length: number = Math.ceil(size / this.max_load_factor_);
    // THE QUOTIENT CAN ROUND DOWN TO AN INTEGER
    return size / length > this.max_load_factor_ ? length + 1 : length;
  }
}

/**
 * Create empty buckets.
 *
 * @param length Number of buckets, rounded up.
 */
function _Create_heads(length: number): null[] {
  const heads: null[] = [];
  for (let i: number = 0; i < length; ++i) heads.push(null);
  return heads;
}

/**
 * Append a node to the bucket of its hash.
 *
 * @param heads First node of each bucket.
 * @param node Node to append.
 */
function _Append<Elem>(
  heads: Array<IHashNode<Elem> | null>,
  node: IHashNode<Elem>,
): void {
  const index: number = _Bucket_index(node.hash, heads.length);
  const head: IHashNode<Elem> | null = heads[index];
  node.next = null;
  if (head === null) {
    node.prev = node;
    heads[index] = node;
  } else {
    node.prev = head.prev;
    head.prev!.next = node;
    head.prev = node;
  }
}

/**
 * Get the node of an element, or `undefined` when it has none.
 *
 * @param elem Element to look up.
 */
function _Get_node<Elem extends object>(
  elem: Elem,
): IHashNode<Elem> | undefined {
  return (elem as IPlaced<IHashNode<Elem>>).place_;
}

/**
 * Record the node of an element.
 *
 * @param elem Element to change.
 * @param node Node of the element, or `undefined` to forget it.
 */
function _Set_node<Elem extends object>(
  elem: Elem,
  node: IHashNode<Elem> | undefined,
): void {
  (elem as IPlaced<IHashNode<Elem>>).place_ = node;
}

/**
 * Map a hash to a bucket index.
 *
 * @param hash Hash of a key: any finite number.
 * @param length Number of buckets.
 * @returns The hash truncated to an integer, modulo `length`, in
 * `[0, length)`.
 */
function _Bucket_index(hash: number, length: number): number {
  const index: number = Math.trunc(hash) % length;
  return index < 0 ? index + length : index;
}

/**
 * Bucket count after construction or `clear()`, and the minimum of a rehash.
 */
const MIN_BUCKET_COUNT: number = 10;
/**
 * Initial maximum load factor.
 */
const DEFAULT_MAX_FACTOR: number = 1.0;

/**
 * Function that gets the key of an element.
 */
type Fetcher<Key, Elem> = (elem: Elem) => Key;
