//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { _Get_root } from "../internal/_Get_root";

/**
 * Return the stable numeric identifier associated with this object.
 *
 * @param obj Object whose identifier is needed.
 * @returns The object's identifier.
 */
export function get_uid(obj: object | null | undefined): number {
  // NO UID EXISTS, THEN ISSUE ONE.
  if (obj instanceof Object) {
    if (Object.prototype.hasOwnProperty.call(obj, "__get_m_iUID") === false) {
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

interface IObject {
  readonly __get_m_iUID: () => number;
}
