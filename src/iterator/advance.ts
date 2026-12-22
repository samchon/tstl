//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { InvalidArgument } from "../exception/InvalidArgument";
import { IPointer } from "../functional/IPointer";
import { IForwardIterator } from "./IForwardIterator";
import { IRandomAccessIterator } from "./IRandomAccessIterator";

/**
 * Get the iterator `n` positions away from `it`.
 *
 * C++ `std::advance` moves `it` in place; TSTL returns the moved iterator and
 * leaves `it` unchanged. Takes constant time when `it` has `advance()`, and
 * time linear in `n` otherwise.
 *
 * @param it Starting iterator.
 * @param n Signed integer number of positions; a negative value moves backward.
 * @throws {@link InvalidArgument} when `n` is negative and `it` has no
 * `prev()`, where C++ leaves the behavior undefined.
 */
export function advance<
  InputIterator extends IForwardIterator<
    IPointer.ValueType<InputIterator>,
    InputIterator
  >,
>(it: InputIterator, n: number): InputIterator;

export function advance<
  InputIterator extends IRandomAccessIterator<
    IPointer.ValueType<InputIterator>,
    InputIterator
  >,
>(it: InputIterator, n: number): InputIterator {
  if (n === 0) return it;
  else if (typeof it.advance === "function") return it.advance(n);

  let stepper: (it: InputIterator) => InputIterator;
  if (n < 0) {
    if (typeof it.prev !== "function")
      throw new InvalidArgument(
        "Error on std.advance(): parametric iterator is not a bi-directional iterator, thus advancing to negative direction is not possible.",
      );

    stepper = (it) => it.prev();
    n = -n;
  } else stepper = (it) => it.next();

  while (n-- > 0) it = stepper(it);
  return it;
}
