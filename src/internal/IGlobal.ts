//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================

/**
 * Properties that TSTL stores on the global object.
 *
 * @internal
 */
export interface IGlobal {
  /**
   * Last identifier that {@link get_uid} issued.
   */
  __s_iUID: number;
  /**
   * Identifiers of the objects that admit no new property; `undefined` before
   * {@link get_uid} issues the first of them.
   */
  __s_pUID_table?: WeakMap<object, number>;
  /**
   * Slot for a terminate handler; no code reads or writes it.
   */
  __s_pTerminate_handler?: () => void;
}
