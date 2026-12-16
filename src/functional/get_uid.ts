//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { _Get_root } from "../internal/_Get_root";

/**
 * Get the identifier of an object, assigning one on the first call.
 *
 * The first call for an object takes the next value of a counter kept on the
 * global object and stores a function returning it in a non-enumerable property
 * of the object. Later calls return the same identifier. Object identifiers are
 * positive and grow in assignment order. A first call for an object that is not
 * extensible throws a native `TypeError`.
 *
 * @param obj Object to identify.
 * @returns The object's identifier; `0` for `null` and for an object that is
 * not an `instanceof Object`, such as `Object.create(null)`; `-1` for
 * `undefined`.
 */
export function get_uid(obj: object | null | undefined): number {
  // NO UID EXISTS, THEN ISSUE ONE.
  if (obj instanceof Object) {
    if (!Object.prototype.hasOwnProperty.call(obj, "__get_m_iUID")) {
      const uid: number = ++_Get_root().__s_iUID;
      Object.defineProperty(obj, "__get_m_iUID", {
        value: function (): number {
          return uid;
        },
      });
    }

    // RETURNS
    return (obj as IObject).__get_m_iUID();
  } else if (obj === undefined) return -1;
  // is null
  else return 0;
}

/**
 * Object carrying the identifier that {@link get_uid} assigned.
 */
interface IObject {
  /**
   * Function returning the assigned identifier.
   */
  readonly __get_m_iUID: () => number;
}
