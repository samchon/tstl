//================================================================
/**
 * @packageDocumentation
 * @module std
 */
//================================================================
/**
 * Pair of two values of independent types.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export interface IPair<First, Second> {
  /**
   * First value.
   */
  first: First;

  /**
   * Second value.
   */
  second: Second;
}
