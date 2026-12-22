//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
/**
 * Function that returns the current time in milliseconds.
 */
export type Clock = () => number;

/**
 * Get the time of a clock that no change of the system clock moves.
 *
 * Measures durations, as C++ `std::chrono::steady_clock` does.
 */
export function _Steady_clock(): number {
  return performance.now();
}

/**
 * Get the time of the system clock, which `Date` reads.
 *
 * Measures points in time, as C++ `std::chrono::system_clock` does.
 */
export function _System_clock(): number {
  return Date.now();
}
