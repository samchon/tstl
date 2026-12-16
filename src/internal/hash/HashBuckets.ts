//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { Hasher } from "../functional/Hasher";

/**
 * Buckets that index the elements of a hash container by key hash.
 *
 * An insertion that would bring the load factor above the maximum first
 * rehashes to at least twice the number of buckets and at least
 * `ceil(size / max_load_factor())` buckets, counting the size before the
 * insertion. The load factor can then end above the maximum, where C++ keeps
 * `load_factor()` at most `max_load_factor()` after an insertion.
 *
 * @template Key Key of an element.
 * @template Elem Indexed element: the container's iterator to it.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class HashBuckets<Key, Elem> {
  /**
   * Function that gets the key of an element.
   */
  private readonly fetcher_: Fetcher<Key, Elem>;
  /**
   * Hash function of the keys.
   */
  private readonly hasher_: Hasher<Key>;
  /**
   * Bucket that holds each element.
   */
  private readonly bucket_by_element_ = new Map<Elem, Elem[]>();

  /**
   * Maximum load factor.
   */
  private max_load_factor_: number;
  /**
   * Buckets, by index.
   */
  private data_: Elem[][];

  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Create 10 empty buckets.
   *
   * @param fetcher Function that gets the key of an element.
   * @param hasher Hash function of the keys.
   */
  public constructor(fetcher: Fetcher<Key, Elem>, hasher: Hasher<Key>) {
    this.fetcher_ = fetcher;
    this.hasher_ = hasher;

    this.max_load_factor_ = DEFAULT_MAX_FACTOR;
    this.data_ = [];

    this.initialize();
  }

  /**
   * Remove every element and reset the buckets to 10 empty ones.
   */
  public clear(): void {
    this.data_ = [];
    this.bucket_by_element_.clear();

    this.initialize();
  }

  /**
   * Rebuild the buckets with at least `length` buckets.
   *
   * The new bucket count is the largest of `ceil(length)`,
   * `ceil(size / max_load_factor())` and 10. When the hash function throws,
   * the buckets stay unchanged.
   *
   * @param length Minimum number of buckets.
   */
  public rehash(length: number): void {
    // AT LEAST length BUCKETS, AND ENOUGH FOR THE ELEMENTS AT THE MAXIMUM LOAD
    length = Math.max(
      length,
      Math.ceil(this.bucket_by_element_.size / this.max_load_factor_),
      MIN_BUCKET_COUNT,
    );

    const data: Elem[][] = [];
    for (let i: number = 0; i < length; ++i) data.push([]);

    for (const row of this.data_)
      for (const elem of row)
        data[
          _Bucket_index(this.hasher_(this.fetcher_(elem)), data.length)
        ].push(elem);
    this.data_ = data;
    // Update locations only after all hashes for the new table succeeded.
    for (const bucket of data)
      for (const elem of bucket) this.bucket_by_element_.set(elem, bucket);
  }

  /**
   * Rehash to hold `length` elements within the maximum load factor.
   *
   * Does nothing when `length` does not exceed `capacity()`.
   *
   * @param length Number of elements to hold.
   */
  public reserve(length: number): void {
    // Round up: rounding down would leave room for fewer than length elements.
    if (length > this.capacity())
      this.rehash(Math.ceil(length / this.max_load_factor_));
  }

  /**
   * Append 10 empty buckets to `data_`, which is empty.
   */
  private initialize(): void {
    for (let i: number = 0; i < MIN_BUCKET_COUNT; ++i) this.data_.push([]);
  }

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Get the number of buckets.
   */
  public length(): number {
    return this.data_.length;
  }

  /**
   * Get the number of elements the buckets hold within the maximum load factor.
   *
   * @returns The bucket count times the maximum load factor.
   */
  public capacity(): number {
    return this.data_.length * this.max_load_factor_;
  }

  /**
   * Get the elements of bucket `index`.
   *
   * @param index Index of the bucket.
   * @returns The bucket, or `undefined` when `index` names no bucket.
   */
  public at(index: number): Elem[] {
    return this.data_[index];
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
    return _Bucket_index(this.hash_function()(key), this.data_.length);
  }

  /**
   * Get the average number of elements per bucket.
   */
  public load_factor(): number {
    return this.bucket_by_element_.size / this.length();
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

  /* ---------------------------------------------------------
        ELEMENTS I/O
    --------------------------------------------------------- */
  /**
   * Add an element to the bucket of its key.
   *
   * Rehashes first, as the class comment describes, when the insertion would
   * bring the load factor above the maximum. When the hash function throws,
   * the buckets stay unchanged.
   *
   * @param val Element to add.
   */
  public insert(val: Elem): void {
    const hash: number = this.hasher_(this.fetcher_(val));
    const capacity: number = this.capacity();
    if (this.bucket_by_element_.size + 1 > capacity) this.reserve(capacity * 2);

    const bucket: Elem[] = this.data_[_Bucket_index(hash, this.length())];
    bucket.push(val);
    this.bucket_by_element_.set(val, bucket);
  }

  /**
   * Remove an element from its bucket.
   *
   * Does nothing when the buckets do not hold `val`. Takes time linear in the
   * size of the bucket.
   *
   * @param val Element to remove.
   */
  public erase(val: Elem): void {
    const bucket: Elem[] | undefined = this.bucket_by_element_.get(val);
    if (bucket === undefined) return;
    bucket.splice(bucket.indexOf(val), 1);
    this.bucket_by_element_.delete(val);
  }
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
