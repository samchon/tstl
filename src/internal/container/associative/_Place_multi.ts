//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { Comparator } from "../../functional/Comparator";
import { IOrdered } from "./IOrdered";

/**
 * Find the place closest to a hint for a key in an ordered multi container.
 *
 * The key fits anywhere from its lower to its upper bound. Takes at most two
 * comparisons when that range holds `hint`, and adds a search for the bound
 * closer to `hint` otherwise.
 *
 * @param source Ordered container of the hint.
 * @param key_of Function that reads the key of an element.
 * @param key Key to place.
 * @param hint Position to come close to.
 * @returns The position to insert the key before.
 */
export function _Place_multi<
  Key,
  IteratorT extends IOrdered.IPosition<IteratorT>,
>(
  source: IOrdered<Key, IteratorT>,
  key_of: (it: IteratorT) => Key,
  key: Key,
  hint: IteratorT,
): IteratorT {
  const comp: Comparator<Key> = source.key_comp();
  if (!hint.equals(source.end()) && comp(key_of(hint), key))
    return source.lower_bound(key);

  // A VECTOR'S BEGIN HAS NO PREDECESSOR, SO COMPARE WITH BEGIN, NOT END
  if (!hint.equals(source.begin()) && comp(key, key_of(hint.prev())))
    return source.upper_bound(key);

  return hint;
}
