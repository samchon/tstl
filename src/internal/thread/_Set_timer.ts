//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { Clock } from "./Clock";

/**
 * Call a function once `clock` reaches `deadline`, unless canceled.
 *
 * Runs on `setTimeout()` timers and never calls before the deadline. A timer
 * that fires early, a deadline beyond `2^31 - 1` milliseconds, the longest
 * delay of a timer, and a clock that was set back all wait on for the rest. A
 * deadline that is past or `NaN` makes the call on the next timer turn. An
 * infinite deadline never comes, so it starts no timer.
 *
 * @param deadline Time of the call on `clock`.
 * @param clock Clock that measures the deadline.
 * @param callback Function to call.
 * @returns A function that clears the pending timer, so that `callback` is not
 * called and no timer keeps the process alive. Does nothing after the call.
 */
export function _Set_timer(
  deadline: number,
  clock: Clock,
  callback: () => void,
): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const wait = (): void => {
    const rest: number = deadline - clock();
    if (rest === Infinity) return;

    // A LONGER DELAY ENDS A TIMER AT ONCE, SO WAIT IN STEPS OF THE LONGEST
    const delay: number =
      rest > 0 ? Math.min(Math.ceil(rest), MAX_TIMER_DELAY) : 0;
    timer = setTimeout(() => {
      if (deadline > clock()) wait();
      else callback();
    }, delay);
  };
  wait();

  return () => clearTimeout(timer);
}

/**
 * Longest delay of a `setTimeout()` timer in milliseconds.
 */
const MAX_TIMER_DELAY: number = 2 ** 31 - 1;
