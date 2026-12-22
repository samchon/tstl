//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IGlobal } from "../internal/IGlobal";
import { _Get_root } from "../internal/_Get_root";
import { _Is_object } from "../internal/functional/_Is_object";

/**
 * Get the identifier of an object, assigning one on the first call.
 *
 * The first call for an object takes the next value of a counter kept on the
 * global object. It stores a function returning the value in a non-enumerable
 * property of the object, or the value in a weak table when the object is not
 * extensible. Later calls return the same identifier. Object identifiers are
 * positive and grow in assignment order.
 *
 * @param obj Object to identify.
 * @returns The object's identifier; `0` for `null` and `-1` for `undefined`.
 */
export function get_uid(obj: object | null | undefined): number {
  if (!_Is_object(obj)) return obj === undefined ? -1 : 0;
  else if (Object.prototype.hasOwnProperty.call(obj, "__get_m_iUID"))
    return (obj as IObject).__get_m_iUID();

  const root: IGlobal = _Get_root();
  if (Object.isExtensible(obj)) {
    // NO UID EXISTS, THEN ISSUE ONE.
    const uid: number = ++root.__s_iUID;
    Object.defineProperty(obj, "__get_m_iUID", {
      value: function (): number {
        return uid;
      },
    });
    return uid;
  }

  // THE TABLE IS SHARED BETWEEN COPIES OF THE LIBRARY, AS THE COUNTER IS
  root.__s_pUID_table ??= new WeakMap();
  const issued: number | undefined = root.__s_pUID_table.get(obj);
  if (issued !== undefined) return issued;

  const uid: number = ++root.__s_iUID;
  root.__s_pUID_table.set(obj, uid);
  return uid;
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
