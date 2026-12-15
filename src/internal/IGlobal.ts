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
   * Slot for a terminate handler; no code reads or writes it.
   */
  __s_pTerminate_handler?: () => void;
}
