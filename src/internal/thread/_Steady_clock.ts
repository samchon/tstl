//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
/**
 * Get the time of a clock that no change of the system clock moves.
 *
 * Measures durations, as C++ `std::chrono::steady_clock` does.
 */
export function _Steady_clock(): number {
  return performance.now();
}
