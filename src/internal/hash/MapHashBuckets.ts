//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IHashMap } from "../../base/container/IHashMap";
import { Comparator } from "../functional/Comparator";
import { Hasher } from "../functional/Hasher";
import { HashBuckets } from "./HashBuckets";

/**
 * Buckets that index the entries of a hash map by key hash.
 *
 * @template T Type of the mapped values.
 * @template Unique `true` when the map keeps at most one entry per key.
 * @template Source Map whose entries the buckets index.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class MapHashBuckets<
  Key,
  T,
  Unique extends boolean,
  Source extends IHashMap<Key, T, Unique, Source>,
> extends HashBuckets<Key, IHashMap.Iterator<Key, T, Unique, Source>> {
  /**
   * Map whose entries the buckets index.
   */
  private source_: IHashMap<Key, T, Unique, Source>;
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
   * @param source Map whose entries the buckets index.
   * @param hasher Hash function of the keys.
   * @param pred Equivalence relation of the keys.
   */
  public constructor(
    source: Source,
    hasher: Hasher<Key>,
    pred: Comparator<Key>,
  ) {
    super(fetcher, hasher);

    this.source_ = source;
    this.key_eq_ = pred;
  }

  /**
   * Exchange the maps of `x` and `y`, before the maps swap their buckets.
   *
   * @param x Buckets of the first map.
   * @param y Buckets of the second map.
   *
   * @internal
   */
  public static _Swap_source<
    Key,
    T,
    Unique extends boolean,
    Source extends IHashMap<Key, T, Unique, Source>,
  >(
    x: MapHashBuckets<Key, T, Unique, Source>,
    y: MapHashBuckets<Key, T, Unique, Source>,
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
   * Find the first entry of the key's bucket whose key is equivalent to `key`.
   *
   * Takes average constant and worst-case linear time.
   *
   * @param key Key to search for.
   * @returns Iterator to the entry, or the map's `end()` when no key is
   * equivalent.
   */
  public find(key: Key): IHashMap.Iterator<Key, T, Unique, Source> {
    const index: number = this.index(key);
    const bucket: IHashMap.Iterator<Key, T, Unique, Source>[] = this.at(index);

    for (const it of bucket) if (this.key_eq_(it.first, key)) return it;

    return this.source_.end();
  }
}

/**
 * Get the key of the entry at `elem`.
 *
 * @param elem Iterator to the entry.
 */
function fetcher<
  Key,
  T,
  Unique extends boolean,
  Source extends IHashMap<Key, T, Unique, Source>,
>(elem: IHashMap.Iterator<Key, T, Unique, Source>): Key {
  return elem.first;
}
