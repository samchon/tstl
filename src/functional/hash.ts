//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IComparable } from "./IComparable";
import { get_uid } from "./get_uid";

/**
 * Hash the given values in argument order.
 *
 * Each truthy argument is first replaced by its `valueOf()`, so one without
 * that method, such as `Object.create(null)`, makes the call throw a native
 * `TypeError`. Booleans hash by value. Numbers, bigints and strings hash by
 * their string form, so `1`, `1n` and `"1"` hash alike. An object hashes by
 * its `hashCode()` method when it has one, and otherwise like the number of
 * its {@link get_uid} identifier; a non-extensible object that has none yet
 * makes the call throw a native `TypeError`. `null` and every symbol hash
 * like `0`, and `undefined` like `-1`. The object and method tests use
 * `instanceof`, so an object from another realm hashes like `0` too, and a
 * `hashCode` method from another realm is ignored.
 *
 * @param itemList Values to hash.
 * @returns The hash: nonnegative, except that a single argument with a
 * `hashCode()` method gives its code unchanged.
 */
export function hash(...itemList: any[]): number {
  let ret: number = INIT_VALUE;

  for (const elem of itemList) {
    const item: unknown = elem ? elem.valueOf() : elem;

    if (typeof item === "boolean")
      // BOOLEAN -> 1 BYTE
      ret = _Hash_boolean(item, ret);
    else if (typeof item === "number" || typeof item === "bigint")
      // NUMBER -> 8 BYTES
      ret = _Hash_number(item, ret);
    else if (typeof item === "string")
      // STRING -> {LENGTH} BYTES
      ret = _Hash_string(item, ret);
    else if (item instanceof Object) {
      const hashable: Partial<IComparable<unknown>> = item;
      if (hashable.hashCode instanceof Function) {
        const hashed: number = hashable.hashCode();
        if (itemList.length === 1) return hashed;

        ret = ret ^ hashed;
        ret *= MULTIPLIER;
      } else ret = _Hash_number(get_uid(item), ret);
    }
    // NULL, UNDEFINED OR A SYMBOL, WHOSE IDENTIFIER GET_UID() FIXES
    else
      ret = _Hash_number(get_uid(item === undefined ? undefined : null), ret);
  }
  return Math.abs(ret);
}

/**
 * Mix a boolean into a running hash.
 *
 * @param val Value to mix.
 * @param ret Running hash.
 * @returns The updated hash.
 */
function _Hash_boolean(val: boolean, ret: number): number {
  ret ^= val ? 1 : 0;
  ret *= MULTIPLIER;

  return ret;
}

/**
 * Mix a number or a bigint into a running hash by its string form.
 *
 * @param val Value to mix.
 * @param ret Running hash.
 * @returns The updated hash, nonnegative.
 */
function _Hash_number(val: number | bigint, ret: number): number {
  return _Hash_string(val.toString(), ret);
  // // ------------------------------------------
  // //    IN C++
  // //        CONSIDER A NUMBER AS A STRING
  // //        HASH<STRING>((CHAR*)&VAL, 8)
  // // ------------------------------------------
  // // CONSTRUCT BUFFER AND BYTE_ARRAY
  // const buffer: ArrayBuffer = new ArrayBuffer(8);
  // const byteArray: Int8Array = new Int8Array(buffer);
  // const valueArray: Float64Array = new Float64Array(buffer);
  // valueArray[0] = val;

  // for (let i: number = 0; i < byteArray.length; ++i)
  // {
  //     const byte = (byteArray[i] < 0) ? byteArray[i] + 256 : byteArray[i];

  //     ret ^= byte;
  //     ret *= _HASH_MULTIPLIER;
  // }
  // return Math.abs(ret);
}

/**
 * Mix each UTF-16 code unit of a string into a running hash.
 *
 * @param str Value to mix.
 * @param ret Running hash.
 * @returns The updated hash, nonnegative.
 */
function _Hash_string(str: string, ret: number): number {
  for (let i: number = 0; i < str.length; ++i) {
    ret ^= str.charCodeAt(i);
    ret *= MULTIPLIER;
  }
  return Math.abs(ret);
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
