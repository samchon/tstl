//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { Pair } from "./Pair";

/**
 * Create a {@link Pair} from two values.
 *
 * @param first First value.
 * @param second Second value.
 */
export function make_pair<First, Second>(
  first: First,
  second: Second,
): Pair<First, Second> {
  return new Pair<First, Second>(first, second);
}
