//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { less } from "../functional/less";
import { Comparator } from "../internal/functional/Comparator";
import { Pair } from "../utility/Pair";

/**
 * Find the smallest and the greatest elements of `items` under `comp`.
 *
 * Performs at most `3 * N / 2` comparisons, where N is the length of `items`.
 *
 * Among equal greatest elements, returns the leftmost; `std::minmax` returns
 * the rightmost.
 *
 * @param items Values to compare, at least one.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 * @returns Leftmost smallest element and leftmost greatest element.
 */
export function minmax<T>(items: T[], comp: Comparator<T> = less): Pair<T, T> {
  let minimum: T = items[0];
  let maximum: T = items[0];
  let i: number = 1;

  // LEFT ELEMENT OF THE PAIR WHOSE RIGHT ONE IS THE MAXIMUM, OR -1
  let partner: number = -1;

  // AN EVEN LENGTH LEAVES ONE ELEMENT WITHOUT A PAIR
  if (items.length % 2 === 0 && items.length !== 0) {
    if (comp(items[i], minimum)) minimum = items[i];
    if (comp(maximum, items[i])) maximum = items[i];
    ++i;
  }
  for (; i < items.length; i += 2) {
    const descending: boolean = comp(items[i + 1], items[i]);
    const lesser: number = descending ? i + 1 : i;
    const greater: number = descending ? i : i + 1;
    if (comp(items[lesser], minimum)) minimum = items[lesser];
    if (comp(maximum, items[greater])) {
      maximum = items[greater];
      partner = descending ? -1 : i;
    }
  }

  // THE LEFT ELEMENT OF THAT PAIR WINS WHEN IT IS EQUIVALENT
  if (partner !== -1 && !comp(items[partner], maximum))
    maximum = items[partner];
  return new Pair(minimum, maximum);
}
