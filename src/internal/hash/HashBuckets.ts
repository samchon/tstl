//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IPlaced } from "../container/associative/IPlaced";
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
 * @template Elem Indexed element, which records its bucket as {@link IPlaced}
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
   * Maximum load factor.
   */
  private max_load_factor_: number;
  /**
   * Buckets, by index. The buckets without an element share {@link EMPTY}.
   */
  private data_: Elem[][];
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
   */
  public constructor(fetcher: Fetcher<Key, Elem>, hasher: Hasher<Key>) {
    this.fetcher_ = fetcher;
    this.hasher_ = hasher;

    this.max_load_factor_ = DEFAULT_MAX_FACTOR;
    this.data_ = _Create_buckets(MIN_BUCKET_COUNT);
    this.size_ = 0;
  }

  /**
   * Remove every element and reset the buckets to 10 empty ones.
   */
  public clear(): void {
    for (const bucket of this.data_)
      for (const elem of bucket) _Set_bucket(elem, undefined);

    this.data_ = _Create_buckets(MIN_BUCKET_COUNT);
    this.size_ = 0;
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
      Math.ceil(this.size_ / this.max_load_factor_),
      MIN_BUCKET_COUNT,
    );

    const data: Elem[][] = _Create_buckets(length);
    for (const row of this.data_)
      for (const elem of row)
        _Append(
          data,
          _Bucket_index(this.hasher_(this.fetcher_(elem)), data.length),
          elem,
        );
    this.data_ = data;
    // Update locations only after all hashes for the new table succeeded.
    for (const bucket of data)
      for (const elem of bucket) _Set_bucket(elem, bucket);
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
    return this.size_ / this.length();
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
    if (this.size_ + 1 > capacity) this.reserve(capacity * 2);

    const index: number = _Bucket_index(hash, this.length());
    _Set_bucket(val, _Append(this.data_, index, val));
    ++this.size_;
  }

  /**
   * Remove elements from their buckets.
   *
   * Skips the elements that the buckets do not hold. Takes time linear in the
   * number of elements plus the sizes of the buckets that hold them.
   *
   * @param elems Elements to remove.
   */
  public erase(elems: Elem[]): void {
    const affected: Set<Elem[]> = new Set();
    for (const elem of elems) {
      const bucket: Elem[] | undefined = _Get_bucket(elem);
      if (bucket === undefined) continue;

      _Set_bucket(elem, undefined);
      --this.size_;
      affected.add(bucket);
    }

    // PASS OVER EACH BUCKET ONCE, HOWEVER MANY OF ITS ELEMENTS GO
    for (const bucket of affected) {
      let size: number = 0;
      for (const elem of bucket)
        if (_Get_bucket(elem) !== undefined) bucket[size++] = elem;
      bucket.length = size;
    }
  }
}

/**
 * Create empty buckets.
 *
 * @param length Number of buckets, rounded up.
 */
function _Create_buckets(length: number): never[][] {
  const data: never[][] = [];
  for (let i: number = 0; i < length; ++i) data.push(EMPTY);
  return data;
}

/**
 * Append an element to a bucket.
 *
 * @param data Buckets, by index.
 * @param index Index of the bucket.
 * @param elem Element to append.
 * @returns The bucket that holds the element.
 */
function _Append<Elem>(data: Elem[][], index: number, elem: Elem): Elem[] {
  // A NEW ARRAY TAKES ONE SLOT, WHERE THE FIRST PUSH TO AN EMPTY ONE TAKES 17
  if (data[index].length === 0) data[index] = [elem];
  else data[index].push(elem);
  return data[index];
}

/**
 * Get the bucket that holds an element, or `undefined` when none does.
 *
 * @param elem Element to look up.
 */
function _Get_bucket<Elem extends object>(elem: Elem): Elem[] | undefined {
  return (elem as IPlaced<Elem[]>).place_;
}

/**
 * Record the bucket that holds an element.
 *
 * @param elem Element to change.
 * @param bucket Bucket that holds it, or `undefined` when none does.
 */
function _Set_bucket<Elem extends object>(
  elem: Elem,
  bucket: Elem[] | undefined,
): void {
  (elem as IPlaced<Elem[]>).place_ = bucket;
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
 * Bucket without an element, which no operation writes to.
 */
const EMPTY: never[] = [];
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
