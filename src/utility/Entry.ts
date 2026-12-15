//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IComparable } from "../functional/IComparable";
import { equal_to } from "../functional/equal_to";
import { hash } from "../functional/hash";
import { less as less_fn } from "../functional/less";
import { IPair } from "./IPair";

/**
 * Element of a map: a read-only key and a mapped value.
 *
 * Corresponds to the C++ `std::pair<const Key, T>` of a map. Comparison and
 * hashing consider only the key, where C++ compares both members.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class Entry<Key, T>
  implements Readonly<IPair<Key, T>>, IComparable<Entry<Key, T>>
{
  /**
   * Key of the entry.
   */
  public readonly first: Key;

  /**
   * Mapped value.
   */
  public second: T;

  /**
   * Create an entry from a key and a mapped value.
   *
   * @param first Key of the entry.
   * @param second Mapped value.
   */
  public constructor(first: Key, second: T) {
    this.first = first;
    this.second = second;
  }

  /**
   * Test whether both entries have equal keys, by {@link equal_to}.
   *
   * @param obj Entry to compare.
   */
  public equals(obj: Entry<Key, T>): boolean {
    return equal_to(this.first, obj.first);
  }

  /**
   * Test whether this key precedes the key of `obj`.
   *
   * Compares the keys with {@link tstl!less | less}.
   *
   * @param obj Entry to compare.
   */
  public less(obj: Entry<Key, T>): boolean {
    return less_fn(this.first, obj.first);
  }

  /**
   * Compute the hash of the key.
   */
  public hashCode(): number {
    return hash(this.first);
  }
}
