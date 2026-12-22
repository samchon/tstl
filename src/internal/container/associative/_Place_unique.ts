//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { Pair } from "../../../utility/Pair";
import { Comparator } from "../../functional/Comparator";
import { IOrdered } from "./IOrdered";

/**
 * Find the place of a key in an ordered container with unique keys.
 *
 * Takes at most two comparisons when the key sorts strictly between the
 * predecessor of `hint` and `hint`, or equals the last key while `hint` is
 * `end()`. A sorted range thereby takes linear time at the end, with its
 * duplicates. Any other key takes a `lower_bound()` and one comparison more.
 *
 * @param source Ordered container of the hint.
 * @param key_of Function that reads the key of an element.
 * @param key Key to place.
 * @param hint Position to try first.
 * @returns The position to insert the key before and `true`, or the element
 * with an equivalent key and `false`.
 */
export function _Place_unique<
  Key,
  IteratorT extends IOrdered.IPosition<IteratorT>,
>(
  source: IOrdered<Key, IteratorT>,
  key_of: (it: IteratorT) => Key,
  key: Key,
  hint?: IteratorT,
): Pair<IteratorT, boolean> {
  const comp: Comparator<Key> = source.key_comp();
  if (hint !== undefined) {
    const last: boolean = hint.equals(source.end());
    if (last || comp(key, key_of(hint))) {
      // A VECTOR'S BEGIN HAS NO PREDECESSOR, SO COMPARE WITH BEGIN, NOT END
      if (hint.equals(source.begin())) return new Pair(hint, true);

      const prev: IteratorT = hint.prev();
      if (comp(key_of(prev), key)) return new Pair(hint, true);
      if (last && !comp(key, key_of(prev))) return new Pair(prev, false);
    }
  }

  const it: IteratorT = source.lower_bound(key);
  return new Pair(it, it.equals(source.end()) || comp(key, key_of(it)));
}
