//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { Pair } from "./Pair";

/**
 * Create a `Pair` with the given first and second values.
 *
 * @param first First value.
 * @param second Second value.
 *
 * @returns The new pair.
 */
export function make_pair<First, Second>(
  first: First,
  second: Second,
): Pair<First, Second> {
  return new Pair<First, Second>(first, second);
}
