//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IComparable } from "./IComparable";
import { get_uid } from "./get_uid";

/**
 * Combine the hash contributions of the supplied values in argument order.
 *
 * @param itemList Values to hash, in order.
 * @returns The combined numeric hash.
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

function _Hash_boolean(val: boolean, ret: number): number {
  ret ^= val ? 1 : 0;
  ret *= MULTIPLIER;

  return ret;
}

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
const INIT_VALUE: number = 2166136261;
const MULTIPLIER: number = 16777619;
