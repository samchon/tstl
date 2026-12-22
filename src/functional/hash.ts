//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { _Is_object } from "../internal/functional/_Is_object";
import { _Value_of } from "../internal/functional/_Value_of";
import { IComparable } from "./IComparable";
import { get_uid } from "./get_uid";

/**
 * Hash the given values in argument order.
 *
 * Each truthy argument is first replaced by its `valueOf()` when it has that
 * method. Booleans hash by value. Numbers, bigints and strings hash by their
 * string form, so `1`, `1n` and `"1"` hash alike. An object hashes by its
 * `hashCode()` method when it has one, and otherwise like the number of its
 * {@link get_uid} identifier. A symbol hashes by its description, `null` like
 * `0`, and `undefined` like `-1`.
 *
 * The algorithm is the 32-bit FNV-1a hash, taken over UTF-16 code units, with a
 * separator that is no code unit between the arguments.
 *
 * @param itemList Values to hash.
 * @returns An unsigned 32-bit integer, except that a single argument with a
 * `hashCode()` method gives its code unchanged.
 * @see https://datatracker.ietf.org/doc/html/rfc9923
 */
export function hash(...itemList: any[]): number {
  let ret: number = INIT_VALUE;

  for (let i: number = 0; i < itemList.length; ++i) {
    // WITHOUT IT, ("a", "bc") AND ("ab", "c") WOULD HASH ALIKE
    if (i !== 0) ret = _Mix(SEPARATOR, ret);

    const elem: any = itemList[i];
    const item: unknown = elem ? _Value_of<unknown>(elem) : elem;

    if (typeof item === "string") ret = _Hash_string(item, ret);
    else if (typeof item === "number" || typeof item === "bigint")
      ret = _Hash_string(item.toString(), ret);
    else if (typeof item === "boolean") ret = _Mix(item ? 1 : 0, ret);
    else if (_Is_object(item)) {
      const hashable: Partial<IComparable<unknown>> = item;
      if (typeof hashable.hashCode === "function") {
        const hashed: number = hashable.hashCode();
        if (itemList.length === 1) return hashed;

        ret = _Mix(hashed, ret);
      } else ret = _Hash_string(get_uid(item).toString(), ret);
    } else if (typeof item === "symbol")
      ret = _Hash_string(item.toString(), ret);
    // NULL OR UNDEFINED, WHOSE IDENTIFIER GET_UID() FIXES
    else
      ret = _Hash_string(
        get_uid(item === undefined ? undefined : null).toString(),
        ret,
      );
  }
  return ret >>> 0;
}

/**
 * Mix each UTF-16 code unit of a string into a running hash.
 *
 * @param str Value to mix.
 * @param ret Running hash.
 * @returns The updated hash.
 */
function _Hash_string(str: string, ret: number): number {
  for (let i: number = 0; i < str.length; ++i)
    ret = _Mix(str.charCodeAt(i), ret);
  return ret;
}

/**
 * Mix an integer into a running hash.
 *
 * Takes the low 32 bits of the exact product, which a product of doubles above
 * `2^53` rounds away.
 *
 * @param val Integer to mix, by its low 32 bits.
 * @param ret Running hash.
 * @returns The updated hash.
 */
function _Mix(val: number, ret: number): number {
  return Math.imul(ret ^ val, MULTIPLIER);
}

/* ---------------------------------------------------------
    RESERVED ITEMS
--------------------------------------------------------- */
/**
 * Initial value of the running hash, the 32-bit FNV offset basis.
 */
const INIT_VALUE: number = 2166136261;
/**
 * Factor applied after each mixed value, the 32-bit FNV prime.
 */
const MULTIPLIER: number = 16777619;
/**
 * Value mixed between two arguments, which no UTF-16 code unit equals.
 */
const SEPARATOR: number = 0x10000;
