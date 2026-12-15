//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IHashSet } from "../../base/container/IHashSet";
import { Comparator } from "../functional/Comparator";
import { Hasher } from "../functional/Hasher";
import { HashBuckets } from "./HashBuckets";

/**
 * Buckets that index the elements of a hash set by key hash.
 *
 * @template Unique `true` when equivalent keys are unique, `false` when the
 * set permits them.
 * @template Source Set whose elements the buckets index.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class SetHashBuckets<
  Key,
  Unique extends boolean,
  Source extends IHashSet<Key, Unique, Source>,
> extends HashBuckets<Key, IHashSet.Iterator<Key, Unique, Source>> {
  /**
   * Set whose elements the buckets index.
   */
  private source_: IHashSet<Key, Unique, Source>;
  /**
   * Equivalence relation of the keys.
   */
  private readonly key_eq_: Comparator<Key>;

  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Create 10 empty buckets for `source`.
   *
   * @param source Set whose elements the buckets index.
   * @param hasher Hash function of the keys.
   * @param pred Equivalence relation of the keys.
   */
  public constructor(
    source: IHashSet<Key, Unique, Source>,
    hasher: Hasher<Key>,
    pred: Comparator<Key>,
  ) {
    super(fetcher, hasher);

    this.source_ = source;
    this.key_eq_ = pred;
  }

  /**
   * Exchange the sets of `x` and `y`, before the sets swap their buckets.
   *
   * @param x Buckets of the first set.
   * @param y Buckets of the second set.
   *
   * @internal
   */
  public static _Swap_source<
    Key,
    Unique extends boolean,
    Source extends IHashSet<Key, Unique, Source>,
  >(
    x: SetHashBuckets<Key, Unique, Source>,
    y: SetHashBuckets<Key, Unique, Source>,
  ): void {
    [x.source_, y.source_] = [y.source_, x.source_];
  }

  /* ---------------------------------------------------------
        FINDERS
    --------------------------------------------------------- */
  /**
   * Get the equivalence relation of the keys.
   */
  public key_eq(): Comparator<Key> {
    return this.key_eq_;
  }

  /**
   * Find the first element of the key's bucket that is equivalent to `val`.
   *
   * Takes average constant and worst-case linear time.
   *
   * @param val Key to search for.
   * @returns Iterator to the element, or the set's `end()` when no key is
   * equivalent.
   */
  public find(val: Key): IHashSet.Iterator<Key, Unique, Source> {
    const index: number = this.index(val);
    const bucket: IHashSet.Iterator<Key, Unique, Source>[] = this.at(index);

    for (const it of bucket) if (this.key_eq_(it.value, val)) return it;

    return this.source_.end();
  }
}

/**
 * Get the key of a set element: the element itself.
 *
 * @param elem Iterator to the element.
 */
function fetcher<
  Key,
  Unique extends boolean,
  Source extends IHashSet<Key, Unique, Source>,
>(elem: IHashSet.Iterator<Key, Unique, Source>): Key {
  return elem.value;
}
