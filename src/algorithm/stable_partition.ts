//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { General } from "../internal/functional/General";
import { UnaryPredicator } from "../internal/functional/UnaryPredicator";
import { IBidirectionalIterator } from "../iterator/IBidirectionalIterator";

/**
 * Group matching elements before nonmatching elements, preserving the order
 * within each group.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param pred Predicate selecting the elements in the first partition.
 *
 * @returns The beginning of the nonmatching group, or the end if all elements
 * match.
 */
export function stable_partition<
  BidirectionalIterator extends General<
    IBidirectionalIterator<
      IPointer.ValueType<BidirectionalIterator>,
      BidirectionalIterator
    >
  >,
>(
  first: BidirectionalIterator,
  last: BidirectionalIterator,
  pred: UnaryPredicator<IPointer.ValueType<BidirectionalIterator>>,
): BidirectionalIterator {
  while (!first.equals(last) && pred(first.value)) first = first.next();
  if (first.equals(last)) return first;

  // Compact matching elements in place and save the rejected elements in order.
  const rejected: IPointer.ValueType<BidirectionalIterator>[] = [first.value];
  for (
    let it: BidirectionalIterator = first.next();
    !it.equals(last);
    it = it.next()
  ) {
    const value: IPointer.ValueType<BidirectionalIterator> = it.value;
    if (pred(value)) {
      first.value = value;
      first = first.next();
    } else rejected.push(value);
  }

  let output: BidirectionalIterator = first;
  for (const value of rejected) {
    output.value = value;
    output = output.next();
  }
  return first;
}
