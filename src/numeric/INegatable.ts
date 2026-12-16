//================================================================
/**
 * @packageDocumentation
 * @module std
 */
//================================================================
/**
 * Negation method that {@link negate} calls.
 */
export interface INegatable<Ret> {
  /**
   * Negate this value.
   */
  negate(): Ret;
}
